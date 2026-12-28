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
      <p className="text-center text-sky-50">Rozbij granat o próg. Liczy się każda pestka.</p>
      <div className="relative w-full h-80" onClick={phase === "ready" ? smash : undefined}>
        {phase !== "smashed" && (
          <img
            src="/art/grecja-pomegranate.webp"
            alt="Granat"
            width={128}
            height={128}
            draggable={false}
            className="absolute left-1/2 w-32 h-32 -ml-16 select-none"
            style={{
              top: phase === "falling" ? "calc(100% - 7rem)" : "0.5rem",
              transition: "top 0.65s cubic-bezier(0.55, 0, 1, 0.45)",
            }}
          />
        )}
        {phase === "smashed" && (
          <>
            <img
              src="/art/grecja-smashed.webp"
              alt="Rozbity granat"
              width={256}
              height={128}
              draggable={false}
              className="absolute left-1/2 bottom-3 -translate-x-1/2 w-64 select-none"
            />
            {fate.seeds.map((s, i) => (
              <img
                key={i}
                src="/art/grecja-seed.webp"
                alt=""
                draggable={false}
                className="absolute left-1/2 bottom-8 scatter select-none"
                style={
                  {
                    width: s.size * 1.6,
                    height: s.size * 1.6,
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
        <div className="absolute bottom-0 left-0 right-0 h-6 rounded bg-linear-to-b from-slate-100 via-slate-300 to-slate-500 border-t border-white shadow-[0_4px_12px_rgba(0,0,0,0.5)] text-center text-[10px] font-semibold text-slate-600 leading-6">
          PRÓG
        </div>
      </div>

      {phase === "ready" && <ActionButton onClick={smash}>Rzuć granatem!</ActionButton>}
      {phase === "smashed" && (
        <div className="text-center animate-fade-in-up flex flex-col items-center gap-3">
          <p className="aero-label">Rozsypanych pestek</p>
          <p className="text-6xl font-bold aero-title tabular-nums">{shown}</p>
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
