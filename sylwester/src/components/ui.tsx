import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

/** Green gel: the main step forward (reveal fate, collect grape, midnight). */
export const PrimaryButton = ({ className = "", ...props }: ButtonProps) => (
  <button {...props} className={`aero-btn aero-btn-green ${className}`} />
);

/** Aqua gel: an action inside a station (spin, burn, jump). */
export const ActionButton = ({ className = "", ...props }: ButtonProps) => (
  <button {...props} className={`aero-btn aero-btn-aqua ${className}`} />
);

/** Glass: secondary navigation. */
export const SecondaryButton = ({ className = "", ...props }: ButtonProps) => (
  <button {...props} className={`aero-btn aero-btn-glass ${className}`} />
);

export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div
    className={`w-full aero-glass p-5 ${className}`}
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
