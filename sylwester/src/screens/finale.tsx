import { useEffect, useRef, useState } from "react";
import { Layout } from "@/components/layout";
import { Fireworks } from "@/components/fireworks";
import { GrapeBunch, type GrapeState } from "@/components/grape";
import { Card, SecondaryButton, PrimaryButton } from "@/components/ui";
import { STATION_LIST } from "@/data/stations";
import { bell, chime, pop, unlockAudio, vibrate } from "@/lib/audio";
import { useNow } from "@/lib/hooks";
import { navigate } from "@/lib/router";
import { saveFinale, useAppState } from "@/lib/storage";
import {
  formatCountdown,
  midnight,
  MONTHS,
  MONTHS_IN,
  NEW_YEAR,
} from "@/lib/time";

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

const list = (months: number[]) =>
  months.map((m) => MONTHS[m].toLowerCase()).join(", ");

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
        }, i * CHIME_MS),
      );
    }
    timers.current.push(
      window.setTimeout(() => {
        setCurrent(12);
        setRun(eatenRef.current);
        if (!isPractice) saveFinale(eatenRef.current);
        setPhase("done");
        chime();
      }, 12 * CHIME_MS),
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
  const sourEaten = result
    ? result.flatMap((e, i) => (e && !sweet[i] ? [i] : []))
    : [];

  return (
    <Layout title="Las Doce Uvas" subtitle="🇪🇸 Hiszpania · Północ">
      {phase === "done" && !practice && <Fireworks bursts={14} />}

      {phase === "intro" && (
        <div className="flex flex-col items-center gap-6 w-full">
          <Clock now={now} size={160} />
          <Card>
            <p className="aero-label mb-2">Prawdziwy zwyczaj · finał</p>
            <p className="leading-relaxed text-indigo-50">
              W Hiszpanii o północy je się 12 winogron, po jednym na każde
              uderzenie zegara na Puerta del Sol w Madrycie. Każde winogrono to
              jeden szczęśliwy miesiąc. Kto nie zdąży, ma pecha w tym miesiącu.
              Zwyczaj rozsławili podobno w 1909 roku plantatorzy z Alicante,
              którzy mieli klęskę urodzaju. W praktyce mało kto nadąża.
            </p>
          </Card>
          <GrapeBunch states={states} size={50} />
          {state.finale && (
            <p className="text-sky-100 font-bold">
              O północy zjedzone: {state.finale.eaten.filter(Boolean).length}/12
            </p>
          )}
          <p className="text-sm text-center text-indigo-200">
            <span className="text-purple-300 font-bold">Fioletowe</span>:
            słodkie, zdobyte na stacjach.{" "}
            <span className="text-lime-300 font-bold">Zielone</span>: kwaśne, bo
            tych stacji nie znaleziono. Zegar bije co 3 sekundy. Przy każdym
            uderzeniu stuknij świecące winogrono (a jeśli masz prawdziwe, zjedz
            je!).
          </p>
          {left > 0 && (
            <PrimaryButton
              className="w-full"
              onClick={() => {
                unlockAudio();
                setPhase("waiting");
              }}
            >
              Czekaj na północ
            </PrimaryButton>
          )}
          <SecondaryButton
            className="w-full"
            onClick={() => {
              unlockAudio();
              start(left > 0);
            }}
          >
            {left > 0 ? "Trening teraz" : "Zagraj"}
          </SecondaryButton>
        </div>
      )}

      {phase === "waiting" && (
        <div className="flex flex-col items-center gap-6 w-full text-center">
          <Clock now={now} size={200} />
          <p className="aero-label">Do pierwszego uderzenia</p>
          <p
            className={`font-bold tabular-nums aero-title ${left < 10_000 ? "text-9xl animate-pulse" : "text-5xl"}`}
          >
            {left < 10_000 ? Math.ceil(left / 1000) : formatCountdown(left)}
          </p>
          <GrapeBunch states={states} size={50} />
          <p className="text-indigo-200 text-sm">
            Nie wyłączaj ekranu (a jeśli masz prawdziwe winogrona, przygotuj
            12). Dzwony zaczną bić dokładnie o 00:00:00.
          </p>
          <SecondaryButton onClick={() => setPhase("intro")}>
            Anuluj
          </SecondaryButton>
        </div>
      )}

      {phase === "playing" && (
        <div className="flex flex-col items-center gap-6 w-full text-center">
          <p className="text-7xl font-bold aero-title tabular-nums">
            {current >= 0 ? `${current + 1}` : "·"}
            <span className="text-2xl text-sky-200/70">/12</span>
          </p>
          <p className="h-6 text-sky-100">
            {current >= 0 && current < 12 ? MONTHS[current] : "Uwaga…"}
          </p>
          <GrapeBunch states={states} size={64} onGrape={eat} />
          <button
            onClick={() => eat(current)}
            disabled={current < 0 || current > 11 || eaten[current]}
            className="aero-btn aero-btn-green w-full !py-6 text-3xl"
          >
            ZJEDZ!
          </button>
        </div>
      )}

      {phase === "done" && result && (
        <div className="flex flex-col items-center gap-6 w-full">
          {!practice && (
            <p className="text-4xl font-bold text-center aero-title animate-fade-in-up">
              ¡Feliz Año {NEW_YEAR}!
            </p>
          )}
          <img
            src="/art/finale-glass.webp"
            alt="Kieliszek szampana"
            width={96}
            height={192}
            className="w-24 animate-float select-none"
          />
          <GrapeBunch states={states} size={50} />
          <Card className="text-center animate-fade-in-up">
            <p className="text-6xl font-bold aero-title">{eatenCount}/12</p>
            <p className="mt-2 text-lg font-bold">
              {eatenCount === 12
                ? "Komplet! Cały rok szczęścia. 🇪🇸"
                : eatenCount >= 9
                  ? "Prawie jak rodowity Hiszpan!"
                  : eatenCount >= 5
                    ? "Połowa roku zabezpieczona."
                    : "Słabo, ale spokojnie, Hiszpanom też rzadko wychodzi."}
            </p>
            {missed.length > 0 && (
              <p className="mt-3 text-sm text-red-200">
                ❌{" "}
                {missed.length === 1 ? "Pechowy miesiąc" : "Pechowe miesiące"}:
                uważaj {missed.map((m) => MONTHS_IN[m]).join(", ")}.
              </p>
            )}
            {sourEaten.length > 0 && (
              <p className="mt-2 text-sm text-lime-200">
                🍏 Kwaśne winogrona: {list(sourEaten)}. Los nie zdążył ich
                zapisać, więc czeka cię niespodzianka.
              </p>
            )}
          </Card>
          {practice && (
            <p className="text-sm text-indigo-200">
              To był trening. O północy liczy się naprawdę!
            </p>
          )}
          <div className="flex flex-col gap-3 w-full">
            <PrimaryButton onClick={() => navigate({ v: "kalendarz" })}>
              Mój kalendarz {NEW_YEAR}
            </PrimaryButton>
            <SecondaryButton onClick={() => setPhase("intro")}>
              Jeszcze raz
            </SecondaryButton>
          </div>
        </div>
      )}
    </Layout>
  );
};

/** The rendered Puerta del Sol face with CSS hands showing the real local time. */
const Clock = ({ now, size }: { now: number; size: number }) => {
  const d = new Date(now);
  const minutes = d.getMinutes() + d.getSeconds() / 60;
  const hours = (d.getHours() % 12) + minutes / 60;
  const hand = (deg: number, length: string, width: number) => (
    <span
      className="absolute left-1/2 bottom-1/2 origin-bottom rounded-full bg-stone-900 shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
      style={{
        height: length,
        width,
        marginLeft: -width / 2,
        transform: `rotate(${deg}deg)`,
      }}
    />
  );
  return (
    <div
      className="relative"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Zegar: ${d.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}`}
    >
      <img
        src="/art/finale-clock.webp"
        alt=""
        width={size}
        height={size}
        className="absolute inset-0 w-full h-full select-none"
      />
      {hand(hours * 30, "24%", 4)}
      {hand(minutes * 6, "34%", 3)}
    </div>
  );
};
