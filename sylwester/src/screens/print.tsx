import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { FINALE_CODE, STATION_LIST } from "@/data/stations";
import { MONTHS } from "@/lib/time";

interface Item {
  key: string;
  params: string;
  big: string;
  label: string;
  sub: string;
}

const ITEMS: Item[] = [
  { key: "start", params: "", big: "🍇", label: "START", sub: "Zacznij tutaj – zbierz 12 winogron" },
  ...STATION_LIST.map((s, i) => ({
    key: s.id,
    params: `?s=${s.code}`,
    big: s.flag,
    label: `Stacja ${i + 1}/12 · ${MONTHS[s.month]}`,
    sub: `${s.country} · ${s.title}`,
  })),
  { key: "finale", params: `?s=${FINALE_CODE}`, big: "🔔", label: "PÓŁNOC", sub: "12 winogron · 12 uderzeń zegara" },
];

const QrCard = ({ url, item, spoilers }: { url: string; item: Item; spoilers: boolean }) => {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    QRCode.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M" }).then(setSvg);
  }, [url]);
  const isStation = item.key !== "start" && item.key !== "finale";
  return (
    <div className="break-inside-avoid border-2 border-dashed border-stone-300 rounded-xl p-4 flex flex-col items-center text-center gap-2 bg-white">
      <div className="text-4xl">{isStation && !spoilers ? "🍇" : item.big}</div>
      <p className="text-xs font-bold tracking-widest uppercase text-stone-500">{item.label}</p>
      <div className="w-44 h-44" dangerouslySetInnerHTML={{ __html: svg }} />
      <p className="text-sm font-semibold text-stone-800">
        {isStation && !spoilers ? "Zeskanuj i zdobądź winogrono" : item.sub}
      </p>
      <p className="text-[9px] text-stone-400 break-all">{url}</p>
    </div>
  );
};

export const Print = () => {
  const [base, setBase] = useState(() => `${window.location.origin}${window.location.pathname}`);
  const [spoilers, setSpoilers] = useState(true);

  return (
    <div className="min-h-dvh bg-white text-stone-900 p-6">
      <div className="print:hidden max-w-3xl mx-auto mb-6 space-y-3">
        <h1 className="text-2xl font-black">Kody QR do druku 🖨️</h1>
        <p className="text-sm text-stone-600">
          Wpisz adres, pod którym aplikacja będzie dostępna na imprezie (np. po deployu), potem wydrukuj
          (Ctrl/Cmd+P). Wytnij kartki i schowaj po mieszkaniu – START przy wejściu, PÓŁNOC przy szampanie.
        </p>
        <input
          value={base}
          onChange={(e) => setBase(e.target.value.trim())}
          className="w-full border rounded-lg px-3 py-2 font-mono text-sm"
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={spoilers} onChange={(e) => setSpoilers(e.target.checked)} />
          Pokazuj kraj na kartce (odznacz, żeby było tajemniczo)
        </label>
        <button onClick={() => window.print()} className="px-4 py-2 rounded-lg bg-stone-900 text-white font-bold">
          Drukuj
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 print:grid-cols-3 gap-4 max-w-3xl mx-auto">
        {ITEMS.map((item) => (
          <QrCard key={item.key} url={`${base}${item.params}`} item={item} spoilers={spoilers} />
        ))}
      </div>
    </div>
  );
};
