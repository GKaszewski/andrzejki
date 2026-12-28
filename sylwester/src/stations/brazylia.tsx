import { useState } from "react";
import { ActionButton, PrimaryButton } from "@/components/ui";
import { pop, unlockAudio, vibrate } from "@/lib/audio";
import type { StationProps } from "./types";

const COLORS = [
  { name: "czerwony", hex: "#ef4444", emoji: "🟥", text: "Miłość i namiętność. W lutym walentynki przestaną być wymówką do Netflixa." },
  { name: "żółty", hex: "#facc15", emoji: "🟨", text: "Pieniądze i dobrobyt. W lutym w portfelu będzie więcej banknotów niż paragonów." },
  { name: "biały", hex: "#f8fafc", emoji: "⬜", text: "Spokój i harmonia. Luty bez dram, nawet na grupowym czacie." },
  { name: "zielony", hex: "#22c55e", emoji: "🟩", text: "Zdrowie i nadzieja. W lutym ciało podziękuje ci za to, co zrobisz w styczniu." },
  { name: "różowy", hex: "#f472b6", emoji: "🩷", text: "Czułość i przyjaźń. W lutym ktoś okaże ci więcej serca, niż się spodziewasz." },
  { name: "pomarańczowy", hex: "#f97316", emoji: "🟧", text: "Sukces i energia. W lutym w końcu ruszysz projekt, który odkładasz od lat." },
  { name: "niebieski", hex: "#3b82f6", emoji: "🟦", text: "Podróże i spokój ducha. W lutym zaczniesz przeglądać tanie loty." },
  { name: "fioletowy", hex: "#a855f7", emoji: "🟪", text: "Inspiracja. W lutym wpadniesz na naprawdę dobry pomysł." },
];

// The rendered wheel (art/brazylia.py) has its segments in this COLORS order,
// clockwise from 12 o'clock. Keep both in sync.
const SEG = 360 / COLORS.length;

export const Brazylia = ({ rng, onDone }: StationProps) => {
  const [fate] = useState(() => {
    const index = rng.int(0, COLORS.length - 1);
    const jitter = rng.int(-15, 15);
    return { index, rotation: 360 * 6 - (index * SEG + SEG / 2) + jitter };
  });
  const [spun, setSpun] = useState(false);
  const [landed, setLanded] = useState(false);
  const color = COLORS[fate.index];

  const spin = () => {
    unlockAudio();
    setSpun(true);
    // tick sounds slowing down
    let delay = 40;
    let t = 0;
    while (t < 3800) {
      setTimeout(pop, t);
      t += delay;
      delay *= 1.12;
    }
    setTimeout(() => {
      setLanded(true);
      vibrate([50, 30, 50]);
    }, 4300);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      <p className="text-center text-sky-50">Jaki kolor bielizny zapewni ci szczęście w 2027?</p>
      <div className="relative w-72 h-72">
        <div className="absolute left-1/2 -top-3 -translate-x-1/2 z-10 w-0 h-0 border-x-[14px] border-x-transparent border-t-[26px] border-t-white drop-shadow-[0_0_6px_rgba(120,200,255,0.9)]" />
        <img
          src="/art/brazylia-wheel.webp"
          alt="Koło kolorów"
          width={288}
          height={288}
          draggable={false}
          className="w-full h-full select-none drop-shadow-[0_0_30px_rgba(80,190,255,0.25)]"
          style={{
            transform: `rotate(${spun ? fate.rotation : 0}deg)`,
            transition: "transform 4.2s cubic-bezier(0.15, 0.85, 0.25, 1)",
          }}
        />
        <div className="!absolute inset-0 m-auto w-16 h-16 aero-glass !rounded-full flex items-center justify-center text-2xl">
          🩲
        </div>
      </div>

      {!spun && <ActionButton onClick={spin}>Zakręć kołem</ActionButton>}
      {landed && (
        <div className="text-center animate-fade-in-up flex flex-col items-center gap-4">
          <p className="aero-label">Twój kolor na 2027</p>
          <p className="text-4xl font-bold [text-shadow:0_0_14px_rgba(255,255,255,0.35)]" style={{ color: color.hex }}>
            {color.name}
          </p>
          <p className="text-sky-50">{color.text.split(".")[0]}.</p>
          <p className="text-sm text-sky-200/80">
            Jeśli masz go dziś na sobie, działa od razu. Jeśli nie, nikt nie będzie sprawdzał. 😇
          </p>
          <PrimaryButton
            onClick={() =>
              onDone({ emoji: color.emoji, headline: `Kolor roku: ${color.name}`, text: color.text })
            }
          >
            Odbierz winogrono
          </PrimaryButton>
        </div>
      )}
    </div>
  );
};
