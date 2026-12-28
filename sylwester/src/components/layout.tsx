import type { ReactNode } from "react";
import { Sparkles } from "@/components/sparkles";
import { navigate } from "@/lib/router";

interface LayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  back?: boolean;
}

export const Layout = ({ children, title, subtitle, back = true }: LayoutProps) => (
  <div className="min-h-dvh bg-[radial-gradient(ellipse_at_top,#312e81_0%,#0f0a2e_45%,#020617_100%)] text-white flex flex-col items-center px-4 pb-6 overflow-x-hidden">
    <Sparkles />

    {back && (
      <button
        onClick={() => navigate()}
        className="fixed top-4 left-4 z-50 h-11 px-4 flex items-center gap-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-sm hover:bg-white/20 transition-all"
        aria-label="Wróć do winogron"
      >
        ← 🍇
      </button>
    )}

    {title && (
      <header className="relative z-10 w-full max-w-md text-center pt-16 pb-4">
        {subtitle && (
          <p className="text-xs uppercase tracking-[0.3em] text-amber-200/70 mb-2">{subtitle}</p>
        )}
        <h1 className="text-3xl font-black tracking-wide text-transparent bg-clip-text bg-linear-to-b from-amber-100 via-amber-300 to-amber-600 drop-shadow-lg">
          {title}
        </h1>
        <div className="h-px w-32 bg-linear-to-r from-transparent via-amber-400 to-transparent mx-auto mt-3" />
      </header>
    )}

    <main className="relative z-10 w-full max-w-md flex-1 flex flex-col items-center gap-6">
      {children}
    </main>

    <footer className="relative z-10 pt-8 text-xs text-amber-200/40">Sylwester 2026 → 2027</footer>
  </div>
);
