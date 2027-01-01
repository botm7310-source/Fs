import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/useAuth";
import AquaBackground from "./AquaBackground";

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [loc, navigate] = useLocation();

  const navItem = (href: string, label: string) => {
    const active = loc === href;
    return (
      <Link
        to={href}
        className={`rounded-full px-4 py-2 text-sm font-bold transition ${
          active
            ? "bg-[hsl(188_90%_55%/0.25)] text-[hsl(188_100%_85%)] border border-[hsl(190_90%_80%/0.5)]"
            : "text-[hsl(195_50%_88%)] hover:bg-[hsl(195_80%_80%/0.14)]"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <div className="relative min-h-screen">
      <AquaBackground />
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
        <div className="glass mx-auto flex max-w-6xl flex-wrap items-center gap-2 rounded-[2rem] px-4 py-3 sm:gap-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-cyan-300 to-sky-600 text-2xl shadow-lg shadow-cyan-500/30">
              🐟
            </span>
            <span className="flex flex-col leading-tight">
              <span className="aqua-title text-lg font-black sm:text-xl">مجر ابو اسد</span>
              <span className="text-[11px] text-[hsl(195_40%_80%)]">سوق العراق المائي</span>
            </span>
          </Link>

          <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto sm:order-none sm:ms-auto sm:w-auto">
            {navItem("/", "الرئيسية")}
            {user && navItem("/new", "انشر منتج")}
            {user && navItem("/my", "منشوراتي")}
          </nav>

          <div className="ms-auto flex items-center gap-2 sm:ms-0">
            {user ? (
              <>
                <span className="hidden max-w-[140px] truncate text-sm font-semibold text-[hsl(195_60%_90%)] sm:inline">
                  {user.name || user.email}
                </span>
                <button
                  className="aqua-ghost px-4 py-2 text-sm font-bold"
                  onClick={async () => {
                    await logout();
                    navigate("/");
                  }}
                >
                  خروج
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="aqua-ghost px-4 py-2 text-sm font-bold">
                  دخول
                </Link>
                <Link to="/register" className="aqua-btn px-4 py-2 text-sm">
                  حساب جديد
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-3 pb-16 pt-6 sm:px-6">{children}</main>

      <footer className="pb-8 text-center text-xs text-[hsl(195_40%_75%/0.8)]">
        مجر ابو اسد © {new Date().getFullYear()} — كلشي بالدينار العراقي 🇮🇶
      </footer>
    </div>
  );
}
