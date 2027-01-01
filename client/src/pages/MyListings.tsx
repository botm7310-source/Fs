import { Link } from "wouter";
import { trpc } from "@/_core/trpc";
import Layout from "@/components/Layout";
import ListingCard from "@/components/ListingCard";

export default function MyListings() {
  const utils = trpc.useUtils();
  const mine = trpc.listings.mine.useQuery();
  const removeListing = trpc.listings.remove.useMutation();

  return (
    <Layout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="aqua-title text-2xl font-black sm:text-3xl">منشوراتي</h1>
          <p className="mt-1 text-sm text-[hsl(195_45%_82%)]">كل البضاعة اللي ناشرها بالمجر</p>
        </div>
        <Link to="/new" className="aqua-btn px-6 py-2.5 text-sm">
          + انشر منتج جديد
        </Link>
      </div>

      {mine.isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass h-80 animate-pulse rounded-[2rem]" />
          ))}
        </div>
      ) : mine.isError ? (
        <div className="glass rounded-[2rem] p-10 text-center">
          <p className="mb-2 text-2xl">😵</p>
          <p className="font-bold">صارت مشكلة بجلب منشوراتك</p>
          <button className="aqua-ghost mt-4 px-5 py-2 text-sm font-bold" onClick={() => mine.refetch()}>
            جرّب مرة ثانية
          </button>
        </div>
      ) : mine.data && mine.data.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {mine.data.map((item) => (
            <div key={item.id} className="relative">
              <ListingCard item={item} />
              <button
                onClick={async () => {
                  if (!confirm("متأكد تريد تحذف هذا المنشور؟")) return;
                  await removeListing.mutateAsync({ id: item.id });
                  await utils.listings.mine.invalidate();
                  await utils.listings.list.invalidate();
                }}
                disabled={removeListing.isPending}
                className="absolute top-3 left-3 rounded-full border border-red-400/40 bg-[hsl(205_70%_10%/0.7)] px-3 py-1.5 text-xs font-bold text-red-200 backdrop-blur transition hover:bg-red-500/30"
              >
                🗑 حذف
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass rounded-[2rem] p-12 text-center">
          <p className="mb-3 text-5xl">📦</p>
          <h3 className="mb-2 text-xl font-extrabold">بعدك ما ناشر شي</h3>
          <p className="mx-auto mb-6 max-w-md text-sm leading-6 text-[hsl(195_45%_82%)]">
            ارفع صورة أول منتج، حط السعر بالدينار، وخلي المشترين يوصلونك.
          </p>
          <Link to="/new" className="aqua-btn inline-block px-7 py-3 text-sm">
            + انشر أول منتج
          </Link>
        </div>
      )}
    </Layout>
  );
}
