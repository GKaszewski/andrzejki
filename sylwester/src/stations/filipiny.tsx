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
          <p className="text-indigo-100">
            Trzymaj telefon <b>mocno</b> w dłoni. Po odliczaniu skacz najwyżej, jak umiesz! Telefon zmierzy, ile czasu
            spędzisz w powietrzu.
          </p>
          <ActionButton onClick={startJump}>Jestem gotów/gotowa!</ActionButton>
          <SecondaryButton onClick={startTaps} className="text-sm">
            Nie mogę skakać, wolę stukać
          </SecondaryButton>
        </>
      )}
      {phase === "countdown" && <div className="text-9xl font-black text-amber-200 animate-pulse">{count}</div>}
      {phase === "jump" && <div className="text-7xl font-black text-amber-300 animate-bounce">SKACZ!</div>}
      {phase === "taps" && (
        <>
          <p className="text-indigo-100">Stukaj jak najszybciej przez 4 sekundy. Każde stuknięcie to podskok!</p>
          <button
            onClick={tap}
            disabled={phase !== "taps"}
            className="w-48 h-48 rounded-full bg-linear-to-b from-amber-300 to-amber-600 text-indigo-950 text-5xl font-black active:scale-90 transition-transform shadow-[0_0_40px_rgba(251,191,36,0.4)]"
          >
            {taps}
          </button>
          <Hint>{taps === 0 ? "Start przy pierwszym stuknięciu" : "Szybciej!"}</Hint>
        </>
      )}
      {phase === "result" && (
        <div className="flex flex-col items-center gap-3 animate-fade-in-up">
          <p className="text-sm uppercase tracking-widest text-amber-300">Wysokość skoku</p>
          <p className="text-6xl font-black text-amber-100">{cm} cm</p>
          <p className="text-indigo-100">
            Prognoza wzrostu na 2027: <b className="text-amber-200">+{growth} cm</b>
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
