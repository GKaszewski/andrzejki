import { useState } from "react";
import { GoldButton, Hint } from "@/components/ui";
import { bell, crack, unlockAudio, vibrate } from "@/lib/audio";
import type { StationProps } from "./types";

const VERDICTS = [
  { emoji: "😴", headline: "Lewiatan śpi", text: "Wszystkie pieczęcie trzymają. We wrześniu świat – i ty – w jednym, spokojnym kawałku." },
  { emoji: "🐉", headline: "Lewiatan przewraca się na drugi bok", text: "Jedna pieczęć pękła. We wrześniu mały chaos – nic, czego nie naprawi pizza." },
  { emoji: "👁️", headline: "Lewiatan otwiera jedno oko", text: "Dwie pieczęcie pękły. We wrześniu ktoś obok ciebie wypuści swojego smoka. Trzymaj się z dala od grupowego czatu." },
  { emoji: "🔥", headline: "LEWIATAN WOLNY!", text: "Wszystkie trzy pieczęcie pękły! Spokojnie – to twój wewnętrzny smok. We wrześniu przestaniesz się hamować. Świat się nie skończy, ale może się zdziwić." },
];

const ROMAN = ["I", "II", "III"];

export const Polska = ({ rng, onDone }: StationProps) => {
  const [fate] = useState(() => {
    const broken = rng.weighted([[0, 38], [1, 34], [2, 21], [3, 7]] as const);
    const order = [0, 1, 2].sort(() => rng.next() - 0.5);
    const isBroken = [false, false, false];
    order.slice(0, broken).forEach((i) => (isBroken[i] = true));
    return { broken, isBroken };
  });
  const [opened, setOpened] = useState([false, false, false]);
  const checked = opened.filter(Boolean).length;
  const cracked = opened.filter((o, i) => o && fate.isBroken[i]).length;
  const allChecked = checked === 3;

  const check = (i: number) => {
    if (opened[i]) return;
    unlockAudio();
    if (fate.isBroken[i]) {
      crack();
      vibrate([100, 50, 100]);
    } else {
      bell(440);
      vibrate(30);
    }
    setOpened((o) => o.map((v, j) => v || j === i));
  };

  const verdict = VERDICTS[fate.broken];

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <p className="text-center text-indigo-100">
        Od 314 roku Lewiatan leży skuty trzema pieczęciami papieża Sylwestra. Sprawdź, czy wytrzymają rok 2027.
      </p>
      <div className="relative w-full h-56 rounded-2xl bg-[radial-gradient(circle_at_50%_70%,#3b0764,#020617)] border border-purple-500/30 overflow-hidden flex items-center justify-center">
        <span
          className="text-8xl transition-all duration-700"
          style={{
            transform: `scale(${1 + cracked * 0.25}) rotate(${cracked * -8}deg)`,
            filter: `drop-shadow(0 0 ${cracked * 15}px #ef4444) brightness(${0.4 + cracked * 0.25})`,
          }}
        >
          🐉
        </span>
        {cracked === 0 && <span className="absolute top-8 right-16 text-indigo-200/70 animate-pulse">z z z</span>}
        {allChecked && fate.broken === 3 && <div className="absolute inset-0 bg-red-600/30 animate-pulse" />}
      </div>
      <div className="flex gap-4">
        {ROMAN.map((r, i) => (
          <button
            key={r}
            onClick={() => check(i)}
            className={`w-20 h-20 rounded-full border-4 flex flex-col items-center justify-center font-serif font-bold transition-all ${
              !opened[i]
                ? "border-amber-400 bg-amber-900/60 text-amber-200 animate-pulse"
                : fate.isBroken[i]
                  ? "border-red-500 bg-red-950 text-red-400 animate-shake"
                  : "border-amber-300 bg-amber-500 text-indigo-950 shadow-[0_0_20px_rgba(251,191,36,0.6)]"
            }`}
          >
            <span className="text-xl">{opened[i] ? (fate.isBroken[i] ? "💥" : "🔒") : r}</span>
            {opened[i] && <span className="text-[10px]">{fate.isBroken[i] ? "pękła" : "trzyma"}</span>}
          </button>
        ))}
      </div>
      {!allChecked ? (
        <Hint>Stuknij każdą pieczęć ({checked}/3)</Hint>
      ) : (
        <div className="text-center animate-fade-in-up flex flex-col items-center gap-3">
          <p className="text-2xl font-black text-amber-100">{verdict.headline}</p>
          <GoldButton onClick={() => onDone(verdict)}>Odbierz winogrono</GoldButton>
        </div>
      )}
    </div>
  );
};
