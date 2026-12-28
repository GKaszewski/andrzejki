import { useState } from "react";
import { PrimaryButton, Hint } from "@/components/ui";
import { bell, crack, unlockAudio, vibrate } from "@/lib/audio";
import type { StationProps } from "./types";

const VERDICTS = [
  { emoji: "😴", headline: "Lewiatan śpi", text: "Wszystkie pieczęcie trzymają. Wrzesień minie spokojnie." },
  { emoji: "🐉", headline: "Lewiatan przewraca się na drugi bok", text: "Jedna pieczęć pękła. We wrześniu mały chaos, ale nic, czego nie naprawi pizza." },
  { emoji: "👁️", headline: "Lewiatan otwiera jedno oko", text: "Dwie pieczęcie pękły. We wrześniu ktoś obok ciebie wypuści swojego smoka. Trzymaj się z dala od grupowego czatu." },
  { emoji: "🔥", headline: "LEWIATAN WOLNY!", text: "Wszystkie trzy pieczęcie pękły! Bez paniki, świat się nie skończy. Po prostu we wrześniu przestaniesz się hamować." },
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
      <p className="text-center text-sky-50">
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
        {cracked === 0 && <span className="absolute top-8 right-16 text-sky-200/70 animate-pulse">z z z</span>}
        {allChecked && fate.broken === 3 && <div className="absolute inset-0 bg-red-600/30 animate-pulse" />}
      </div>
      <div className="flex gap-3 pb-4">
        {ROMAN.map((r, i) => (
          <button
            key={r}
            onClick={() => check(i)}
            aria-label={`Pieczęć ${r}`}
            className={`relative w-24 h-24 flex flex-col items-center justify-center font-serif font-bold text-amber-100 transition-all ${
              !opened[i] ? "animate-pulse" : fate.isBroken[i] ? "animate-shake" : ""
            }`}
          >
            <img
              src={opened[i] && fate.isBroken[i] ? "/art/polska-seal-cracked.webp" : "/art/polska-seal.webp"}
              alt=""
              width={96}
              height={96}
              draggable={false}
              className={`absolute inset-0 w-full h-full select-none pointer-events-none ${
                opened[i] && !fate.isBroken[i] ? "drop-shadow-[0_0_12px_rgba(255,210,120,0.7)]" : ""
              }`}
            />
            {!opened[i] && <span className="relative text-xl [text-shadow:0_1px_2px_#000]">{r}</span>}
            {opened[i] && (
              <span className="absolute -bottom-5 text-xs font-sans font-semibold text-sky-100">
                {fate.isBroken[i] ? "pękła" : "trzyma"}
              </span>
            )}
          </button>
        ))}
      </div>
      {!allChecked ? (
        <Hint>Stuknij każdą pieczęć ({checked}/3)</Hint>
      ) : (
        <div className="text-center animate-fade-in-up flex flex-col items-center gap-3">
          <p className="text-2xl font-bold aero-title">{verdict.headline}</p>
          <PrimaryButton onClick={() => onDone(verdict)}>Odbierz winogrono</PrimaryButton>
        </div>
      )}
    </div>
  );
};
