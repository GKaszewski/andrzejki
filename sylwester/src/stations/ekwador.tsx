import { useEffect, useState, type CSSProperties } from "react";
import { ActionButton, Hint } from "@/components/ui";
import { chime, crack, pop, unlockAudio, vibrate } from "@/lib/audio";
import type { StationProps } from "./types";

type Phase = "write" | "burning" | "jump";

const JUMPS = 3;

const PROPHECIES = [
  "To, co spłonęło, nie wróci. W maju poczujesz, jak bardzo ci ulżyło.",
  "W maju zauważysz, że coś, co cię męczyło, po prostu zniknęło.",
  "W maju w miejsce tego, co spłonęło, pojawi się coś lepszego.",
  "W maju ktoś zapyta, skąd u ciebie tyle spokoju.",
];

export const Ekwador = ({ rng, onDone }: StationProps) => {
  const [fate] = useState(() => ({
    prophecy: rng.pick(PROPHECIES),
    sparks: Array.from({ length: 16 }, () => ({ x: rng.int(-70, 70), y: rng.int(-160, -60), delay: rng.int(0, 900) })),
  }));
  // Deliberately never stored anywhere – it burns with the dummy.
  const [burden, setBurden] = useState("");
  const [phase, setPhase] = useState<Phase>("write");
  const [burn, setBurn] = useState(0);
  const [jumps, setJumps] = useState(0);

  useEffect(() => {
    if (phase !== "burning") return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 3200);
      setBurn(t);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => setPhase("jump"), 300);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const jump = () => {
    pop();
    vibrate(40);
    const n = jumps + 1;
    setJumps(n);
    if (n >= JUMPS) {
      chime();
      setBurden("");
      setTimeout(
        () =>
          onDone({
            emoji: "🔥",
            headline: "Stary rok spalony",
            text: `${fate.prophecy} Co spłonęło, wiesz tylko ty. Aplikacja tego nie zapisała.`,
          }),
        700
      );
    }
  };

  // The dummy "burns" from the feet up.
  const edge = 100 - burn * 105;

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      {phase === "write" && (
        <>
          <p className="text-center text-sky-50">
            Co zostawiasz w 2026? Wpisz to i przypnij do kukły starego roku.
            Nikt tego nie zobaczy, bo za chwilę spłonie.
          </p>
          <textarea
            value={burden}
            onChange={(e) => setBurden(e.target.value)}
            maxLength={120}
            rows={3}
            placeholder="W 2026 zostawiam…"
            className="w-full p-4 rounded-sm bg-[#fdf6e3] text-stone-800 font-serif text-lg italic shadow-xl outline-none resize-none placeholder:text-stone-400"
          />
          <ActionButton
            disabled={burden.trim().length < 3}
            onClick={() => {
              unlockAudio();
              crack();
              setPhase("burning");
            }}
          >
            Podpal kukłę
          </ActionButton>
        </>
      )}

      {phase === "burning" && (
        <div className="relative w-56 h-80">
          <div
            className="absolute inset-0"
            style={{
              maskImage: `linear-gradient(to top, transparent ${100 - edge}%, black ${100 - edge + 8}%)`,
              WebkitMaskImage: `linear-gradient(to top, transparent ${100 - edge}%, black ${100 - edge + 8}%)`,
            }}
          >
            <img
              src="/art/ekwador-dummy.webp"
              alt="Kukła starego roku"
              width={224}
              height={320}
              draggable={false}
              className="absolute inset-0 w-full h-full select-none"
            />
            {/* the note pinned to the dummy's chest */}
            <div className="absolute left-1/2 top-[34%] -translate-x-1/2 w-24 rotate-[-4deg] bg-[#fdf6e3] text-stone-800 text-[11px] font-serif italic p-1.5 shadow-lg line-clamp-4">
              {burden}
            </div>
          </div>
          <div
            className="absolute left-0 right-0 h-10 bg-linear-to-t from-transparent via-orange-500 to-yellow-200 blur-md mix-blend-screen"
            style={{ top: `${edge - 6}%` }}
          />
          <img
            src="/art/ekwador-flame.webp"
            alt=""
            width={64}
            height={80}
            className="absolute left-1/2 -translate-x-1/2 w-16 animate-pulse select-none"
            style={{ top: `${edge - 18}%` }}
          />
          {fate.sparks.map((s, i) => (
            <span
              key={i}
              className="absolute left-1/2 bottom-0 w-1.5 h-1.5 rounded-full bg-amber-300 scatter"
              style={{ "--dx": `${s.x}px`, "--dy": `${s.y}px`, "--delay": `${s.delay}ms`, "--dur": "1.6s" } as CSSProperties}
            />
          ))}
        </div>
      )}

      {phase === "jump" && (
        <>
          <div className="relative w-56 h-56 flex items-end justify-center">
            <img
              src="/art/ekwador-flame.webp"
              alt="Ogień"
              width={112}
              height={140}
              className="w-28 animate-pulse select-none"
            />
            <span
              key={jumps}
              className="absolute text-6xl transition-all duration-300"
              style={{ bottom: jumps % 2 ? "9rem" : "1rem", left: jumps % 2 ? "40%" : jumps ? "70%" : "0%" }}
            >
              🏃
            </span>
          </div>
          <p className="text-center text-sky-50">
            Kukła spłonęła. W Ekwadorze przeskakuje się teraz nad ogniem, żeby zostawić stary rok za sobą. Skacz!
          </p>
          <ActionButton onClick={jump}>
            Hop! ({jumps}/{JUMPS})
          </ActionButton>
          <Hint>Skacz!</Hint>
        </>
      )}
    </div>
  );
};
