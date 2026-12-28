import { useState } from "react";

/** `empty` = station not found yet (glass bubble); the rest are finale states. */
export type GrapeState = "sweet" | "empty" | "sour" | "active" | "eaten" | "missed";

interface GrapeProps {
  state: GrapeState;
  size?: number;
  label?: string;
  onClick?: () => void;
  className?: string;
}

/** A rendered grape sprite (public/art/grape-<state>.webp). */
export const Grape = ({ state, size = 48, label, onClick, className = "" }: GrapeProps) => {
  const Tag = onClick ? "button" : "div";
  const [loaded, setLoaded] = useState(false);
  return (
    <Tag
      onClick={onClick}
      // fallback disc keeps the grape visible while its image loads
      className={`relative inline-flex items-center justify-center rounded-full transition-all duration-300 ${loaded ? "" : "bg-white/10"} ${className}`}
      style={{ width: size, height: size }}
      aria-label={label}
    >
      <img
        src={`/art/grape-${state}.webp`}
        alt=""
        width={size}
        height={size}
        draggable={false}
        onLoad={() => setLoaded(true)}
        className="absolute inset-0 scale-[1.15] pointer-events-none"
      />
      {label && <span className="relative text-[10px] font-bold text-white/90 drop-shadow">{label}</span>}
    </Tag>
  );
};

/** Rows of a bunch of grapes: 4, 3, 3, 2 = 12. */
const BUNCH_ROWS = [
  [0, 1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
  [10, 11],
];

export const GrapeBunch = ({
  states,
  size = 52,
  labels,
  onGrape,
}: {
  states: GrapeState[];
  size?: number;
  labels?: string[];
  onGrape?: (i: number) => void;
}) => (
  <div className="flex flex-col items-center">
    <svg width={size * 1.6} height={size * 0.8} viewBox="0 0 60 30" className="-mb-2">
      <path d="M30 30 C30 18 28 10 34 2" stroke="#a16207" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M33 10 C42 2 52 6 56 12 C46 14 38 14 33 10Z" fill="#4d7c0f" />
    </svg>
    {BUNCH_ROWS.map((row, r) => (
      <div key={r} className="flex" style={{ marginTop: r ? -size * 0.14 : 0 }}>
        {row.map((i) => (
          <Grape
            key={i}
            state={states[i]}
            size={size}
            label={labels?.[i]}
            onClick={onGrape ? () => onGrape(i) : undefined}
            className={states[i] === "active" ? "scale-110 animate-pulse" : ""}
          />
        ))}
      </div>
    ))}
  </div>
);
