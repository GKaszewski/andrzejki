import { useRef, useState } from "react";
import { ActionButton, Hint, PrimaryButton, SecondaryButton } from "@/components/ui";
import { bell, chime, pop, unlockAudio, vibrate } from "@/lib/audio";
import { requestMotion } from "@/lib/motion";
import type { StationProps } from "./types";

type Phase = "ready" | "countdown" | "jump" | "taps" | "result";

const tier = (cm: number) =>
  cm < 10
    ? "Niski skok, ale się liczy. W sierpniu urośniesz, chociaż raczej duchowo."
    : cm < 30
      ? "Porządny skok! W sierpniu awansujesz, w pracy albo przynajmniej w kuchni."
      : "Świetny skok! Sierpień będzie twoim najlepszym miesiącem w roku.";

const COINS = [
  { x: 52, y: 16, size: 64 },
  { x: 8, y: 40, size: 44 },
  { x: 108, y: 46, size: 40 },
  { x: 28, y: 2, size: 30 },
  { x: 112, y: 4, size: 28 },
];

export const Filipiny = ({ onDone }: StationProps) => {
  const [phase, setPhase] = useState<Phase>("ready");
  const [count, setCount] = useState(3);
  const [cm, setCm] = useState(0);
  const [taps, setTaps] = useState(0);
  const samples = useRef<{ t: number; m: number }[]>([]);
  const tapCount = useRef(0);

  const show = (h: number) => {
    setCm(h);
    setPhase("result");
    chime();
  };

  const startJump = async () => {
    unlockAudio();
    const ok = await requestMotion();
    if (!ok) return startTaps();
    samples.current = [];
    const handler = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (a?.x == null || a.y == null || a.z == null) return;
      samples.current.push({ t: performance.now(), m: Math.hypot(a.x, a.y, a.z) });
    };
    window.addEventListener("devicemotion", handler);
    setPhase("countdown");
    [3, 2, 1].forEach((n, i) =>
      setTimeout(() => {
        setCount(n);
        pop();
      }, i * 800)
    );
    setTimeout(() => {
      if (samples.current.length < 5) {
        // no sensor (laptop, blocked) – fall back to tapping
        window.removeEventListener("devicemotion", handler);
        startTaps();
        return;
      }
      samples.current = [];
      setPhase("jump");
      bell(330);
      vibrate(200);
      setTimeout(() => {
        window.removeEventListener("devicemotion", handler);
        finishJump();
      }, 2500);
    }, 2400);
  };

  const finishJump = () => {
    // longest stretch of near free-fall = time in the air
    let best = 0;
    let start: number | null = null;
    for (const s of samples.current) {
      if (s.m < 4) {
        start ??= s.t;
        best = Math.max(best, s.t - start);
      } else start = null;
    }
    const air = best / 1000;
    const peak = Math.max(...samples.current.map((s) => s.m), 9.8);
    const height = air > 0.05 ? (9.81 * air * air) / 8 : (peak - 9.8) / 100;
    show(Math.min(95, Math.round(height * 100)));
  };

  const startTaps = () => {
    tapCount.current = 0;
    setTaps(0);
    setPhase("taps");
  };

  const tap = () => {
    pop();
    // the 4-second window starts with the first tap
    if (tapCount.current === 0)
      setTimeout(() => show(Math.min(95, Math.round(tapCount.current * 2.2))), 4000);
    tapCount.current += 1;
    setTaps(tapCount.current);
  };

  const growth = (cm / 10).toFixed(1).replace(".", ",");

  return (
    <div className="flex flex-col items-center gap-6 w-full text-center">
      {phase === "ready" && (
        <>
          <div className="text-8xl animate-float">🦘</div>
          <p className="text-sky-50">
            Trzymaj telefon <b>mocno</b> w dłoni. Po odliczaniu skacz najwyżej, jak umiesz! Telefon zmierzy, ile czasu
            spędzisz w powietrzu.
          </p>
          <ActionButton onClick={startJump}>Jestem gotów/gotowa!</ActionButton>
          <SecondaryButton onClick={startTaps} className="text-sm">
            Nie mogę skakać, wolę stukać
          </SecondaryButton>
        </>
      )}
      {phase === "countdown" && <div className="text-9xl font-bold aero-title animate-pulse">{count}</div>}
      {phase === "jump" && <div className="text-7xl font-bold aero-title animate-bounce">SKACZ!</div>}
      {phase === "taps" && (
        <>
          <p className="text-sky-50">Stukaj jak najszybciej przez 4 sekundy. Każde stuknięcie to podskok!</p>
          <button
            onClick={tap}
            disabled={phase !== "taps"}
            className="aero-btn aero-btn-aqua w-48 h-48 !p-0 text-5xl active:scale-90"
          >
            {taps}
          </button>
          <Hint>{taps === 0 ? "Start przy pierwszym stuknięciu" : "Szybciej!"}</Hint>
        </>
      )}
      {phase === "result" && (
        <div className="flex flex-col items-center gap-3 animate-fade-in-up">
          {/* round things bring money: a little shower of coins */}
          <div className="relative w-40 h-28">
            {COINS.map((c, i) => (
              <img
                key={i}
                src="/art/filipiny-coin.webp"
                alt=""
                width={c.size}
                height={c.size}
                className="absolute animate-fade-in-up"
                style={{ left: c.x, top: c.y, width: c.size, height: c.size, animationDelay: `${i * 90}ms` }}
              />
            ))}
          </div>
          <p className="aero-label">Wysokość skoku</p>
          <p className="text-6xl font-bold aero-title">{cm} cm</p>
          <p className="text-sky-50">
            Prognoza wzrostu na 2027: <b className="text-sky-100">+{growth} cm</b>
          </p>
          <PrimaryButton
            onClick={() => onDone({ emoji: "🦘", headline: `+${growth} cm w 2027`, text: tier(cm) })}
          >
            Odbierz winogrono
          </PrimaryButton>
        </div>
      )}
    </div>
  );
};
