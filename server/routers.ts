// ── AGENT-OWNED: tRPC API surface ────────────────────────────────────────────
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { authProvider, registerLocalUser, AuthError, EmailTakenError } from "./_core/auth";
import { storageCommit, storageDeleteOwned, storageListByOwner, storagePutUrl, StorageError } from "./_core/storage";
import * as q from "./db";

const authRouter = router({
  me: publicProcedure.query(({ ctx }) => ctx.user),

  signup: publicProcedure
    .input(z.object({ email: z.email(), password: z.string().min(8), name: z.string().max(80).optional() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const user = await registerLocalUser(input.email, input.password, input.name);
        await authProvider().login(ctx.c, input.email, input.password);
        return user;
      } catch (e: unknown) {
        if (e instanceof EmailTakenError) throw new TRPCError({ code: "CONFLICT", message: e.message });
        throw e;
      }
    }),

  login: publicProcedure
    .input(z.object({ email: z.email(), password: z.string() }))
    .mutation(async ({ ctx, input }) => {
      try {
        return await authProvider().login(ctx.c, input.email, input.password);
      } catch (e) {
        if (e instanceof AuthError) throw new TRPCError({ code: "UNAUTHORIZED", message: e.message });
        throw e;
      }
    }),

  logout: publicProcedure.mutation(async ({ ctx }) => {
    await authProvider().logout(ctx.c);
    return { ok: true };
  }),
});

const CATEGORIES = [
  "عام",
  "إلكترونيات",
  "ملابس",
  "أثاث",
  "سيارات",
  "عقارات",
  "أدوات منزلية",
  "تجميل",
  "أطفال",
  "رياضة",
] as const;

const listingsRouter = router({
  list: publicProcedure
    .input(
      z.object({
        search: z.string().max(80).optional(),
        category: z.string().max(40).optional(),
        limit: z.number().int().min(1).max(60).default(30),
      }),
    )
    .query(({ ctx, input }) =>
      q.listListings({
        search: input.search,
        category: input.category,
        limit: input.limit,
        viewerId: ctx.user?.id ?? null,
      }),
    ),

  mine: protectedProcedure.query(({ ctx }) => q.listListingsByOwner(ctx.user.id)),

  get: publicProcedure
    .input(z.object({ id: z.uuid() }))
    .query(async ({ ctx, input }) => {
      const listing = await q.getListing(input.id, ctx.user?.id ?? null);
      if (!listing) throw new TRPCError({ code: "NOT_FOUND", message: "المنشور غير موجود" });
      return listing;
    }),

  create: protectedProcedure
    .input(
      z.object({
        title: z.string().trim().min(2).max(120),
        description: z.string().trim().max(2000).default(""),
        priceIqd: z.number().int().min(0).max(999_999_999_999),
        imageUrl: z.string().min(1).max(500),
        imageKey: z.string().min(1).max(300),
        contactPhone: z.string().trim().max(40).default(""),
        contactHandle: z.string().trim().max(120).default(""),
        category: z.string().trim().max(40).default("عام"),
      }),
    )
    .mutation(({ ctx, input }) => q.createListing({ userId: ctx.user.id, ...input })),

  update: protectedProcedure
    .input(
      z.object({
        id: z.uuid(),
        title: z.string().trim().min(2).max(120),
        description: z.string().trim().max(2000).default(""),
        priceIqd: z.number().int().min(0).max(999_999_999_999),
        contactPhone: z.string().trim().max(40).default(""),
        contactHandle: z.string().trim().max(120).default(""),
        category: z.string().trim().max(40).default("عام"),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...rest } = input;
      const row = await q.updateListing(id, ctx.user.id, rest);
      if (!row) throw new TRPCError({ code: "FORBIDDEN", message: "ما تكدر تعدّل منشور مو مالك" });
      return row;
    }),

  remove: protectedProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      const row = await q.deleteListing(input.id, ctx.user.id);
      if (!row) throw new TRPCError({ code: "FORBIDDEN", message: "ما تكدر تحذف منشور مو مالك" });
      try {
        await storageDeleteOwned(ctx.user.id, row.imageKey);
      } catch {
        // الصورة ممكن تكون محذوفة من لوحة التخزين — المنشور انحذف وهذا يكفي
      }
      return { ok: true };
    }),

  toggleLike: protectedProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      if (!(await q.listingExists(input.id))) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المنشور غير موجود" });
      }
      return q.toggleLike(input.id, ctx.user.id);
    }),

  comments: publicProcedure
    .input(z.object({ id: z.uuid() }))
    .query(({ input }) => q.listComments(input.id)),

  addComment: protectedProcedure
    .input(z.object({ id: z.uuid(), body: z.string().trim().min(1).max(600) }))
    .mutation(async ({ ctx, input }) => {
      if (!(await q.listingExists(input.id))) {
        throw new TRPCError({ code: "NOT_FOUND", message: "المنشور غير موجود" });
      }
      return q.addComment(input.id, ctx.user.id, input.body);
    }),

  removeComment: protectedProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      const row = await q.deleteComment(input.id, ctx.user.id);
      if (!row) throw new TRPCError({ code: "FORBIDDEN", message: "ما تكدر تحذف تعليق مو مالك" });
      return { ok: true };
    }),
});

export function sanitizeBasename(name: string): string {
  const last = name.split(/[/\\]/).pop() ?? "";
  const dot = last.lastIndexOf(".");
  const rawStem = dot > 0 ? last.slice(0, dot) : last;
  const rawExt = dot > 0 ? last.slice(dot + 1) : "";
  const stem = rawStem.replace(/[^A-Za-z0-9._-]/g, "").replace(/^\.+/, "") || "upload";
  const ext = rawExt.replace(/[^A-Za-z0-9]/g, "").slice(0, 10);
  return ext ? `${stem}.${ext}` : stem;
}

const filesRouter = router({
  uploadUrl: protectedProcedure
    .input(z.object({ name: z.string().min(1).max(200), contentType: z.string().min(1).max(100) }))
    .mutation(async ({ ctx, input }) => {
      const key = `${crypto.randomUUID()}-${sanitizeBasename(input.name)}`;
      try {
        const { uploadUrl, publicPath } = await storagePutUrl(key, input.contentType, {
          ownerId: ctx.user.id,
        });
        return { key, uploadUrl, publicPath };
      } catch (e) {
        if (e instanceof StorageError && e.code === "failed") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "نوع الملف غير مدعوم — ارفع صورة بصيغة PNG أو JPG أو WEBP",
          });
        }
        throw e;
      }
    }),

  commit: protectedProcedure
    .input(z.object({ key: z.string().min(1).max(300), name: z.string().min(1).max(200) }))
    .mutation(async ({ ctx, input }) => {
      try {
        return await storageCommit(input.key, { ownerId: ctx.user.id, name: input.name });
      } catch (e) {
        if (e instanceof StorageError && e.code === "not_found") {
          throw new TRPCError({ code: "NOT_FOUND", message: "ما وصلت الصورة — جرّب مرة ثانية" });
        }
        if (e instanceof StorageError && e.code === "forbidden") {
          throw new TRPCError({ code: "FORBIDDEN", message: "هذا الملف يخص مستخدم ثاني" });
        }
        throw e;
      }
    }),

  list: protectedProcedure.query(({ ctx }) => storageListByOwner(ctx.user.id)),

  remove: protectedProcedure
    .input(z.object({ key: z.string().min(1).max(300) }))
    .mutation(async ({ ctx, input }) => {
      try {
        return await storageDeleteOwned(ctx.user.id, input.key);
      } catch (e) {
        if (e instanceof StorageError && e.code === "forbidden") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "مفتاح ملف غير صالح" });
        }
        throw e;
      }
    }),
});

export const appRouter = router({
  auth: authRouter,
  listings: listingsRouter,
  files: filesRouter,
  categories: publicProcedure.query(() => CATEGORIES),
});

export type AppRouter = typeof appRouter;
