import { useState, type CSSProperties } from "react";
import { ActionButton, PrimaryButton } from "@/components/ui";
import { crack, unlockAudio, vibrate } from "@/lib/audio";
import { useCountUp } from "@/lib/hooks";
import type { StationProps } from "./types";

const tier = (n: number) =>
  n < 250
    ? "Skromnie, ale pewnie. W kwietniu szczęście przyjdzie w małych porcjach, jak meze."
    : n < 450
      ? "Dobry rok! Pestki dotarły aż pod kanapę. W kwietniu szczęścia będzie pod dostatkiem."
      : "Pestki są wszędzie, więc w kwietniu szczęście też. Sprzątania niestety też będzie sporo.";

export const Grecja = ({ rng, onDone }: StationProps) => {
  const [fate] = useState(() => ({
    count: rng.int(90, 640),
    seeds: Array.from({ length: 70 }, () => ({
      dx: (rng.next() - 0.5) * 340,
      dy: -rng.next() * 260 + 20,
      size: 5 + rng.next() * 5,
      delay: rng.next() * 150,
    })),
  }));
  const [phase, setPhase] = useState<"ready" | "falling" | "smashed">("ready");
  const shown = useCountUp(fate.count, phase === "smashed", 2000);

  const smash = () => {
    unlockAudio();
    setPhase("falling");
    setTimeout(() => {
      setPhase("smashed");
      crack();
      vibrate([120, 40, 60]);
    }, 650);
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <p className="text-center text-indigo-100">Rozbij granat o próg. Liczy się każda pestka.</p>
      <div className="relative w-full h-80" onClick={phase === "ready" ? smash : undefined}>
        {phase !== "smashed" && (
          <svg
            viewBox="0 0 100 100"
            className="absolute left-1/2 w-32 h-32 -ml-16 drop-shadow-2xl"
            style={{
              top: phase === "falling" ? "calc(100% - 7rem)" : "0.5rem",
              transition: "top 0.65s cubic-bezier(0.55, 0, 1, 0.45)",
            }}
          >
            <path d="M40 14 L44 4 L48 12 L52 3 L56 12 L60 4 L62 15Z" fill="#7f1d1d" />
            <circle cx="50" cy="56" r="42" fill="#b91c1c" />
            <ellipse cx="36" cy="40" rx="12" ry="7" fill="#fca5a5" opacity="0.45" />
          </svg>
        )}
        {phase === "smashed" && (
          <>
            <div className="absolute left-1/2 bottom-6 -translate-x-1/2 w-40 h-8 rounded-[50%] bg-red-800/80 blur-[1px]" />
            {fate.seeds.map((s, i) => (
              <span
                key={i}
                className="absolute left-1/2 bottom-8 rounded-full bg-linear-to-br from-rose-300 to-red-600 scatter"
                style={
                  {
                    width: s.size,
                    height: s.size * 1.3,
                    "--dx": `${s.dx}px`,
                    "--dy": `${s.dy}px`,
                    "--rot": `${s.dx}deg`,
                    "--delay": `${s.delay}ms`,
                  } as CSSProperties
                }
              />
            ))}
          </>
        )}
        <div className="absolute bottom-0 left-0 right-0 h-6 rounded bg-linear-to-b from-amber-700 to-amber-950 border-t-2 border-amber-500 text-center text-[10px] text-amber-200/70 leading-6">
          PRÓG
        </div>
      </div>

      {phase === "ready" && <ActionButton onClick={smash}>Rzuć granatem!</ActionButton>}
      {phase === "smashed" && (
        <div className="text-center animate-fade-in-up flex flex-col items-center gap-3">
          <p className="text-sm uppercase tracking-widest text-amber-300">Rozsypanych pestek</p>
          <p className="text-6xl font-black text-rose-200 tabular-nums">{shown}</p>
          {shown === fate.count && (
            <PrimaryButton
              onClick={() => onDone({ emoji: "💥", headline: `${fate.count} pestek szczęścia`, text: tier(fate.count) })}
            >
              Odbierz winogrono
            </PrimaryButton>
          )}
        </div>
      )}
    </div>
  );
};
