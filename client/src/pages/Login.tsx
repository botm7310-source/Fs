import { useState, type FormEvent } from "react";
import { Link, Redirect } from "wouter";
import { useAuth } from "@/_core/useAuth";
import Layout from "@/components/Layout";

export default function Login() {
  const { login, user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ما نجح الدخول");
    } finally {
      setBusy(false);
    }
  }

  if (user) return <Redirect to="/" />;

  return (
    <Layout>
      <div className="mx-auto max-w-md py-6">
        <div className="glass-strong rounded-[2.5rem] p-7 sm:p-9">
          <div className="mb-6 text-center">
            <span className="mb-3 inline-grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-cyan-300 to-sky-600 text-3xl shadow-lg shadow-cyan-500/30">
              🐟
            </span>
            <h1 className="aqua-title text-2xl font-black">هلا بيك بالمجر</h1>
            <p className="mt-1 text-sm text-[hsl(195_45%_82%)]">سجّل دخولك وكمّل بيعك</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-bold text-[hsl(195_60%_90%)]">
                البريد الإلكتروني
              </label>
              <input
                id="email"
                type="email"
                className="glass-input w-full px-4 py-3 text-sm"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                dir="ltr"
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-bold text-[hsl(195_60%_90%)]">
                كلمة المرور
              </label>
              <input
                id="password"
                type="password"
                className="glass-input w-full px-4 py-3 text-sm"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                dir="ltr"
              />
            </div>
            {error && (
              <p className="rounded-2xl border border-red-400/40 bg-red-500/15 px-4 py-2.5 text-sm text-red-200">
                {error}
              </p>
            )}
            <button type="submit" className="aqua-btn w-full py-3 text-sm" disabled={busy}>
              {busy ? "جاري الدخول…" : "دخول"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[hsl(195_45%_82%)]">
            ما عندك حساب؟{" "}
            <Link to="/register" className="font-bold text-[hsl(188_100%_80%)] underline">
              سجّل حساب جديد
            </Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}
