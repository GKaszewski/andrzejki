import { useState, type CSSProperties } from "react";
import { PrimaryButton, Hint } from "@/components/ui";
import { crack, vibrate } from "@/lib/audio";
import { useCountUp } from "@/lib/hooks";
import type { StationProps } from "./types";

const TAPS = 6;
const SHARDS = 11;

const tier = (n: number) =>
  n < 16
    ? "Mała, ale wierna paczka. W marcu ktoś z niej bardzo ci pomoże."
    : n < 33
      ? "Solidna ekipa. W marcu ktoś z niej zrobi dla ciebie więcej, niż prosisz."
      : "Pod twoimi drzwiami jest pobojowisko. W marcu okaże się, że masz więcej przyjaciół niż krzeseł.";

export const Dania = ({ rng, onDone }: StationProps) => {
  const [fate] = useState(() => ({
    count: rng.int(7, 48),
    cracks: Array.from({ length: TAPS }, () => {
      let x = 50;
      let y = 50;
      const angle = rng.next() * Math.PI * 2;
      const pts = [`${x},${y}`];
      for (let i = 0; i < 4; i++) {
        const a = angle + (rng.next() - 0.5) * 0.9;
        x += Math.cos(a) * 11;
        y += Math.sin(a) * 11;
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return pts.join(" ");
    }),
    shards: Array.from({ length: SHARDS }, (_, i) => {
      const a0 = (i / SHARDS) * Math.PI * 2;
      const a1 = ((i + 1) / SHARDS) * Math.PI * 2;
      const mid = (a0 + a1) / 2;
      const p = (a: number) => `${50 + Math.cos(a) * 50}% ${50 + Math.sin(a) * 50}%`;
      return {
        clip: `polygon(50% 50%, ${p(a0)}, ${p(mid)}, ${p(a1)})`,
        dx: Math.cos(mid) * (60 + rng.next() * 50),
        dy: Math.sin(mid) * (40 + rng.next() * 40) + 30,
        rot: (rng.next() - 0.5) * 300,
      };
    }),
  }));
  const [taps, setTaps] = useState(0);
  const broken = taps >= TAPS;
  const shown = useCountUp(fate.count, broken, 1800);

  const hit = () => {
    if (broken) return;
    crack();
    vibrate(taps === TAPS - 1 ? [80, 30, 120] : 30);
    setTaps((t) => t + 1);
  };

  const plate = (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <circle cx="50" cy="50" r="49" fill="#f8fafc" />
      <circle cx="50" cy="50" r="40" fill="none" stroke="#1d4ed8" strokeWidth="2" />
      <circle cx="50" cy="50" r="36" fill="none" stroke="#1d4ed8" strokeWidth="0.6" strokeDasharray="2 2" />
      <circle cx="50" cy="50" r="30" fill="#f1f5f9" />
      <path d="M50 30 l4 10 h-8z M50 70 l4 -10 h-8z M30 50 l10 4 v-8z M70 50 l-10 4 v-8z" fill="#1d4ed8" opacity="0.7" />
      {fate.cracks.slice(0, taps).map((pts, i) => (
        <polyline key={i} points={pts} fill="none" stroke="#334155" strokeWidth="0.8" />
      ))}
    </svg>
  );

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <p className="text-center text-indigo-100">
        Wyobraź sobie drzwi swoich przyjaciół. Teraz roztrzaskaj o nie talerz.
      </p>
      <div className="relative w-64 h-64">
        {!broken ? (
          <button key={taps} onClick={hit} className={`w-full h-full drop-shadow-2xl ${taps ? "animate-wobble" : ""}`}>
            {plate}
          </button>
        ) : (
          fate.shards.map((s, i) => (
            <div
              key={i}
              className="absolute inset-0 scatter"
              style={
                {
                  clipPath: s.clip,
                  opacity: 0.55,
                  "--dx": `${s.dx}px`,
                  "--dy": `${s.dy}px`,
                  "--rot": `${s.rot}deg`,
                  "--dur": "1.1s",
                } as CSSProperties
              }
            >
              {plate}
            </div>
          ))
        )}
      </div>

      {!broken ? (
        <Hint>Stukaj w talerz! ({taps}/{TAPS})</Hint>
      ) : (
        <div className="relative z-10 text-center animate-fade-in-up flex flex-col items-center gap-3 mt-10">
          <p className="text-sm uppercase tracking-widest text-amber-300">Skorup pod drzwiami</p>
          <p className="text-6xl font-black text-amber-100 tabular-nums">{shown}</p>
          {shown === fate.count && (
            <PrimaryButton
              onClick={() =>
                onDone({ emoji: "🍽️", headline: `${fate.count} skorup pod drzwiami`, text: tier(fate.count) })
              }
            >
              Odbierz winogrono
            </PrimaryButton>
          )}
        </div>
      )}
    </div>
  );
};
