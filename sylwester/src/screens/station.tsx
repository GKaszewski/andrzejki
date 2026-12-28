import { useState, type ComponentType } from "react";
import { Layout } from "@/components/layout";
import { Fireworks } from "@/components/fireworks";
import { Grape } from "@/components/grape";
import { Card, SecondaryButton, PrimaryButton } from "@/components/ui";
import type { StationMeta } from "@/data/stations";
import { STATION_LIST } from "@/data/stations";
import { chime, unlockAudio, vibrate } from "@/lib/audio";
import { createRng } from "@/lib/random";
import { navigate } from "@/lib/router";
import { saveResult, useAppState } from "@/lib/storage";
import { MONTHS, MONTHS_IN } from "@/lib/time";
import type { Outcome, StationProps } from "@/stations/types";
import { STATION_COMPONENTS } from "@/stations";

type Phase = "intro" | "play" | "done";

export const StationScreen = ({ meta }: { meta: StationMeta }) => {
  const state = useAppState();
  const existing = state.results[meta.id];
  const [phase, setPhase] = useState<Phase>(existing ? "done" : "intro");
  const [justCollected, setJustCollected] = useState(false);
  const [rng] = useState(() => createRng(`${state.seed}:${meta.id}`));
  const Game: ComponentType<StationProps> = STATION_COMPONENTS[meta.id];
  const collected = Object.keys(state.results).length;

  const finish = (outcome: Outcome) => {
    saveResult(meta.id, outcome);
    chime();
    vibrate([60, 40, 120]);
    setJustCollected(true);
    setPhase("done");
  };

  const index = STATION_LIST.findIndex((s) => s.id === meta.id) + 1;

  return (
    <Layout title={meta.title} subtitle={`${meta.flag} ${meta.country} · ${MONTHS[meta.month]}`}>
      {phase === "intro" && (
        <div className="flex flex-col items-center gap-6 animate-fade-in-up w-full">
          <div className="text-8xl drop-shadow-2xl animate-float">{meta.flag}</div>
          <Card>
            <p className="text-xs uppercase tracking-widest text-amber-300 mb-2">
              Prawdziwy zwyczaj · stacja {index}/12
            </p>
            <p className="leading-relaxed text-indigo-50">{meta.fact}</p>
          </Card>
          <p className="text-sm text-indigo-200/80 text-center px-4">
            Ta stacja zdecyduje, co czeka cię <b className="text-amber-200">{MONTHS_IN[meta.month]} 2027</b>.
            Los rzuca się tylko raz. Nie da się powtórzyć.
          </p>
          <PrimaryButton
            onClick={() => {
              unlockAudio();
              setPhase("play");
            }}
          >
            Sprawdź swój los
          </PrimaryButton>
        </div>
      )}

      {phase === "play" && (
        <div className="w-full flex flex-col items-center gap-6 animate-fade-in-up">
          <Game rng={rng} onDone={finish} />
        </div>
      )}

      {phase === "done" && state.results[meta.id] && (
        <div className="w-full flex flex-col items-center gap-6 animate-fade-in-up">
          {justCollected && <Fireworks bursts={4} />}
          <div className="flex flex-col items-center gap-2">
            <Grape state="sweet" size={84} className="animate-grape-in" />
            <p className="text-amber-200 font-bold">
              {justCollected ? "+1 winogrono!" : "Los został już rzucony"}{" "}
              <span className="text-indigo-200 font-normal">({collected}/12)</span>
            </p>
          </div>
          <Card className="text-center">
            <p className="text-xs uppercase tracking-widest text-amber-300 mb-3">
              {MONTHS[meta.month]} 2027
            </p>
            <div className="text-5xl mb-3">{state.results[meta.id]!.emoji}</div>
            <h2 className="text-2xl font-bold mb-3">{state.results[meta.id]!.headline}</h2>
            <p className="text-indigo-50 leading-relaxed">{state.results[meta.id]!.text}</p>
          </Card>
          {meta.irl && (
            <p className="text-sm text-indigo-200/80 text-center px-2">
              <span className="text-amber-300">Na serio:</span> {meta.irl}
            </p>
          )}
          <div className="flex flex-col items-center gap-3">
            <PrimaryButton onClick={() => navigate()}>
              {collected < 12 ? "Szukaj kolejnego kodu 🍇" : "Komplet! Zobacz kiść 🍇"}
            </PrimaryButton>
            <SecondaryButton onClick={() => navigate({ v: "kalendarz" })}>Mój kalendarz 2027</SecondaryButton>
          </div>
        </div>
      )}
    </Layout>
  );
};
