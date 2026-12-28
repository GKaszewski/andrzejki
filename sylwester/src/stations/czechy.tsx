import { useRef, useState } from "react";
import { GoldButton, Hint } from "@/components/ui";
import { chime, crack, unlockAudio, vibrate } from "@/lib/audio";
import type { StationProps } from "./types";

type Core = "star" | "cross" | "heart" | "worm";

const VERDICTS: Record<Core, { emoji: string; headline: string; text: string }> = {
  star: { emoji: "⭐", headline: "Gwiazdka!", text: "Zdrowy, szczęśliwy rok – a listopad szczególnie jasny. Czesi by ci zazdrościli." },
  cross: {
    emoji: "✖️",
    headline: "Krzyżyk…",
    text: "Tradycja mówi: kłopoty. Ale tradycja nie wiedziała, że masz nas. Odczynienie: zjedz to jabłko do końca. W listopadzie bądź ostrożniej(sz)y na zakrętach.",
  },
  heart: { emoji: "💗", headline: "Serce!", text: "Tego nie ma w żadnej czeskiej księdze. W listopadzie miłość w niespodziewanym miejscu." },
  worm: { emoji: "🐛", headline: "Robak", text: "Ktoś się wprowadził bez płacenia czynszu. W listopadzie pilnuj lodówki – i swoich granic." },
};

const Section = ({ core }: { core: Core }) => (
  <svg viewBox="0 0 100 100" className="w-full h-full">
    <circle cx="50" cy="50" r="48" fill="#dc2626" />
    <circle cx="50" cy="50" r="44" fill="#fef9c3" />
    <circle cx="50" cy="50" r="30" fill="#fef3c7" stroke="#fde68a" />
    {(core === "star" || core === "worm") &&
      [0, 72, 144, 216, 288].map((a) => (
        <g key={a} transform={`rotate(${a} 50 50)`}>
          <path d="M50 50 Q44 36 50 22 Q56 36 50 50Z" fill="#a16207" opacity="0.35" />
          <ellipse cx="50" cy="33" rx="3" ry="5.5" fill="#451a03" />
        </g>
      ))}
    {core === "cross" &&
      [0, 90, 180, 270].map((a) => (
        <g key={a} transform={`rotate(${a} 50 50)`}>
          <rect x="47" y="24" width="6" height="26" fill="#78350f" opacity="0.5" />
          <ellipse cx="50" cy="32" rx="3" ry="5" fill="#451a03" />
        </g>
      ))}
    {core === "heart" && (
      <path d="M50 66 C30 52 34 36 44 36 C48 36 50 40 50 42 C50 40 52 36 56 36 C66 36 70 52 50 66Z" fill="#be185d" opacity="0.8" />
    )}
    {core === "worm" && (
      <text x="58" y="68" fontSize="22">
        🐛
      </text>
    )}
  </svg>
);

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
      <p className="text-center text-indigo-100">Przekrój jabłko w poprzek. Gwiazdka czy krzyżyk?</p>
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
            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-2xl">
              <path d="M50 22 C50 14 52 8 56 4" stroke="#713f12" strokeWidth="3" fill="none" />
              <path d="M54 12 C62 4 74 6 78 12 C68 16 60 16 54 12Z" fill="#16a34a" />
              <path d="M50 24 C30 10 6 24 10 52 C14 80 34 96 50 88 C66 96 86 80 90 52 C94 24 70 10 50 24Z" fill="#dc2626" />
              <ellipse cx="30" cy="40" rx="8" ry="12" fill="white" opacity="0.25" />
            </svg>
            <div
              className="absolute left-0 top-1/2 h-0.5 bg-white shadow-[0_0_10px_white]"
              style={{ width: `${Math.min(100, (drag / 140) * 100)}%` }}
            />
          </>
        ) : (
          <div className="w-full h-full animate-grape-in">
            <Section core={core} />
          </div>
        )}
      </div>
      {!cut ? (
        <>
          <Hint>Przeciągnij palcem w poprzek jabłka 🔪</Hint>
          <button onClick={doCut} className="text-sm text-indigo-300 underline">
            albo stuknij tutaj
          </button>
        </>
      ) : (
        <div className="text-center animate-fade-in-up flex flex-col items-center gap-3">
          <p className="text-3xl font-black text-amber-100">{VERDICTS[core].headline}</p>
          <GoldButton onClick={() => onDone(VERDICTS[core])}>Odbierz winogrono</GoldButton>
        </div>
      )}
    </div>
  );
};
