import { useState, type FormEvent } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { trpc } from "@/_core/trpc";
import { useAuth } from "@/_core/useAuth";
import Layout from "@/components/Layout";
import { formatIqd, timeAgo, waLink } from "@/lib/format";

export default function ListingDetail() {
  const [, params] = useRoute("/listing/:id");
  const id = params?.id ?? "";
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const utils = trpc.useUtils();

  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);

  const listing = trpc.listings.get.useQuery({ id }, { enabled: Boolean(id) });
  const comments = trpc.listings.comments.useQuery({ id }, { enabled: Boolean(id) });
  const toggleLike = trpc.listings.toggleLike.useMutation();
  const addComment = trpc.listings.addComment.useMutation();
  const removeComment = trpc.listings.removeComment.useMutation();
  const removeListing = trpc.listings.remove.useMutation();

  if (listing.isLoading) {
    return (
      <Layout>
        <div className="glass mx-auto h-[420px] max-w-4xl animate-pulse rounded-[2.5rem]" />
      </Layout>
    );
  }

  if (listing.isError || !listing.data) {
    return (
      <Layout>
        <div className="glass mx-auto max-w-lg rounded-[2.5rem] p-10 text-center">
          <p className="mb-3 text-5xl">🫧</p>
          <h1 className="mb-2 text-xl font-extrabold">المنشور مو موجود</h1>
          <p className="mb-6 text-sm text-[hsl(195_45%_82%)]">يمكن انحذف أو الرابط غلط.</p>
          <Link to="/" className="aqua-btn inline-block px-6 py-2.5 text-sm">
            رجع للرئيسية
          </Link>
        </div>
      </Layout>
    );
  }

  const item = listing.data;
  const isOwner = user?.id === item.userId;
  const wa = waLink(item.contactPhone);

  async function onLike() {
    if (!user) {
      navigate("/login");
      return;
    }
    await toggleLike.mutateAsync({ id });
    await utils.listings.get.invalidate({ id });
    await utils.listings.list.invalidate();
  }

  async function onComment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    if (!comment.trim()) return;
    setError(null);
    try {
      await addComment.mutateAsync({ id, body: comment.trim() });
      setComment("");
      await utils.listings.comments.invalidate({ id });
      await utils.listings.get.invalidate({ id });
    } catch (err) {
      setError(err instanceof Error ? err.message : "ما نجح إرسال التعليق");
    }
  }

  async function onDelete() {
    if (!confirm("متأكد تريد تحذف هذا المنشور؟")) return;
    await removeListing.mutateAsync({ id });
    await utils.listings.list.invalidate();
    await utils.listings.mine.invalidate();
    navigate("/my");
  }

  return (
    <Layout>
      <div className="mx-auto max-w-4xl">
        <Link to="/" className="aqua-ghost mb-4 inline-block px-4 py-2 text-xs font-bold">
          ← رجع للمنشورات
        </Link>

        <div className="glass-strong overflow-hidden rounded-[2.5rem]">
          <div className="relative max-h-[460px] overflow-hidden bg-[hsl(200_60%_12%/0.6)]">
            <img src={item.imageUrl} alt={item.title} className="max-h-[460px] w-full object-cover" />
            <span className="absolute top-4 right-4 rounded-full border border-[hsl(190_90%_85%/0.4)] bg-[hsl(205_70%_10%/0.65)] px-4 py-1.5 text-xs font-bold text-[hsl(190_100%_88%)] backdrop-blur">
              {item.category}
            </span>
          </div>

          <div className="space-y-5 p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-black text-[hsl(195_75%_96%)] sm:text-3xl">{item.title}</h1>
                <p className="mt-1 text-xs text-[hsl(195_45%_80%)]">
                  👤 {item.sellerName} · {timeAgo(item.createdAt)}
                </p>
              </div>
              <span className="price-tag text-2xl sm:text-3xl">{formatIqd(item.priceIqd)}</span>
            </div>

            {item.description && (
              <p className="whitespace-pre-line rounded-[1.5rem] border border-[hsl(190_80%_85%/0.18)] bg-[hsl(200_60%_12%/0.3)] p-4 text-sm leading-7 text-[hsl(195_55%_90%)]">
                {item.description}
              </p>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={onLike}
                disabled={toggleLike.isPending}
                className={`rounded-full px-5 py-2.5 text-sm font-extrabold transition ${
                  item.likedByMe
                    ? "bg-gradient-to-l from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-500/30"
                    : "aqua-ghost"
                }`}
              >
                {item.likedByMe ? "❤️ معجبك" : "🤍 لايك"} · {item.likeCount}
              </button>
              <span className="aqua-ghost px-5 py-2.5 text-sm font-bold">💬 {item.commentCount} تعليق</span>
              {isOwner && (
                <button
                  onClick={onDelete}
                  disabled={removeListing.isPending}
                  className="rounded-full border border-red-400/40 bg-red-500/15 px-5 py-2.5 text-sm font-bold text-red-200 transition hover:bg-red-500/25"
                >
                  🗑 حذف المنشور
                </button>
              )}
            </div>

            {/* Contact */}
            <div className="rounded-[1.75rem] border border-[hsl(190_90%_85%/0.3)] bg-gradient-to-l from-[hsl(188_90%_55%/0.18)] to-[hsl(200_90%_45%/0.12)] p-5">
              <p className="mb-3 text-sm font-extrabold text-[hsl(190_100%_88%)]">
                📞 تريد تشتري؟ تواصل ويا البائع
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {item.contactPhone && (
                  <>
                    <a
                      href={`tel:${item.contactPhone}`}
                      className="aqua-btn px-5 py-2.5 text-sm"
                      dir="ltr"
                    >
                      📱 {item.contactPhone}
                    </a>
                    {wa && (
                      <a
                        href={wa}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full bg-emerald-500/90 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400"
                      >
                        واتساب
                      </a>
                    )}
                  </>
                )}
                {item.contactHandle && (
                  <span className="aqua-ghost px-5 py-2.5 text-sm font-bold" dir="ltr">
                    {item.contactHandle}
                  </span>
                )}
                {!item.contactPhone && !item.contactHandle && (
                  <span className="text-sm text-[hsl(195_45%_80%)]">البائع ما حط معلومات تواصل.</span>
                )}
              </div>
            </div>

            {/* Comments */}
            <div>
              <h2 className="mb-3 text-lg font-extrabold text-[hsl(195_70%_95%)]">
                💬 التعليقات ({comments.data?.length ?? 0})
              </h2>

              {user ? (
                <form onSubmit={onComment} className="mb-4 flex gap-2">
                  <input
                    className="glass-input flex-1 px-4 py-3 text-sm"
                    placeholder="اكتب تعليقك…"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    maxLength={600}
                  />
                  <button type="submit" className="aqua-btn px-5 py-3 text-sm" disabled={addComment.isPending}>
                    إرسال
                  </button>
                </form>
              ) : (
                <p className="mb-4 rounded-2xl border border-[hsl(190_80%_85%/0.2)] bg-[hsl(200_60%_12%/0.3)] px-4 py-3 text-sm text-[hsl(195_50%_85%)]">
                  <Link to="/login" className="font-bold text-[hsl(188_100%_80%)] underline">
                    سجّل دخول
                  </Link>{" "}
                  حتى تعلّق وتحط لايك.
                </p>
              )}
              {error && <p className="mb-3 text-sm text-red-300">{error}</p>}

              {comments.isLoading ? (
                <div className="glass h-20 animate-pulse rounded-2xl" />
              ) : comments.data && comments.data.length > 0 ? (
                <ul className="space-y-3">
                  {comments.data.map((c) => (
                    <li
                      key={c.id}
                      className="rounded-[1.5rem] border border-[hsl(190_80%_85%/0.18)] bg-[hsl(200_60%_12%/0.3)] p-4"
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-[hsl(190_100%_88%)]">
                          {c.authorName}
                        </span>
                        <span className="flex items-center gap-2 text-[11px] text-[hsl(195_40%_78%)]">
                          {timeAgo(c.createdAt)}
                          {user?.id === c.userId && (
                            <button
                              className="text-red-300 hover:underline"
                              onClick={async () => {
                                await removeComment.mutateAsync({ id: c.id });
                                await utils.listings.comments.invalidate({ id });
                                await utils.listings.get.invalidate({ id });
                              }}
                            >
                              حذف
                            </button>
                          )}
                        </span>
                      </div>
                      <p className="whitespace-pre-line text-sm leading-6 text-[hsl(195_55%_90%)]">{c.body}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-[1.5rem] border border-dashed border-[hsl(190_80%_85%/0.25)] p-6 text-center text-sm text-[hsl(195_45%_80%)]">
                  بعده ما أكو تعليقات — كن أول واحد يعلّق.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
