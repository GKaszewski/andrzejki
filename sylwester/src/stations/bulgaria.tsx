import { useState } from "react";
import { ActionButton, Card, PrimaryButton } from "@/components/ui";
import { chime, unlockAudio } from "@/lib/audio";
import type { StationProps } from "./types";

const BLESSINGS = [
  "Surwa, surwa, wesoły roku!\nNiech szczęście idzie z tobą krok w krok,\nniech kłos ci rośnie, niech jabłko dojrzewa,\nniech w twoim domu zawsze się śpiewa!",
  "Surwa, surwa, roku nowy!\nZdrowia w nogach, spokoju w głowie,\nw portfelu pełno, w lodówce pełno,\na w sercu ciepło, to rzecz pewna!",
  "Surwa, surwa, nowy roku!\nNiech ci zdrowie błyszczy w oku,\npieniądz w kieszeni, uśmiech na twarzy,\nniech ci się w tym roku wszystko zdarzy!",
  "Surwa, surwa, dobry roku!\nNiech kac omija cię z daleka,\nniech pensja rośnie, a nie zwleka,\nniech każdy dzień będzie jak dzisiaj!",
];

const PROPHECIES = [
  "W grudniu dobro, które dziś rozdajesz, wróci do ciebie z nawiązką.",
  "W grudniu 2027 będziesz mieć więcej zaproszeń niż wolnych wieczorów.",
  "W grudniu ktoś odwdzięczy się za przysługę, o której już dawno zapomniałeś/aś.",
];

export const Bulgaria = ({ rng, onDone }: StationProps) => {
  const [fate] = useState(() => ({ blessing: rng.pick(BLESSINGS), prophecy: rng.pick(PROPHECIES) }));
  const [recited, setRecited] = useState(false);

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <img
        src="/art/bulgaria-survachka.webp"
        alt="Surwaczka"
        width={144}
        height={202}
        draggable={false}
        className="w-36 animate-float select-none"
      />
      {!recited ? (
        <>
          <p className="text-center text-sky-50">
            Weź swoją „surwaczkę” (łyżka, gałązka, zwinięta serwetka, cokolwiek). Znajdź kogoś, delikatnie poklep go
            po plecach i wyrecytuj na głos:
          </p>
          <Card className="text-center">
            <p className="whitespace-pre-line text-xl font-serif italic leading-relaxed text-sky-50">
              {fate.blessing}
            </p>
          </Card>
          <ActionButton
            onClick={() => {
              unlockAudio();
              chime();
              setRecited(true);
            }}
          >
            Wyrecytowane ✓
          </ActionButton>
        </>
      ) : (
        <div className="flex flex-col items-center gap-4 animate-fade-in-up text-center">
          <p className="text-2xl font-bold aero-title">Brawo!</p>
          <p className="text-sky-50">
            Według bułgarskiej tradycji poklepana osoba jest ci teraz winna <b>cukierka albo monetę</b>. Idź po
            zapłatę!
          </p>
          <PrimaryButton onClick={() => onDone({ emoji: "🌿", headline: "Surwa, surwa!", text: fate.prophecy })}>
            Odbierz winogrono
          </PrimaryButton>
        </div>
      )}
    </div>
  );
};
