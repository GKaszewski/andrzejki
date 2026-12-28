import type { ButtonHTMLAttributes, ReactNode } from "react";

export const GoldButton = ({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    {...props}
    className={`px-8 py-3.5 rounded-full font-bold text-indigo-950 bg-linear-to-b from-amber-200 to-amber-500 shadow-[0_0_25px_rgba(251,191,36,0.35)] hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 disabled:active:scale-100 ${className}`}
  />
);

export const GhostButton = ({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    {...props}
    className={`px-6 py-3 rounded-full font-medium border border-white/20 bg-white/5 hover:bg-white/10 active:scale-95 transition-all ${className}`}
  />
);

export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div
    className={`w-full rounded-2xl border border-amber-300/20 bg-white/5 backdrop-blur-md p-5 shadow-[0_0_40px_rgba(251,191,36,0.08)] ${className}`}
  >
    {children}
  </div>
);

export const Hint = ({ children }: { children: ReactNode }) => (
  <p className="text-sm text-indigo-200/70 text-center animate-pulse">{children}</p>
);

export const Toast = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div
    role="status"
    className={`mx-auto w-max max-w-full px-4 py-2 rounded-full bg-indigo-950/90 border border-amber-300/30 text-sm animate-fade-in-up ${className}`}
  >
    {children}
  </div>
);
