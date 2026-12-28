export type GrapeState = "sweet" | "sour" | "active" | "eaten" | "missed";

const FILLS: Record<GrapeState, [string, string]> = {
  sweet: ["#c084fc", "#581c87"],
  sour: ["#bef264", "#3f6212"],
  active: ["#fde68a", "#b45309"],
  eaten: ["#1e1b4b", "#0f0a2e"],
  missed: ["#7f1d1d", "#450a0a"],
};

interface GrapeProps {
  state: GrapeState;
  size?: number;
  label?: string;
  onClick?: () => void;
  className?: string;
}

export const Grape = ({ state, size = 48, label, onClick, className = "" }: GrapeProps) => {
  const [light, dark] = FILLS[state];
  const id = `g-${state}`;
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={`relative inline-flex items-center justify-center transition-all duration-300 ${className}`}
      style={{ width: size, height: size }}
      aria-label={label}
    >
      <svg viewBox="0 0 40 40" width={size} height={size} className="absolute inset-0">
        <defs>
          <radialGradient id={id} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={light} />
            <stop offset="100%" stopColor={dark} />
          </radialGradient>
        </defs>
        <circle
          cx="20"
          cy="20"
          r="18"
          fill={`url(#${id})`}
          stroke={state === "eaten" ? "#4338ca" : "none"}
          strokeDasharray={state === "eaten" ? "3 3" : undefined}
        />
        {state !== "eaten" && <ellipse cx="13" cy="12" rx="5" ry="3" fill="white" opacity="0.45" />}
      </svg>
      {label && (
        <span className="relative text-[10px] font-bold text-white/90 drop-shadow">{label}</span>
      )}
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
