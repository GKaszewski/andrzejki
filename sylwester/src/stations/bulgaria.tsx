import { useState } from "react";
import { Card, GoldButton } from "@/components/ui";
import { chime, unlockAudio } from "@/lib/audio";
import type { StationProps } from "./types";

const BLESSINGS = [
  "Surwa, surwa, wesoły roku!\nNiech szczęście idzie z tobą krok w krok,\nniech kłos ci rośnie, niech jabłko dojrzewa,\nniech w twoim domu zawsze się śpiewa!",
  "Surwa, surwa, roku nowy!\nZdrowia w nogach, spokoju w głowie,\nw portfelu pełno, w lodówce pełno,\na w sercu ciepło – to rzecz pewna!",
  "Surwa, surwa, nowy roku!\nNiech ci zdrowie błyszczy w oku,\npieniądz w kieszeni, uśmiech na twarzy –\nniech ci się w tym roku wszystko zdarzy!",
  "Surwa, surwa, dobry roku!\nNiech kac omija cię z daleka,\nniech pensja rośnie, a nie zwleka,\nniech każdy dzień będzie jak dzisiaj – w skoku!",
];

const PROPHECIES = [
  "W grudniu dobro, które dziś rozdajesz, wróci z nawiązką – i z prezentami.",
  "Grudzień 2027 będzie najcieplejszym grudniem od lat. Nie pogodowo – towarzysko.",
  "W grudniu ktoś odwdzięczy się za przysługę, o której już dawno zapomniałeś/aś.",
];

export const Bulgaria = ({ rng, onDone }: StationProps) => {
  const [fate] = useState(() => ({ blessing: rng.pick(BLESSINGS), prophecy: rng.pick(PROPHECIES) }));
  const [recited, setRecited] = useState(false);

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <div className="text-7xl animate-float">🌿</div>
      {!recited ? (
        <>
          <p className="text-center text-indigo-100">
            Weź swoją „surwaczkę” (łyżka, gałązka, zwinięta serwetka – cokolwiek). Znajdź kogoś, delikatnie poklep go
            po plecach i wyrecytuj na głos:
          </p>
          <Card className="text-center">
            <p className="whitespace-pre-line text-xl font-serif italic leading-relaxed text-amber-50">
              {fate.blessing}
            </p>
          </Card>
          <GoldButton
            onClick={() => {
              unlockAudio();
              chime();
              setRecited(true);
            }}
          >
            Wyrecytowane ✓
          </GoldButton>
        </>
      ) : (
        <div className="flex flex-col items-center gap-4 animate-fade-in-up text-center">
          <p className="text-2xl font-bold text-amber-100">Brawo! 👏</p>
          <p className="text-indigo-100">
            Według bułgarskiej tradycji poklepana osoba jest ci teraz winna <b>cukierka albo monetę</b>. Idź po
            zapłatę!
          </p>
          <GoldButton onClick={() => onDone({ emoji: "🌿", headline: "Surwa, surwa!", text: fate.prophecy })}>
            Odbierz winogrono
          </GoldButton>
        </div>
      )}
    </div>
  );
};
