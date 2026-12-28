import { useEffect, useState, type CSSProperties } from "react";
import { GoldButton, Hint } from "@/components/ui";
import { chime, pop, unlockAudio, vibrate } from "@/lib/audio";
import { MONTHS_IN } from "@/lib/time";
import type { StationProps } from "./types";

type Phase = "write" | "burning" | "ashes" | "drinking";

export const Rosja = ({ rng, onDone }: StationProps) => {
  const [fate] = useState(() => ({
    month: rng.int(0, 11),
    ashes: Array.from({ length: 14 }, () => ({ x: rng.int(-30, 30), delay: rng.int(0, 600) })),
  }));
  // Deliberately never stored anywhere – the wish burns with the paper.
  const [wish, setWish] = useState("");
  const [phase, setPhase] = useState<Phase>("write");
  const [burn, setBurn] = useState(0);
  const [level, setLevel] = useState(1);

  useEffect(() => {
    if (phase !== "burning") return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 2800);
      setBurn(t);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => setPhase("ashes"), 200);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const drink = () => {
    setPhase("drinking");
    vibrate([30, 60, 30, 60, 30]);
    let l = 1;
    const id = setInterval(() => {
      l -= 0.05;
      setLevel(Math.max(0, l));
      if (l <= 0) {
        clearInterval(id);
        setWish("");
        const m = fate.month;
        onDone({
          emoji: "🥂",
          headline: "Życzenie wypite",
          text: `Twoje życzenie zacznie się spełniać ${MONTHS_IN[m]}.${
            m === 4 ? " Czyli dokładnie w maju – w miesiącu tej stacji. Przypadek? Nie sądzę." : " W maju dostaniesz pierwszy znak."
          } Jego treści nie zna nikt – nawet ta aplikacja.`,
        });
      }
    }, 60);
  };

  const edge = 100 - burn * 110;

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      {phase === "write" && (
        <>
          <p className="text-center text-indigo-100">
            Zapisz swoje życzenie na 2027. Nikt go nie zobaczy – za chwilę spłonie.
          </p>
          <textarea
            value={wish}
            onChange={(e) => setWish(e.target.value)}
            maxLength={140}
            rows={4}
            placeholder="Chciał(a)bym, żeby…"
            className="w-full p-4 rounded-sm bg-[#fdf6e3] text-stone-800 font-serif text-lg italic shadow-xl outline-none resize-none placeholder:text-stone-400"
          />
          <GoldButton
            disabled={wish.trim().length < 3}
            onClick={() => {
              unlockAudio();
              setPhase("burning");
            }}
          >
            Podpal 🔥
          </GoldButton>
        </>
      )}

      {phase === "burning" && (
        <div className="relative w-full h-40">
          <div
            className="absolute inset-0 p-4 rounded-sm bg-[#fdf6e3] text-stone-800 font-serif text-lg italic shadow-xl overflow-hidden"
            style={{
              maskImage: `linear-gradient(to top, transparent ${100 - edge}%, black ${100 - edge + 6}%)`,
              WebkitMaskImage: `linear-gradient(to top, transparent ${100 - edge}%, black ${100 - edge + 6}%)`,
            }}
          >
            {wish}
          </div>
          <div
            className="absolute left-0 right-0 h-6 bg-linear-to-t from-transparent via-orange-500 to-yellow-200 blur-md mix-blend-screen"
            style={{ top: `${edge - 4}%` }}
          />
          <div className="absolute left-1/2 -translate-x-1/2 text-4xl" style={{ top: `${edge - 18}%` }}>
            🔥
          </div>
        </div>
      )}

      {(phase === "ashes" || phase === "drinking") && (
        <>
          <div className="relative w-40 h-72">
            {phase === "ashes" &&
              fate.ashes.map((a, i) => (
                <span
                  key={i}
                  className="absolute left-1/2 top-0 w-1.5 h-1.5 rounded-full bg-stone-400 scatter"
                  style={
                    {
                      "--dx": `${a.x}px`,
                      "--dy": "120px",
                      "--delay": `${a.delay}ms`,
                      "--dur": "1.4s",
                    } as CSSProperties
                  }
                />
              ))}
            <svg viewBox="0 0 80 160" className="absolute bottom-0 w-full h-60">
              <defs>
                <clipPath id="bowl">
                  <path d="M18 4 L62 4 L56 70 Q40 84 24 70 Z" />
                </clipPath>
              </defs>
              <rect
                x="0"
                y={4 + (1 - level) * 80}
                width="80"
                height="80"
                fill="#fde68a"
                opacity="0.85"
                clipPath="url(#bowl)"
                style={{ transition: "y 0.06s linear" }}
              />
              <path d="M18 4 L62 4 L56 70 Q40 84 24 70 Z" fill="none" stroke="#e0e7ff" strokeWidth="2" opacity="0.8" />
              <path d="M40 80 L40 145 M24 150 Q40 142 56 150" stroke="#e0e7ff" strokeWidth="3" fill="none" opacity="0.8" />
            </svg>
            {level > 0.1 &&
              [12, 26, 40, 54].map((left, i) => (
                <span
                  key={left}
                  className="absolute w-1.5 h-1.5 rounded-full bg-white/70 animate-rise"
                  style={{ left: `${left + 18}%`, bottom: "45%", animationDelay: `${i * 0.6}s` }}
                />
              ))}
          </div>
          {phase === "ashes" && (
            <>
              <Hint>Popiół w szampanie. Teraz szybko – zanim wybije 00:01!</Hint>
              <GoldButton
                onClick={() => {
                  chime();
                  pop();
                  drink();
                }}
              >
                Wypij do dna 🥂
              </GoldButton>
            </>
          )}
        </>
      )}
    </div>
  );
};
