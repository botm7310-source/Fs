import { useRef, useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/_core/trpc";
import Layout from "@/components/Layout";

const CATS = ["إلكترونيات", "ملابس", "أثاث", "سيارات", "عقارات", "أدوات منزلية", "تجميل", "أطفال", "رياضة", "عام"];

export default function NewListing() {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("عام");
  const [phone, setPhone] = useState("");
  const [handle, setHandle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const uploadUrlM = trpc.files.uploadUrl.useMutation();
  const commitM = trpc.files.commit.useMutation();
  const createM = trpc.listings.create.useMutation();

  function pickFile(f: File | null) {
    setError(null);
    if (!f) {
      setFile(null);
      setPreview(null);
      return;
    }
    if (!["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"].includes(f.type)) {
      setError("ارفع صورة بصيغة PNG أو JPG أو WEBP فقط");
      return;
    }
    if (f.size > 8 * 1024 * 1024) {
      setError("حجم الصورة لازم يكون أقل من 8 ميغا");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!file) {
      setError("لازم ترفع صورة للمنتج");
      return;
    }
    const priceNum = Number(price.replace(/[^\d]/g, ""));
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setError("اكتب سعر صحيح بالدينار العراقي");
      return;
    }
    if (!phone.trim() && !handle.trim()) {
      setError("حط رقمك أو حسابك حتى المشتري يوصلك");
      return;
    }
    setBusy(true);
    try {
      const up = await uploadUrlM.mutateAsync({ name: file.name, contentType: file.type });
      const put = await fetch(up.uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });
      if (!put.ok) throw new Error("ما نجح رفع الصورة — جرّب مرة ثانية");
      await commitM.mutateAsync({ key: up.key, name: file.name });
      const created = await createM.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        priceIqd: priceNum,
        imageUrl: up.publicPath,
        imageKey: up.key,
        contactPhone: phone.trim(),
        contactHandle: handle.trim(),
        category,
      });
      await utils.listings.list.invalidate();
      navigate(`/listing/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "صارت مشكلة بالنشر");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-2xl">
        <div className="mb-5 text-center">
          <h1 className="aqua-title text-2xl font-black sm:text-3xl">انشر منتجك</h1>
          <p className="mt-1 text-sm text-[hsl(195_45%_82%)]">صورة حلوة + سعر واضح = بيعة أسرع</p>
        </div>

        <form onSubmit={onSubmit} className="glass-strong space-y-5 rounded-[2.5rem] p-6 sm:p-8">
          {/* Image */}
          <div>
            <label className="mb-2 block text-sm font-bold text-[hsl(195_60%_90%)]">صورة المنتج</label>
            <div
              onClick={() => fileRef.current?.click()}
              className="relative flex min-h-[190px] cursor-pointer items-center justify-center overflow-hidden rounded-[1.75rem] border-2 border-dashed border-[hsl(190_80%_80%/0.35)] bg-[hsl(200_60%_12%/0.35)] transition hover:border-[hsl(188_90%_65%/0.7)]"
            >
              {preview ? (
                <img src={preview} alt="معاينة" className="max-h-[280px] w-full object-cover" />
              ) : (
                <div className="p-6 text-center">
                  <p className="mb-2 text-4xl">📸</p>
                  <p className="text-sm font-bold text-[hsl(195_60%_90%)]">اضغط لاختيار صورة</p>
                  <p className="mt-1 text-xs text-[hsl(195_40%_78%)]">PNG / JPG / WEBP — حتى 8 ميغا</p>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              className="hidden"
              onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <div>
            <label htmlFor="title" className="mb-1.5 block text-sm font-bold text-[hsl(195_60%_90%)]">
              اسم المنتج
            </label>
            <input
              id="title"
              className="glass-input w-full px-4 py-3 text-sm"
              placeholder="مثلاً: آيفون 15 برو 256 كيك"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              required
            />
          </div>

          <div>
            <label htmlFor="desc" className="mb-1.5 block text-sm font-bold text-[hsl(195_60%_90%)]">
              الوصف
            </label>
            <textarea
              id="desc"
              className="glass-input min-h-[110px] w-full px-4 py-3 text-sm"
              placeholder="اكتب تفاصيل المنتج: الحالة، اللون، الضمان، مكان التسليم…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="price" className="mb-1.5 block text-sm font-bold text-[hsl(195_60%_90%)]">
                السعر (دينار عراقي)
              </label>
              <div className="relative">
                <input
                  id="price"
                  inputMode="numeric"
                  className="glass-input w-full px-4 py-3 pl-16 text-sm font-bold"
                  placeholder="250000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ""))}
                  required
                />
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[hsl(188_100%_80%)]">
                  د.ع
                </span>
              </div>
              {price && (
                <p className="mt-1.5 text-xs text-[hsl(195_45%_82%)]">
                  {new Intl.NumberFormat("ar-IQ").format(Number(price))} دينار
                </p>
              )}
            </div>
            <div>
              <label htmlFor="cat" className="mb-1.5 block text-sm font-bold text-[hsl(195_60%_90%)]">
                القسم
              </label>
              <select
                id="cat"
                className="glass-input w-full px-4 py-3 text-sm"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATS.map((c) => (
                  <option key={c} value={c} className="bg-[hsl(205_70%_12%)]">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-[hsl(190_80%_85%/0.2)] bg-[hsl(195_80%_80%/0.08)] p-4">
            <p className="mb-3 text-sm font-extrabold text-[hsl(190_100%_88%)]">
              📞 معلومات التواصل (حتى المشتري يوصلك)
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-xs font-bold text-[hsl(195_60%_90%)]">
                  رقم الهاتف / واتساب
                </label>
                <input
                  id="phone"
                  className="glass-input w-full px-4 py-3 text-sm"
                  placeholder="07701234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={40}
                  dir="ltr"
                />
              </div>
              <div>
                <label htmlFor="handle" className="mb-1.5 block text-xs font-bold text-[hsl(195_60%_90%)]">
                  حساب تيليجرام / انستغرام
                </label>
                <input
                  id="handle"
                  className="glass-input w-full px-4 py-3 text-sm"
                  placeholder="@abu_asad"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  maxLength={120}
                  dir="ltr"
                />
              </div>
            </div>
          </div>

          {error && (
            <p className="rounded-2xl border border-red-400/40 bg-red-500/15 px-4 py-2.5 text-sm text-red-200">
              {error}
            </p>
          )}

          <button type="submit" className="aqua-btn w-full py-3.5 text-base" disabled={busy}>
            {busy ? "جاري النشر…" : "🚀 انشر المنتج"}
          </button>
        </form>
      </div>
    </Layout>
  );
}
