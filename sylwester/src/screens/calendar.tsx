import { Layout } from "@/components/layout";
import { GoldButton } from "@/components/ui";
import { STATION_LIST } from "@/data/stations";
import { navigate } from "@/lib/router";
import { useAppState } from "@/lib/storage";
import { MONTHS, NEW_YEAR } from "@/lib/time";

export const Calendar = () => {
  const state = useAppState();

  const share = async () => {
    const lines = STATION_LIST.map((s) => {
      const r = state.results[s.id];
      return `${MONTHS[s.month]}: ${r ? `${r.emoji} ${r.headline}` : "❓"}`;
    });
    const text = `Mój kalendarz ${NEW_YEAR} 🍇\n\n${lines.join("\n")}`;
    if (navigator.share) await navigator.share({ text }).catch(() => {});
    else await navigator.clipboard?.writeText(text);
  };

  return (
    <Layout title={`Kalendarz ${NEW_YEAR}`} subtitle="Twój rok w 12 wróżbach">
      <div className="grid grid-cols-1 gap-3 w-full">
        {STATION_LIST.map((s) => {
          const r = state.results[s.id];
          const ate = state.finale?.eaten[s.month];
          return (
            <div
              key={s.id}
              className={`rounded-2xl p-4 border ${
                r ? "bg-white/5 border-amber-300/20" : "bg-white/[0.02] border-white/5 opacity-60"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-bold uppercase tracking-widest text-amber-300">{MONTHS[s.month]}</p>
                <p className="text-xs text-indigo-200">
                  {r && `${s.flag} ${s.country}`}
                  {state.finale && (ate ? " · 🍇 zjedzone" : " · ❌ niezjedzone")}
                </p>
              </div>
              {r ? (
                <>
                  <p className="font-bold text-lg">
                    {r.emoji} {r.headline}
                  </p>
                  <p className="text-sm text-indigo-100 leading-relaxed">{r.text}</p>
                </>
              ) : (
                <p className="text-sm text-indigo-300">🔒 Ten miesiąc nie jest jeszcze zapisany. Szukaj kodu QR!</p>
              )}
            </div>
          );
        })}
      </div>
      <GoldButton onClick={share}>Udostępnij mój rok</GoldButton>
      <button className="text-sm text-indigo-300 underline" onClick={() => navigate()}>
        Wróć do winogron
      </button>
    </Layout>
  );
};
