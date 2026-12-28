import { useRef, useState } from "react";
import { PrimaryButton, Hint } from "@/components/ui";
import { chime, crack, unlockAudio, vibrate } from "@/lib/audio";
import type { StationProps } from "./types";

type Core = "star" | "cross" | "heart" | "worm";

const VERDICTS: Record<Core, { emoji: string; headline: string; text: string }> = {
  star: { emoji: "⭐", headline: "Gwiazdka!", text: "Zdrowy, szczęśliwy rok, a listopad wyjątkowo udany." },
  cross: {
    emoji: "✖️",
    headline: "Krzyżyk…",
    text: "Według tradycji to zapowiedź kłopotów. Na szczęście jest sposób: zjedz to jabłko do końca. W listopadzie uważaj na zakrętach.",
  },
  heart: { emoji: "💗", headline: "Serce!", text: "Takiego wyniku Czesi nie przewidzieli. W listopadzie miłość pojawi się tam, gdzie jej nie szukasz." },
  worm: { emoji: "🐛", headline: "Robak", text: "W jabłku ktoś już mieszka. W listopadzie pilnuj lodówki i nie daj sobie wejść na głowę." },
};

export const Czechy = ({ rng, onDone }: StationProps) => {
  const [core] = useState<Core>(() =>
    rng.weighted([["star", 68], ["cross", 17], ["heart", 10], ["worm", 5]] as const)
  );
  const [cut, setCut] = useState(false);
  const [drag, setDrag] = useState(0);
  const startX = useRef<number | null>(null);

  const doCut = () => {
    if (cut) return;
    unlockAudio();
    crack();
    vibrate(60);
    setCut(true);
    setTimeout(chime, 600);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <p className="text-center text-sky-50">Przekrój jabłko w poprzek. Gwiazdka czy krzyżyk?</p>
      <div
        className="relative w-64 h-64 touch-none"
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerMove={(e) => {
          if (startX.current == null || cut) return;
          const d = Math.abs(e.clientX - startX.current);
          setDrag(d);
          if (d > 140) doCut();
        }}
        onPointerUp={() => {
          startX.current = null;
          setDrag(0);
        }}
      >
        {!cut ? (
          <>
            <img
              src="/art/czechy-apple.webp"
              alt="Jabłko"
              width={256}
              height={256}
              draggable={false}
              className="w-full h-full pointer-events-none select-none"
            />
            <div
              className="absolute left-0 top-1/2 h-0.5 bg-white shadow-[0_0_10px_white]"
              style={{ width: `${Math.min(100, (drag / 140) * 100)}%` }}
            />
          </>
        ) : (
          <div className="w-full h-full animate-grape-in">
            <img
              src={`/art/czechy-core-${core}.webp`}
              alt="Przekrojone jabłko"
              width={256}
              height={256}
              draggable={false}
              className="w-full h-full pointer-events-none select-none"
            />
          </div>
        )}
      </div>
      {!cut ? (
        <>
          <Hint>Przeciągnij palcem w poprzek jabłka</Hint>
          <button onClick={doCut} className="text-sm text-sky-300 underline">
            albo stuknij tutaj
          </button>
        </>
      ) : (
        <div className="text-center animate-fade-in-up flex flex-col items-center gap-3">
          <p className="text-3xl font-bold aero-title">{VERDICTS[core].headline}</p>
          <PrimaryButton onClick={() => onDone(VERDICTS[core])}>Odbierz winogrono</PrimaryButton>
        </div>
      )}
    </div>
  );
};
