import { useEffect, useState, type CSSProperties } from "react";
import { GoldButton, Hint } from "@/components/ui";
import { chime, crack, pop, unlockAudio, vibrate } from "@/lib/audio";
import type { StationProps } from "./types";

type Phase = "write" | "burning" | "jump";

const JUMPS = 3;

const PROPHECIES = [
  "To, co spłonęło, nie wróci. W maju poczujesz, jak bardzo ci ulżyło.",
  "W maju zauważysz, że coś, co cię męczyło, po prostu… zniknęło. Jak popiół na wietrze.",
  "Miejsce po spalonym 2026 zajmie w maju coś dużo lepszego. Zostaw drzwi otwarte.",
  "W maju ktoś zapyta, co się w tobie zmieniło. Odpowiedź: spłonęło.",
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
            text: `${fate.prophecy} Co dokładnie spłonęło, nie wie nikt – nawet ta aplikacja.`,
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
          <p className="text-center text-indigo-100">
            Co zostawiasz w 2026? Zła passa, toksyczny szef, pewien ex, poniedziałki… Przypnij to kukle starego roku.
            Nikt tego nie zobaczy – za chwilę spłonie.
          </p>
          <textarea
            value={burden}
            onChange={(e) => setBurden(e.target.value)}
            maxLength={120}
            rows={3}
            placeholder="W 2026 zostawiam…"
            className="w-full p-4 rounded-sm bg-[#fdf6e3] text-stone-800 font-serif text-lg italic shadow-xl outline-none resize-none placeholder:text-stone-400"
          />
          <GoldButton
            disabled={burden.trim().length < 3}
            onClick={() => {
              unlockAudio();
              crack();
              setPhase("burning");
            }}
          >
            Podpal kukłę 🔥
          </GoldButton>
        </>
      )}

      {phase === "burning" && (
        <div className="relative w-56 h-80">
          <div
            className="absolute inset-0 flex flex-col items-center"
            style={{
              maskImage: `linear-gradient(to top, transparent ${100 - edge}%, black ${100 - edge + 8}%)`,
              WebkitMaskImage: `linear-gradient(to top, transparent ${100 - edge}%, black ${100 - edge + 8}%)`,
            }}
          >
            <span className="text-7xl">🎩</span>
            <span className="-mt-4 text-6xl">😵</span>
            <div className="relative w-28 h-32 bg-linear-to-b from-sky-700 to-sky-900 rounded-t-3xl flex items-center justify-center">
              <div className="w-24 rotate-[-4deg] bg-[#fdf6e3] text-stone-800 text-[11px] font-serif italic p-1.5 shadow line-clamp-4">
                {burden}
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-8 h-16 bg-stone-700" />
              <div className="w-8 h-16 bg-stone-700" />
            </div>
          </div>
          <div
            className="absolute left-0 right-0 h-10 bg-linear-to-t from-transparent via-orange-500 to-yellow-200 blur-md mix-blend-screen"
            style={{ top: `${edge - 6}%` }}
          />
          <div className="absolute left-1/2 -translate-x-1/2 text-5xl" style={{ top: `${edge - 14}%` }}>
            🔥
          </div>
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
            <span className="text-8xl animate-pulse">🔥</span>
            <span
              key={jumps}
              className="absolute text-6xl transition-all duration-300"
              style={{ bottom: jumps % 2 ? "9rem" : "1rem", left: jumps % 2 ? "40%" : jumps ? "70%" : "0%" }}
            >
              🏃
            </span>
          </div>
          <p className="text-center text-indigo-100">
            Kukła spłonęła. Teraz – jak w Ekwadorze – przeskocz nad ogniem, żeby stary rok na pewno został za tobą.
          </p>
          <GoldButton onClick={jump}>
            Hop! ({jumps}/{JUMPS})
          </GoldButton>
          <Hint>Skacz!</Hint>
        </>
      )}
    </div>
  );
};
