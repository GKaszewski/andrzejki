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
        className="fixed top-4 left-4 z-50 h-11 !px-4 !py-0 flex items-center gap-1 text-sm aero-btn aero-btn-glass"
        aria-label="Wróć do winogron"
      >
        ← Winogrona
      </button>
    )}

    {title && (
      <header className="relative z-10 w-full max-w-md text-center pt-16 pb-4">
        {subtitle && (
          <p className="text-sm font-semibold text-sky-200/90 mb-1 [text-shadow:0_1px_2px_#000]">{subtitle}</p>
        )}
        <h1 className="text-4xl font-bold tracking-tight aero-title">
          {title}
        </h1>
      </header>
    )}

    <main className="relative z-10 w-full max-w-md flex-1 flex flex-col items-center gap-6">
      {children}
    </main>

    <footer className="relative z-10 pt-8 text-xs text-sky-200/40">Sylwester 2026 → 2027</footer>
  </div>
);
