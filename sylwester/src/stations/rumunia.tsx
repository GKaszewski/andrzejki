import { useEffect, useRef, useState } from "react";
import { ActionButton, Hint } from "@/components/ui";
import { crack, pop, unlockAudio, vibrate } from "@/lib/audio";
import { useTypewriter } from "@/lib/hooks";
import type { StationProps } from "./types";

const ANIMALS: [string, string, string][] = [
  ["🐈", "Kot", "Wiem, co zrobisz w październiku. Nie powiem. Daj tuńczyka, to może pomyślę."],
  ["🐕", "Pies", "W 2027 ktoś pokocha cię bezwarunkowo. To ja. Zawsze ja. Idziemy na spacer?"],
  ["🐄", "Krowa", "Muuuuszę ci powiedzieć: w październiku dostaniesz bardzo dobrą wiadomość."],
  ["🐐", "Koza", "Zjem twoje plany na październik. Spokojnie, zrobisz lepsze."],
  ["🐓", "Kogut", "Budzę cię co rano od lat. W październiku wreszcie będzie warto wstać wcześnie."],
  ["🐖", "Świnka", "W październiku wywęszę dla ciebie szczęście. Albo trufle."],
  ["🐹", "Chomik", "Całe życie kręcę się w kołowrotku. W październiku ty z niego wysiądziesz."],
  ["🐟", "Rybka", "…blub. (Tłumaczenie z rybiego: w październiku zmień coś, co cię uwiera.)"],
  ["🐦", "Gołąb z balkonu", "Widzę wszystko z góry. Ktoś bardzo blisko ma do ciebie słabość. W październiku to wyjdzie."],
  ["🦔", "Jeż", "Wiem, jak to jest być kolczastym. W październiku ktoś podejdzie bliżej i się nie pokłuje."],
];

const HOLD_MS = 2200;

export const Rumunia = ({ rng, onDone }: StationProps) => {
  const [fate] = useState(() => rng.pick(ANIMALS));
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"listen" | "speak" | "warn" | "knock">("listen");
  const [knocks, setKnocks] = useState(0);
  const holding = useRef<number | null>(null);
  const said = useTypewriter(fate[2], phase !== "listen", 40);

  useEffect(() => () => cancelAnimationFrame(holding.current ?? 0), []);

  const startHold = () => {
    unlockAudio();
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / HOLD_MS);
      setProgress(p);
      if (p < 1) holding.current = requestAnimationFrame(tick);
      else {
        holding.current = null;
        pop();
        vibrate(60);
        setPhase("speak");
        setTimeout(() => setPhase("warn"), fate[2].length * 40 + 1200);
      }
    };
    holding.current = requestAnimationFrame(tick);
  };

  const stopHold = () => {
    if (holding.current != null) {
      cancelAnimationFrame(holding.current);
      holding.current = null;
      setProgress(0);
    }
  };

  const knock = () => {
    crack();
    vibrate(40);
    const n = knocks + 1;
    setKnocks(n);
    if (n >= 3) {
      setTimeout(() => onDone({ emoji: fate[0], headline: `${fate[1]} mówi…`, text: `„${fate[2]}”` }), 500);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {phase === "listen" ? (
        <>
          <p className="text-center text-sky-50">
            Jest noc sylwestrowa. Zwierzęta właśnie zaczynają mówić. Przyłóż ucho i nasłuchuj…
          </p>
          <button
            onPointerDown={startHold}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onContextMenu={(e) => e.preventDefault()}
            className="relative w-52 h-52 rounded-full flex items-center justify-center text-7xl select-none"
            style={{
              background: `conic-gradient(#38bdf8 ${progress * 360}deg, rgba(255,255,255,0.08) 0deg)`,
            }}
          >
            <span className="absolute inset-3 rounded-full bg-indigo-950 flex items-center justify-center">
              <img
                src="/art/rumunia-horn.webp"
                alt="Tuba do nasłuchiwania"
                width={144}
                height={144}
                draggable={false}
                className="w-36 h-36 pointer-events-none"
              />
            </span>
          </button>
          <Hint>Przytrzymaj palec na uchu</Hint>
        </>
      ) : (
        <>
          <div className="w-36 h-36 aero-glass !rounded-full flex items-center justify-center text-7xl animate-float">
            {fate[0]}
          </div>
          <div className="relative w-full rounded-2xl bg-white text-stone-800 p-5 text-lg font-medium shadow-2xl min-h-28">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rotate-45 bg-white" />
            <p className="relative">
              {said}
              <span className="animate-pulse">▍</span>
            </p>
          </div>
        </>
      )}

      {(phase === "warn" || phase === "knock") && (
        <div className="flex flex-col items-center gap-4 animate-fade-in-up text-center">
          <p className="text-red-300 font-bold">⚠️ Uwaga! Kto usłyszy mówiące zwierzęta, ściąga na siebie pecha.</p>
          <p className="text-sky-50">
            Odczynienie: zapukaj 3 razy w niemalowane drewno. Albo przynajmniej w ten ekran.
          </p>
          <ActionButton onClick={knock}>Puk! ({knocks}/3) 🪵</ActionButton>
        </div>
      )}
    </div>
  );
};
