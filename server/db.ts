// ── AGENT-OWNED: business data-access ────────────────────────────────────────
import { and, desc, eq, ilike, or, sql, count } from "drizzle-orm";
import { db } from "./_core/db";
import { listings, likes, comments, users } from "../drizzle/schema";

export type ListingRow = typeof listings.$inferSelect;

export interface ListingView extends ListingRow {
  sellerName: string;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
}

const listingSelect = {
  id: listings.id,
  userId: listings.userId,
  title: listings.title,
  description: listings.description,
  priceIqd: listings.priceIqd,
  imageUrl: listings.imageUrl,
  imageKey: listings.imageKey,
  contactPhone: listings.contactPhone,
  contactHandle: listings.contactHandle,
  category: listings.category,
  createdAt: listings.createdAt,
  sellerName: sql<string>`coalesce(${users.name}, 'بائع')`,
  likeCount: sql<number>`(select count(*)::int from ${likes} where ${likes.listingId} = ${listings.id})`,
  commentCount: sql<number>`(select count(*)::int from ${comments} where ${comments.listingId} = ${listings.id})`,
};

export async function listListings(opts: {
  search?: string;
  category?: string;
  limit: number;
  viewerId?: string | null;
}): Promise<ListingView[]> {
  const conds = [];
  if (opts.search && opts.search.trim()) {
    const term = `%${opts.search.trim()}%`;
    conds.push(or(ilike(listings.title, term), ilike(listings.description, term)));
  }
  if (opts.category && opts.category !== "الكل") {
    conds.push(eq(listings.category, opts.category));
  }
  const rows = await db
    .select({
      ...listingSelect,
      likedByMe: opts.viewerId
        ? sql<boolean>`exists (select 1 from ${likes} where ${likes.listingId} = ${listings.id} and ${likes.userId} = ${opts.viewerId})`
        : sql<boolean>`false`,
    })
    .from(listings)
    .leftJoin(users, eq(users.id, listings.userId))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(listings.createdAt))
    .limit(opts.limit);
  return rows as ListingView[];
}

export async function listListingsByOwner(ownerId: string): Promise<ListingView[]> {
  const rows = await db
    .select({
      ...listingSelect,
      likedByMe: sql<boolean>`exists (select 1 from ${likes} where ${likes.listingId} = ${listings.id} and ${likes.userId} = ${ownerId})`,
    })
    .from(listings)
    .leftJoin(users, eq(users.id, listings.userId))
    .where(eq(listings.userId, ownerId))
    .orderBy(desc(listings.createdAt))
    .limit(200);
  return rows as ListingView[];
}

export async function getListing(id: string, viewerId?: string | null): Promise<ListingView | null> {
  const rows = await db
    .select({
      ...listingSelect,
      likedByMe: viewerId
        ? sql<boolean>`exists (select 1 from ${likes} where ${likes.listingId} = ${listings.id} and ${likes.userId} = ${viewerId})`
        : sql<boolean>`false`,
    })
    .from(listings)
    .leftJoin(users, eq(users.id, listings.userId))
    .where(eq(listings.id, id))
    .limit(1);
  return (rows[0] as ListingView | undefined) ?? null;
}

export async function createListing(input: {
  userId: string;
  title: string;
  description: string;
  priceIqd: number;
  imageUrl: string;
  imageKey: string;
  contactPhone: string;
  contactHandle: string;
  category: string;
}) {
  const [row] = await db.insert(listings).values(input).returning();
  return row;
}

export async function updateListing(
  id: string,
  userId: string,
  input: {
    title: string;
    description: string;
    priceIqd: number;
    contactPhone: string;
    contactHandle: string;
    category: string;
  },
) {
  const [row] = await db
    .update(listings)
    .set(input)
    .where(and(eq(listings.id, id), eq(listings.userId, userId)))
    .returning();
  return row ?? null;
}

export async function deleteListing(id: string, userId: string) {
  const rows = await db
    .delete(listings)
    .where(and(eq(listings.id, id), eq(listings.userId, userId)))
    .returning({ id: listings.id, imageKey: listings.imageKey });
  return rows[0] ?? null;
}

export async function toggleLike(listingId: string, userId: string) {
  const existing = await db
    .select({ id: likes.id })
    .from(likes)
    .where(and(eq(likes.listingId, listingId), eq(likes.userId, userId)))
    .limit(1);
  if (existing[0]) {
    await db.delete(likes).where(eq(likes.id, existing[0].id));
  } else {
    await db.insert(likes).values({ listingId, userId }).onConflictDoNothing();
  }
  const [c] = await db
    .select({ n: count() })
    .from(likes)
    .where(eq(likes.listingId, listingId));
  return { liked: !existing[0], likeCount: Number(c?.n ?? 0) };
}

export async function listComments(listingId: string) {
  return db
    .select({
      id: comments.id,
      listingId: comments.listingId,
      userId: comments.userId,
      body: comments.body,
      createdAt: comments.createdAt,
      authorName: sql<string>`coalesce(${users.name}, 'مستخدم')`,
    })
    .from(comments)
    .leftJoin(users, eq(users.id, comments.userId))
    .where(eq(comments.listingId, listingId))
    .orderBy(desc(comments.createdAt))
    .limit(100);
}

export async function addComment(listingId: string, userId: string, body: string) {
  const [row] = await db.insert(comments).values({ listingId, userId, body }).returning();
  return row;
}

export async function deleteComment(id: string, userId: string) {
  const rows = await db
    .delete(comments)
    .where(and(eq(comments.id, id), eq(comments.userId, userId)))
    .returning({ id: comments.id });
  return rows[0] ?? null;
}

export async function listingExists(id: string) {
  const rows = await db.select({ id: listings.id }).from(listings).where(eq(listings.id, id)).limit(1);
  return Boolean(rows[0]);
}
