import { useEffect, useRef, useState } from "react";
import { Layout } from "@/components/layout";
import { Fireworks } from "@/components/fireworks";
import { GrapeBunch, type GrapeState } from "@/components/grape";
import { Card, GhostButton, GoldButton } from "@/components/ui";
import { STATION_LIST } from "@/data/stations";
import { bell, chime, pop, unlockAudio, vibrate } from "@/lib/audio";
import { useNow } from "@/lib/hooks";
import { navigate } from "@/lib/router";
import { saveFinale, useAppState } from "@/lib/storage";
import { formatCountdown, midnight, MONTHS, MONTHS_IN, NEW_YEAR } from "@/lib/time";

type Phase = "intro" | "waiting" | "playing" | "done";

/** Puerta del Sol strikes once every 3 seconds. */
const CHIME_MS = 3000;

const useWakeLock = (active: boolean) => {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    navigator.wakeLock
      .request("screen")
      .then((l) => (lock = l))
      .catch(() => {});
    return () => void lock?.release();
  }, [active]);
};

const list = (months: number[]) => months.map((m) => MONTHS[m].toLowerCase()).join(", ");

export const Finale = () => {
  const state = useAppState();
  const sweet = STATION_LIST.map((s) => !!state.results[s.id]);
  const [phase, setPhase] = useState<Phase>("intro");
  const [current, setCurrent] = useState(-1);
  const [eaten, setEaten] = useState<boolean[]>(Array(12).fill(false));
  const [practice, setPractice] = useState(true);
  const [run, setRun] = useState<boolean[] | null>(null);
  const timers = useRef<number[]>([]);
  const eatenRef = useRef(eaten);
  const now = useNow(phase === "waiting" ? 200 : 1000);
  const left = midnight().getTime() - now;
  useWakeLock(phase === "waiting" || phase === "playing");

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const start = (isPractice: boolean) => {
    timers.current.forEach(clearTimeout);
    setPractice(isPractice);
    eatenRef.current = Array(12).fill(false);
    setEaten(eatenRef.current);
    setCurrent(-1);
    setPhase("playing");
    for (let i = 0; i < 12; i++) {
      timers.current.push(
        window.setTimeout(() => {
          setCurrent(i);
          bell(196);
          vibrate(80);
        }, i * CHIME_MS)
      );
    }
    timers.current.push(
      window.setTimeout(() => {
        setCurrent(12);
        setRun(eatenRef.current);
        if (!isPractice) saveFinale(eatenRef.current);
        setPhase("done");
        chime();
      }, 12 * CHIME_MS)
    );
  };

  // Midnight mode: tick through the last 10 seconds, then start the chimes.
  useEffect(() => {
    if (phase !== "waiting") return;
    let lastTick: number | null = null;
    const id = window.setInterval(() => {
      const ms = midnight().getTime() - Date.now();
      const secs = Math.ceil(ms / 1000);
      if (ms <= 0) {
        clearInterval(id);
        start(false);
      } else if (secs <= 10 && lastTick !== secs) {
        lastTick = secs;
        pop();
      }
    }, 50);
    return () => clearInterval(id);
  }, [phase]);

  const eat = (i: number) => {
    if (phase !== "playing" || i !== current || eatenRef.current[i]) return;
    eatenRef.current = eatenRef.current.map((v, j) => v || j === i);
    setEaten(eatenRef.current);
    pop();
    vibrate(25);
  };

  const states: GrapeState[] = sweet.map((isSweet, i) => {
    if (phase === "playing" || phase === "done") {
      if (eaten[i]) return "eaten";
      if (i === current) return "active";
      if (i < current) return "missed";
    }
    return isSweet ? "sweet" : "sour";
  });

  const result = run;
  const eatenCount = result?.filter(Boolean).length ?? 0;
  const missed = result ? result.flatMap((e, i) => (e ? [] : [i])) : [];
  const sourEaten = result ? result.flatMap((e, i) => (e && !sweet[i] ? [i] : [])) : [];

  return (
    <Layout title="Las Doce Uvas" subtitle="🇪🇸 Hiszpania · Północ">
      {phase === "done" && !practice && <Fireworks bursts={14} />}

      {phase === "intro" && (
        <div className="flex flex-col items-center gap-6 w-full animate-fade-in-up">
          <Card>
            <p className="text-xs uppercase tracking-widest text-amber-300 mb-2">Prawdziwy zwyczaj · finał</p>
            <p className="leading-relaxed text-indigo-50">
              W Hiszpanii o północy je się 12 winogron – po jednym na każde uderzenie zegara na Puerta del Sol w
              Madrycie. Każde winogrono to jeden szczęśliwy miesiąc. Kto nie zdąży, ma pecha w tym miesiącu. Zwyczaj
              rozsławili podobno w 1909 roku plantatorzy z Alicante, którzy mieli klęskę urodzaju. W praktyce wszyscy
              kończą z pełnymi ustami, płacząc ze śmiechu.
            </p>
          </Card>
          <GrapeBunch states={states} size={50} />
          {state.finale && (
            <p className="text-amber-200 font-bold">
              O północy zjedzone: {state.finale.eaten.filter(Boolean).length}/12 🍇
            </p>
          )}
          <p className="text-sm text-center text-indigo-200">
            <span className="text-purple-300 font-bold">Fioletowe</span> – słodkie, zdobyte na stacjach.{" "}
            <span className="text-lime-300 font-bold">Zielone</span> – kwaśne: tych stacji nie znaleziono. Zegar
            bije co 3 sekundy – przy każdym uderzeniu stuknij świecące winogrono (i zjedz prawdziwe!).
          </p>
          {left > 0 && (
            <GoldButton
              className="w-full"
              onClick={() => {
                unlockAudio();
                setPhase("waiting");
              }}
            >
              🕛 Czekaj na północ
            </GoldButton>
          )}
          <GhostButton
            className="w-full"
            onClick={() => {
              unlockAudio();
              start(left > 0);
            }}
          >
            {left > 0 ? "Trening teraz" : "Zagraj"}
          </GhostButton>
        </div>
      )}

      {phase === "waiting" && (
        <div className="flex flex-col items-center gap-6 w-full text-center">
          <p className="text-sm uppercase tracking-widest text-amber-300">Do pierwszego uderzenia</p>
          <p
            className={`font-black tabular-nums text-amber-50 ${
              left < 10_000 ? "text-9xl text-amber-300 animate-pulse" : "text-5xl"
            }`}
          >
            {left < 10_000 ? Math.ceil(left / 1000) : formatCountdown(left)}
          </p>
          <GrapeBunch states={states} size={50} />
          <p className="text-indigo-200 text-sm">
            Przygotuj 12 prawdziwych winogron i nie wyłączaj ekranu. Dzwony zaczną bić dokładnie o 00:00:00.
          </p>
          <GhostButton onClick={() => setPhase("intro")}>Anuluj</GhostButton>
        </div>
      )}

      {phase === "playing" && (
        <div className="flex flex-col items-center gap-6 w-full text-center">
          <p className="text-7xl font-black text-amber-200 tabular-nums">
            {current >= 0 ? `${current + 1}` : "🔔"}
            <span className="text-2xl text-indigo-300">/12</span>
          </p>
          <p className="h-6 text-amber-100">{current >= 0 && current < 12 ? MONTHS[current] : "Uwaga…"}</p>
          <GrapeBunch states={states} size={64} onGrape={eat} />
          <button
            onClick={() => eat(current)}
            disabled={current < 0 || current > 11 || eaten[current]}
            className="w-full py-6 rounded-3xl text-3xl font-black bg-linear-to-b from-purple-400 to-purple-800 shadow-[0_0_40px_rgba(168,85,247,0.5)] active:scale-95 transition-transform disabled:opacity-40"
          >
            🍇 ZJEDZ!
          </button>
        </div>
      )}

      {phase === "done" && result && (
        <div className="flex flex-col items-center gap-6 w-full animate-fade-in-up">
          {!practice && (
            <p className="text-4xl font-black text-center text-transparent bg-clip-text bg-linear-to-b from-amber-100 to-amber-500">
              ¡Feliz Año {NEW_YEAR}!
            </p>
          )}
          <GrapeBunch states={states} size={50} />
          <Card className="text-center">
            <p className="text-6xl font-black text-amber-100">{eatenCount}/12</p>
            <p className="mt-2 text-lg font-bold">
              {eatenCount === 12
                ? "Perfekcyjnie! Cały rok szczęścia, Madryt jest dumny. 🇪🇸"
                : eatenCount >= 9
                  ? "Prawie jak rodowity Hiszpan!"
                  : eatenCount >= 5
                    ? "Połowa roku zabezpieczona. Reszta – improwizacja."
                    : "Hiszpanie płaczą. Ale ze śmiechu."}
            </p>
            {missed.length > 0 && (
              <p className="mt-3 text-sm text-red-200">
                ❌ {missed.length === 1 ? "Pechowy miesiąc" : "Pechowe miesiące"}: uważaj {missed.map((m) => MONTHS_IN[m]).join(", ")}.
              </p>
            )}
            {sourEaten.length > 0 && (
              <p className="mt-2 text-sm text-lime-200">
                🍏 Kwaśne winogrona: {list(sourEaten)} – los nie zdążył ich zapisać, więc czeka cię totalna
                niespodzianka.
              </p>
            )}
          </Card>
          {practice && <p className="text-sm text-indigo-200">To był trening – o północy liczy się naprawdę!</p>}
          <div className="flex flex-col gap-3 w-full">
            <GoldButton onClick={() => navigate({ v: "kalendarz" })}>📅 Mój kalendarz {NEW_YEAR}</GoldButton>
            <GhostButton onClick={() => setPhase("intro")}>Jeszcze raz</GhostButton>
          </div>
        </div>
      )}
    </Layout>
  );
};
