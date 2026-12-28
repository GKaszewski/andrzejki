import { useEffect, useState } from "react";
import { GoldButton, Hint } from "@/components/ui";
import { crack, unlockAudio, vibrate } from "@/lib/audio";
import { onShake, requestMotion } from "@/lib/motion";
import type { StationProps } from "./types";

const LEVELS = [
  { kanji: "大吉", romaji: "Daikichi", pl: "Wielkie szczęście", bad: false, w: 14,
    text: "Styczeń otworzy drzwi, które były zamknięte od lat. Wchodź śmiało." },
  { kanji: "中吉", romaji: "Chūkichi", pl: "Średnie szczęście", bad: false, w: 18,
    text: "Średnie w Japonii znaczy: dużo więcej niż przeciętnie. Mocny start roku." },
  { kanji: "小吉", romaji: "Shōkichi", pl: "Małe szczęście", bad: false, w: 18,
    text: "Małe, ale codziennie. Styczeń pełen drobnych radości – kawa zawsze ciepła." },
  { kanji: "吉", romaji: "Kichi", pl: "Szczęście", bad: false, w: 20,
    text: "Bez fajerwerków, za to bez niespodzianek. Spokojny, dobry styczeń." },
  { kanji: "末吉", romaji: "Suekichi", pl: "Szczęście na końcu", bad: false, w: 15,
    text: "Styczeń zacznie się średnio, ale skończy pięknie. Cierpliwości do 31." },
  { kanji: "凶", romaji: "Kyō", pl: "Pech", bad: true, w: 11,
    text: "Pech… który właśnie został przywiązany do sznura w świątyni. Do domu wracasz z czystą kartą." },
  { kanji: "大凶", romaji: "Daikyō", pl: "Wielki pech", bad: true, w: 4,
    text: "Wielki pech – tak rzadki, że trafienie go to samo w sobie szczęście. Został w świątyni." },
] as const;

const CATEGORIES: [string, string, string[]][] = [
  ["恋愛", "Miłość", [
    "Osoba, o której myślisz, też myśli. O tobie albo o kanapkach.",
    "Nie spiesz się. Wiosną wszystko się wyjaśni.",
    "Wróci ktoś z przeszłości. Nie odpisuj od razu.",
    "Odpowiedź brzmi: tak.",
    "Pierwszy krok należy do ciebie. Drugi też.",
    "Patrz uważnie, kto pożycza od ciebie ładowarkę.",
  ]],
  ["金運", "Pieniądze", [
    "Przyjdą niespodziewanie, wyjdą przewidywalnie.",
    "Sprawdź kieszenie zimowej kurtki.",
    "Inwestuj w siebie, nie w kryptowaluty znajomego.",
    "Rosną powoli, jak drzewko bonsai.",
    "Zwrot podatku będzie większy, niż myślisz.",
  ]],
  ["旅行", "Podróże", [
    "Na wschód – sprzyjające.",
    "Na zachód – weź parasol.",
    "Daleko – tak. Tanimi liniami – ostrożnie.",
    "Najlepsza podróż zacznie się od złego skrętu.",
    "Nie zapomnij paszportu. Serio.",
  ]],
  ["健康", "Zdrowie", [
    "Pij wodę. Tak, teraz też.",
    "Choć raz w miesiącu połóż się przed północą.",
    "Spacer wyleczy więcej, niż myślisz.",
    "Uważaj na schody w okolicach marca.",
  ]],
  ["失物", "Zguba", [
    "Znajdzie się pod czymś miękkim.",
    "Szukaj tam, gdzie szukano już trzy razy.",
    "Nie wróci. Odpuść.",
    "Ma ją ktoś z tej imprezy.",
  ]],
];

type Phase = "box" | "stick" | "slip" | "tied";
const SHAKES_NEEDED = 3;

export const Japonia = ({ rng, onDone }: StationProps) => {
  const [fate] = useState(() => ({
    level: rng.weighted(LEVELS.map((l) => [l, l.w] as const)),
    number: rng.int(1, 100),
    lines: CATEGORIES.map(([kanji, name, pool]) => ({ kanji, name, text: rng.pick(pool) })),
  }));
  const [phase, setPhase] = useState<Phase>("box");
  const [shakes, setShakes] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [motionOn, setMotionOn] = useState(false);

  const shake = () => {
    if (phase !== "box") return;
    crack();
    vibrate(40);
    setShakeKey((k) => k + 1);
    setShakes((s) => {
      const next = s + 1;
      if (next >= SHAKES_NEEDED) setTimeout(() => setPhase("stick"), 500);
      return next;
    });
  };

  useEffect(() => {
    if (!motionOn || phase !== "box") return;
    return onShake(shake);
  });

  const tapBox = async () => {
    unlockAudio();
    if (!motionOn) setMotionOn(await requestMotion());
    shake();
  };

  const { level } = fate;

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {(phase === "box" || phase === "stick") && (
        <>
          <div className="relative h-72 flex items-end justify-center">
            <div
              className={`absolute bottom-48 w-3 rounded-t bg-amber-100 border border-amber-300 transition-all duration-700 flex flex-col items-center pt-2 text-[10px] text-red-700 font-bold leading-tight ${
                phase === "stick" ? "h-24 opacity-100" : "h-0 opacity-0"
              }`}
              style={{ writingMode: "vertical-rl" }}
            >
              第{fate.number}番
            </div>
            <button
              key={shakeKey}
              onClick={tapBox}
              disabled={phase !== "box"}
              className={`relative w-32 h-48 rounded-lg bg-linear-to-b from-amber-700 to-amber-950 border-4 border-amber-900 shadow-2xl flex items-center justify-center ${
                shakeKey ? "animate-shake" : ""
              }`}
            >
              <span className="absolute -top-2 w-4 h-4 rounded-full bg-black/80" />
              <span className="text-3xl text-amber-100 font-serif leading-tight" style={{ writingMode: "vertical-rl" }}>
                御神籤
              </span>
            </button>
          </div>
          {phase === "box" ? (
            <Hint>
              Potrząśnij telefonem albo stuknij pudełko ({shakes}/{SHAKES_NEEDED})
            </Hint>
          ) : (
            <GoldButton onClick={() => setPhase("slip")}>Wyciągnij patyczek nr {fate.number}</GoldButton>
          )}
        </>
      )}

      {(phase === "slip" || phase === "tied") && (
        <>
          <div
            className={`w-full bg-[#fdf6e3] text-stone-900 rounded-sm shadow-2xl border-x-8 border-red-700 origin-top transition-all duration-1000 ${
              phase === "tied" ? "scale-y-[0.12] scale-x-50 rotate-12 opacity-60" : "animate-fade-in-up"
            }`}
          >
            <div className="text-center border-b-2 border-red-700/40 py-4">
              <p className="text-xs text-stone-500">第{fate.number}番 · おみくじ</p>
              <p className={`text-6xl font-serif my-2 ${level.bad ? "text-stone-700" : "text-red-700"}`}>
                {level.kanji}
              </p>
              <p className="font-bold">{level.pl}</p>
              <p className="text-xs text-stone-500 italic">{level.romaji}</p>
            </div>
            <ul className="p-4 space-y-2 text-sm">
              {fate.lines.map((l) => (
                <li key={l.name} className="flex gap-3">
                  <span className="font-serif text-red-700 shrink-0">{l.kanji}</span>
                  <span>
                    <b>{l.name}:</b> {l.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {phase === "tied" && <div className="-mt-10 h-1 w-full bg-amber-700 rounded" />}

          {level.bad && phase === "slip" ? (
            <>
              <p className="text-center text-indigo-100">
                Ups. Zgodnie z tradycją – przywiąż złą wróżbę do sznura, a pech zostanie tutaj.
              </p>
              <GoldButton
                onClick={() => {
                  setPhase("tied");
                  vibrate(80);
                  setTimeout(() => onDone(outcome(fate)), 1400);
                }}
              >
                Przywiąż do sznura 🪢
              </GoldButton>
            </>
          ) : (
            phase === "slip" && (
              <GoldButton onClick={() => onDone(outcome(fate))}>Zabieram wróżbę ze sobą</GoldButton>
            )
          )}
        </>
      )}
    </div>
  );
};

const outcome = (fate: { level: (typeof LEVELS)[number]; lines: { name: string; text: string }[] }) => ({
  emoji: "⛩️",
  headline: `${fate.level.kanji} ${fate.level.pl}`,
  text: `${fate.level.text} Miłość: ${fate.lines[0].text}`,
});
