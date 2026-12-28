import { useState } from "react";
import { PrimaryButton, Hint } from "@/components/ui";
import { chime, pop, unlockAudio, vibrate } from "@/lib/audio";
import { MONTHS } from "@/lib/time";
import type { StationProps } from "./types";

const PLACES: [string, string, string, number][] = [
  ["Lizbona", "LIS", "Pastel de nata na śniadanie, obiad i kolację.", 3],
  ["Tokio", "HND", "Długi lot, ale ramen wynagrodzi wszystko.", 3],
  ["Islandia", "KEF", "Zorza polarna albo deszcz w poziomie. 50/50.", 3],
  ["Gruzja", "TBS", "Chaczapuri i toast co pięć minut.", 3],
  ["Neapol", "NAP", "Najlepsza pizza w życiu i najgorszy ruch uliczny.", 3],
  ["Meksyk", "MEX", "Tacos. Dużo tacos.", 3],
  ["Maroko", "RAK", "Targowanie się o dywan, którego nie potrzebujesz.", 3],
  ["Norwegia", "BGO", "Fiordy, które wyglądają jak tapeta na pulpit.", 3],
  ["Bałkany", "SPU", "Vanem, z ekipą i jedną playlistą na cały wyjazd.", 3],
  ["Nowy Jork", "JFK", "Times Square na żywo, a nie w telewizji o północy.", 3],
  ["Tajlandia", "BKK", "Pad thai, plaża i opalenizna w kształcie zegarka.", 3],
  ["Sycylia", "PMO", "Cannoli z widokiem na wulkan.", 3],
  ["Edynburg", "EDI", "Następny Sylwester na prawdziwym Hogmanay!", 3],
  ["Madryt", "MAD", "Puerta del Sol i 12 winogron w oryginale.", 3],
  ["Twoja kanapa", "SOF", "Z sypialni do salonu. Bez kolejek na lotnisku.", 2],
  ["Biedronka o 21:58", "BDR", "Najbardziej ekstremalna wyprawa roku.", 1],
  ["Castorama", "DIY", "Po jedną śrubkę. Wrócisz z wiertarką.", 1],
  ["Hel", "HEL", "Nocnym autobusem. Ale zawsze to Hel.", 2],
];

const LAPS = 22;

/** Position along the perimeter of a square, t ∈ [0, 1]. */
const along = (t: number) => {
  const p = (t % 1) * 4;
  const s = p % 1;
  if (p < 1) return { x: s, y: 0 };
  if (p < 2) return { x: 1, y: s };
  if (p < 3) return { x: 1 - s, y: 1 };
  return { x: 0, y: 1 - s };
};

export const Kolumbia = ({ rng, onDone }: StationProps) => {
  const [fate] = useState(() => ({
    place: rng.weighted(PLACES.map((p) => [p, p[3]] as const)),
    month: rng.int(0, 11),
    gate: `${String.fromCharCode(65 + rng.int(0, 5))}${rng.int(1, 30)}`,
  }));
  const [steps, setSteps] = useState(0);
  const done = steps >= LAPS;
  const pos = along(steps / LAPS);
  const [name, code, comment] = fate.place;

  const run = () => {
    if (done) return;
    unlockAudio();
    pop();
    vibrate(15);
    setSteps((s) => {
      if (s + 1 >= LAPS) setTimeout(chime, 200);
      return s + 1;
    });
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {!done ? (
        <>
          <p className="text-center text-sky-50">
            Złap walizkę i obiegnij kwartał! Stukaj jak najszybciej.
          </p>
          <button onClick={run} className="relative w-64 h-64 rounded-xl">
            <div className="!absolute inset-6 aero-glass flex items-center justify-center text-6xl">
              🏘️
            </div>
            <img
              src="/art/kolumbia-suitcase.webp"
              alt="Walizka"
              width={56}
              height={56}
              draggable={false}
              className="absolute w-14 h-14 transition-all duration-150 select-none pointer-events-none"
              style={{
                left: `calc(${pos.x * 100}% - ${pos.x * 3.5}rem)`,
                top: `calc(${pos.y * 100}% - ${pos.y * 3.5}rem)`,
              }}
            />
          </button>
          <div className="w-64 h-2 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-linear-to-b from-sky-200 to-sky-500 transition-all" style={{ width: `${(steps / LAPS) * 100}%` }} />
          </div>
          <Hint>Stukaj w kwartał!</Hint>
        </>
      ) : (
        <div className="flex flex-col items-center gap-6 animate-fade-in-up w-full">
          <p className="text-sky-100 font-bold">Okrążenie zaliczone! Twój bilet:</p>
          <div className="relative w-full rounded-xl bg-[#fffbeb] text-stone-800 shadow-2xl overflow-hidden rotate-[-2deg]">
            <div className="aero-btn-aqua !rounded-none text-white px-4 py-2 font-black tracking-wider flex justify-between [text-shadow:0_1px_2px_rgba(0,30,80,0.9)]">
              <span>BOARDING PASS</span>
              <span>✈ 2027</span>
            </div>
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-stone-500">Z</p>
                <p className="text-3xl font-black">SYL</p>
              </div>
              <span className="text-2xl">✈️</span>
              <div className="text-right">
                <p className="text-xs text-stone-500">DO</p>
                <p className="text-3xl font-black">{code}</p>
              </div>
            </div>
            <div className="px-4 pb-4">
              <p className="text-2xl font-bold">{name}</p>
              <p className="text-sm text-stone-600">{comment}</p>
              <div className="mt-3 flex gap-6 text-xs">
                <p>
                  <span className="text-stone-500">WYLOT</span>
                  <br />
                  <b>{MONTHS[fate.month]}</b>
                </p>
                <p>
                  <span className="text-stone-500">BRAMKA</span>
                  <br />
                  <b>{fate.gate}</b>
                </p>
                <p>
                  <span className="text-stone-500">BAGAŻ</span>
                  <br />
                  <b>1× pusta walizka</b>
                </p>
              </div>
            </div>
            <div className="absolute -left-3 top-1/2 w-6 h-6 rounded-full bg-indigo-950" />
            <div className="absolute -right-3 top-1/2 w-6 h-6 rounded-full bg-indigo-950" />
          </div>
          <PrimaryButton
            onClick={() =>
              onDone({
                emoji: "🧳",
                headline: `Kierunek: ${name}`,
                text: `${comment} Wylot: ${MONTHS[fate.month].toLowerCase()}. W czerwcu zaczniesz się pakować.`,
              })
            }
          >
            Odbierz winogrono
          </PrimaryButton>
        </div>
      )}
    </div>
  );
};
