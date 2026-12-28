import { useState } from "react";
import { Layout } from "@/components/layout";
import { GrapeBunch } from "@/components/grape";
import { Card, GhostButton, GoldButton } from "@/components/ui";
import { FINALE_CODE, STATION_LIST } from "@/data/stations";
import { useNow } from "@/lib/hooks";
import { navigate } from "@/lib/router";
import { useAppState } from "@/lib/storage";
import { formatCountdown, midnight, MONTHS, NEW_YEAR } from "@/lib/time";

export const Home = () => {
  const state = useAppState();
  const now = useNow();
  const [toast, setToast] = useState<string | null>(null);
  const found = STATION_LIST.filter((s) => state.results[s.id]);
  const left = midnight().getTime() - now;

  const tapGrape = (i: number) => {
    const station = STATION_LIST[i];
    if (state.results[station.id]) navigate({ s: station.code });
    else {
      setToast(`${MONTHS[i]} wciąż się ukrywa. Szukaj kodu QR! 🔍`);
      setTimeout(() => setToast(null), 2500);
    }
  };

  return (
    <Layout title="12 Winogron" subtitle={`Sylwester ${NEW_YEAR - 1}`} back={false}>
      <Card className="text-center">
        {left > 0 ? (
          <>
            <p className="text-xs uppercase tracking-widest text-amber-300">Do północy</p>
            <p className="text-4xl font-black tabular-nums text-amber-50 mt-1">{formatCountdown(left)}</p>
          </>
        ) : (
          <p className="text-3xl font-black text-amber-100">Szczęśliwego {NEW_YEAR}! 🥂</p>
        )}
      </Card>

      {found.length === 0 && (
        <p className="text-center text-indigo-100 leading-relaxed px-2">
          W mieszkaniu ukryto <b className="text-amber-200">12 kodów QR</b>. Każdy to prawdziwy noworoczny zwyczaj z
          innego zakątka świata i wróżba na jeden miesiąc {NEW_YEAR}. Zbierz winogrona, a o północy zjedz je
          wszystkie po hiszpańsku, na ekranie albo naprawdę. 🇪🇸
        </p>
      )}

      <div className="relative">
        <GrapeBunch
          size={60}
          states={STATION_LIST.map((s) => (state.results[s.id] ? "sweet" : "eaten"))}
          labels={MONTHS.map((m) => m.slice(0, 3).toUpperCase())}
          onGrape={tapGrape}
        />
        {toast && (
          <div className="absolute inset-x-0 -bottom-4 mx-auto w-max max-w-full px-4 py-2 rounded-full bg-indigo-950/90 border border-amber-300/30 text-sm animate-fade-in-up">
            {toast}
          </div>
        )}
      </div>

      <p className="text-amber-200 font-bold">
        Znalezione: {found.length}/12 {found.length === 12 && "· komplet! 🏆"}
      </p>

      <div className="flex flex-col items-center gap-3 w-full">
        <GoldButton className="w-full" onClick={() => navigate({ s: FINALE_CODE })}>
          🔔 Północ: 12 winogron
        </GoldButton>
        {found.length > 0 && (
          <GhostButton className="w-full" onClick={() => navigate({ v: "kalendarz" })}>
            📅 Mój kalendarz {NEW_YEAR}
          </GhostButton>
        )}
      </div>

      {found.length > 0 && (
        <ul className="w-full space-y-2">
          {found.map((s) => (
            <li key={s.id}>
              <button
                onClick={() => navigate({ s: s.code })}
                className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 text-left hover:bg-white/10"
              >
                <span className="text-3xl">{s.flag}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-xs text-amber-300">
                    {MONTHS[s.month]} · {s.country}
                  </span>
                  <span className="block truncate font-medium">{state.results[s.id]!.headline}</span>
                </span>
                <span className="text-2xl">{state.results[s.id]!.emoji}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Layout>
  );
};
