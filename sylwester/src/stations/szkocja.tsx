import { useState } from "react";
import { PrimaryButton, Hint } from "@/components/ui";
import { pop, unlockAudio } from "@/lib/audio";
import type { StationProps } from "./types";

const TARGETS = [
  "najwyższą osobę na imprezie (Szkoci twierdzą, że najlepszy jest wysoki brunet)",
  "osobę z najdłuższymi włosami w pokoju",
  "kogoś, kto ma na sobie coś czerwonego",
  "osobę, która przyszła ostatnia",
  "kogoś w okularach",
  "osobę, której imienia jeszcze nie znasz (czas poznać)",
  "kogoś, kto właśnie trzyma kieliszek",
  "osobę, z którą najdłużej się nie widzieliście",
  "gospodarza imprezy",
  "kogoś, kto stoi najbliżej kuchni",
  "osobę z najlepszym sylwestrowym outfitem",
];

const GIFTS: [string, string][] = [
  ["szczyptę soli 🧂", "na dostatek w domu"],
  ["kawałek chleba albo ciastko 🍪", "żeby nigdy nie zabrakło jedzenia"],
  ["coś czarnego, jak węgiel ⚫", "na ciepło w domu przez cały rok"],
  ["łyk czegoś mocniejszego 🥃", "na dobry humor"],
  ["monetę 🪙", "na pieniądze"],
];

const PROPHECIES = [
  "W lipcu poznasz kogoś nowego. Pewnie przyjdzie z ciastkiem.",
  "W lipcu w końcu uda się sprawa, którą ciągniesz od dawna.",
  "W lipcu niezapowiedziany gość przyniesie dobre wieści.",
  "W lipcu to ty będziesz dla kogoś szczęśliwym „first footem”.",
];

export const Szkocja = ({ rng, onDone }: StationProps) => {
  const [fate] = useState(() => ({
    target: rng.pick(TARGETS),
    gift: rng.pick(GIFTS),
    prophecy: rng.pick(PROPHECIES),
  }));
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <p className="text-center text-sky-50">
        Dziś to ty jesteś „first footem”. Zadanie jest w kopercie.
      </p>
      <button
        onClick={() => {
          unlockAudio();
          pop();
          setFlipped(true);
        }}
        className="w-full h-80 [perspective:1000px]"
        disabled={flipped}
      >
        <div
          className="relative w-full h-full transition-transform duration-700 [transform-style:preserve-3d]"
          style={{ transform: flipped ? "rotateY(180deg)" : "none" }}
        >
          <div className="!absolute inset-0 [backface-visibility:hidden] aero-glass !rounded-2xl flex flex-col items-center justify-center gap-2">
            <img
              src="/art/szkocja-envelope.webp"
              alt=""
              width={288}
              height={208}
              draggable={false}
              className="w-72 select-none pointer-events-none"
            />
            <span className="text-sky-100 text-lg font-bold">Tajna misja</span>
            <span className="text-xs text-sky-200">stuknij, aby otworzyć</span>
          </div>
          <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-2xl bg-[#fffbeb] text-stone-800 p-6 flex flex-col justify-center gap-4 text-left shadow-2xl">
            <p>
              <span className="text-xs uppercase tracking-wider text-emerald-800 font-bold">Znajdź</span>
              <br />
              <span className="text-lg font-semibold">{fate.target}</span>
            </p>
            <p>
              <span className="text-xs uppercase tracking-wider text-emerald-800 font-bold">Wręcz</span>
              <br />
              <span className="text-lg font-semibold">{fate.gift[0]}</span>
              <span className="text-sm text-stone-500"> ({fate.gift[1]})</span>
            </p>
            <p>
              <span className="text-xs uppercase tracking-wider text-emerald-800 font-bold">I powiedz</span>
              <br />
              <span className="text-xl font-black">„Happy Hogmanay!”</span>
            </p>
          </div>
        </div>
      </button>
      {flipped ? (
        <PrimaryButton
          onClick={() => onDone({ emoji: "🚪", headline: "First-foot wykonany", text: fate.prophecy })}
        >
          Misja wykonana ✓
        </PrimaryButton>
      ) : (
        <Hint>Stuknij w kopertę</Hint>
      )}
    </div>
  );
};
