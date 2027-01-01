import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/_core/trpc";
import { useAuth } from "@/_core/useAuth";
import Layout from "@/components/Layout";
import ListingCard from "@/components/ListingCard";

const CATS = ["الكل", "إلكترونيات", "ملابس", "أثاث", "سيارات", "عقارات", "أدوات منزلية", "تجميل", "أطفال", "رياضة", "عام"];

export default function Home() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("الكل");

  const list = trpc.listings.list.useQuery({ search: term || undefined, category, limit: 30 });

  return (
    <Layout>
      {/* Hero */}
      <section className="glass-strong relative mb-8 overflow-hidden rounded-[2.5rem] px-6 py-10 text-center sm:px-12 sm:py-14">
        <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-cyan-400/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-sky-500/30 blur-3xl" />
        <p className="mb-3 inline-block rounded-full border border-[hsl(190_90%_85%/0.35)] bg-[hsl(195_80%_80%/0.12)] px-4 py-1 text-xs font-bold text-[hsl(190_100%_88%)]">
          🇮🇶 سوق عراقي 100% — بيع واشتري بثقة
        </p>
        <h1 className="aqua-title mb-3 text-3xl font-black leading-tight sm:text-5xl">
          مجر ابو اسد
        </h1>
        <p className="mx-auto mb-7 max-w-xl text-sm leading-7 text-[hsl(195_50%_88%)] sm:text-base">
          اعرض بضاعتك، حدّد سعرك بالدينار العراقي، وخلي المشتري يوصلك بضغطة زر. كلشي واضح، كلشي فخم.
        </p>

        <form
          className="mx-auto flex max-w-2xl flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            setTerm(search.trim());
          }}
        >
          <input
            className="glass-input flex-1 px-5 py-3 text-sm"
            placeholder="دوّر على منتج… (مثلاً: آيفون، كنبة، دراجة)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="aqua-btn px-7 py-3 text-sm">
            🔍 دوّر
          </button>
        </form>

        {!user && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/register" className="aqua-btn px-6 py-2.5 text-sm">
              سجّل وابدأ تنشر
            </Link>
            <Link to="/login" className="aqua-ghost px-6 py-2.5 text-sm font-bold">
              عندي حساب — دخول
            </Link>
          </div>
        )}
      </section>

      {/* Categories */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {CATS.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
              category === c
                ? "aqua-btn"
                : "aqua-ghost"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Listings */}
      {list.isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass h-80 animate-pulse rounded-[2rem]" />
          ))}
        </div>
      ) : list.isError ? (
        <div className="glass rounded-[2rem] p-10 text-center">
          <p className="mb-2 text-2xl">😵</p>
          <p className="font-bold text-[hsl(195_70%_92%)]">صارت مشكلة بجلب المنشورات</p>
          <button className="aqua-ghost mt-4 px-5 py-2 text-sm font-bold" onClick={() => list.refetch()}>
            جرّب مرة ثانية
          </button>
        </div>
      ) : list.data && list.data.length > 0 ? (
        <>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[hsl(195_70%_95%)]">
              {term ? `نتائج البحث عن "${term}"` : category === "الكل" ? "أحدث المنشورات" : `قسم ${category}`}
            </h2>
            <span className="text-xs text-[hsl(195_40%_80%)]">{list.data.length} منشور</span>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.data.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        </>
      ) : (
        <div className="glass rounded-[2rem] p-12 text-center">
          <p className="mb-3 text-5xl">🐠</p>
          <h3 className="mb-2 text-xl font-extrabold text-[hsl(195_70%_95%)]">
            {term ? "ما لكينا شي بهذا البحث" : "المجر بعده فاضي"}
          </h3>
          <p className="mx-auto mb-6 max-w-md text-sm leading-6 text-[hsl(195_45%_82%)]">
            {term
              ? "جرّب كلمة ثانية أو غيّر القسم — يمكن المنتج موجود باسم مختلف."
              : "أول واحد ينشر منتج بالمجر يخليه يلمع. ارفع صورة، حط السعر، وابدأ البيع."}
          </p>
          {user ? (
            <Link to="/new" className="aqua-btn inline-block px-7 py-3 text-sm">
              + انشر أول منتج
            </Link>
          ) : (
            <Link to="/register" className="aqua-btn inline-block px-7 py-3 text-sm">
              سجّل وانشر أول منتج
            </Link>
          )}
        </div>
      )}
    </Layout>
  );
}
