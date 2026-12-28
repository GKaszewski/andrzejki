export const STATION_IDS = [
  "japonia",
  "brazylia",
  "dania",
  "grecja",
  "ekwador",
  "kolumbia",
  "szkocja",
  "filipiny",
  "polska",
  "rumunia",
  "czechy",
  "bulgaria",
] as const;

export type StationId = (typeof STATION_IDS)[number];

export interface StationMeta {
  id: StationId;
  /** URL code printed in the QR (?s=code). */
  code: string;
  /** 0 = January … 11 = December. */
  month: number;
  flag: string;
  country: string;
  title: string;
  /** The real custom, told briefly. */
  fact: string;
  /** Extra "try it for real" tip shown after the result. */
  irl?: string;
}

export const STATIONS: Record<StationId, StationMeta> = {
  japonia: {
    id: "japonia",
    code: "omikuji",
    month: 0,
    flag: "🇯🇵",
    country: "Japonia",
    title: "Omikuji",
    fact:
      "Na Nowy Rok Japończycy odwiedzają świątynie i losują omikuji, czyli paski papieru z wróżbą, od „wielkiego szczęścia” po „wielkiego pecha”. Złą wróżbę przywiązuje się do sznura przy świątyni, żeby pech został tam, a nie wrócił z tobą do domu.",
    irl: "O północy japońskie świątynie biją w dzwon 108 razy, raz za każdą ludzką słabość.",
  },
  brazylia: {
    id: "brazylia",
    code: "kolory",
    month: 1,
    flag: "🇧🇷",
    country: "Brazylia",
    title: "Kolor bielizny",
    fact:
      "W Brazylii i całej Ameryce Łacińskiej na Sylwestra zakłada się bieliznę w kolorze tego, czego chce się w nowym roku. Na plaży w Rio miliony ludzi w bieli przeskakują o północy 7 fal. Przy każdej wypowiadają jedno życzenie.",
    irl: "Bonus: przeskocz 7 razy przez cokolwiek (dywan się liczy) i przy każdym skoku pomyśl życzenie.",
  },
  dania: {
    id: "dania",
    code: "talerze",
    month: 2,
    flag: "🇩🇰",
    country: "Dania",
    title: "Tłuczenie talerzy",
    fact:
      "Duńczycy przez cały rok odkładają wyszczerbione talerze, a w Sylwestra roztrzaskują je o drzwi przyjaciół i rodziny. Rano liczy się kupkę skorup pod drzwiami. Im większa, tym więcej masz przyjaciół.",
    irl: "Duńczycy o północy zeskakują też z krzeseł, żeby „wskoczyć” w nowy rok. Spróbuj.",
  },
  grecja: {
    id: "grecja",
    code: "granat",
    month: 3,
    flag: "🇬🇷",
    country: "Grecja",
    title: "Rozbijanie granatu",
    fact:
      "W Grecji tuż po północy rozbija się owoc granatu o próg domu (najlepiej prawą ręką). Im więcej pestek się rozsypie, tym więcej szczęścia i dobrobytu czeka domowników w nowym roku.",
  },
  ekwador: {
    id: "ekwador",
    code: "kukla",
    month: 4,
    flag: "🇪🇨",
    country: "Ekwador",
    title: "Año Viejo",
    fact:
      "W Ekwadorze na Sylwestra na ulicach stają tysiące „monigotes”, czyli naturalnej wielkości kukieł symbolizujących stary rok (często z twarzami polityków i celebrytów). Przypina się do nich kartki ze wszystkim, co złe w mijającym roku, a o północy kukły płoną. Odważni przeskakują nad ogniem i zostawiają pecha za sobą.",
    irl: "Wersja domowa: zapisz na karteczce to, co zostawiasz w 2026, i po północy wrzuć ją do kominka albo świeczki (z dala od firanek!).",
  },
  kolumbia: {
    id: "kolumbia",
    code: "walizka",
    month: 5,
    flag: "🇨🇴",
    country: "Kolumbia",
    title: "Bieg z walizką",
    fact:
      "W Kolumbii, Meksyku czy Wenezueli o północy chwyta się pustą walizkę i obiega z nią dom albo cały kwartał. Kto to zrobi, ten w nowym roku będzie dużo podróżować.",
    irl: "Jeśli o północy naprawdę wyjdziesz z walizką na klatkę schodową, podróż gwarantowana.",
  },
  szkocja: {
    id: "szkocja",
    code: "hogmanay",
    month: 6,
    flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿",
    country: "Szkocja",
    title: "First-footing",
    fact:
      "Podczas szkockiego Hogmanay liczy się „first foot”, czyli pierwsza osoba, która po północy przekroczy próg domu. Przynosi szczęście na cały rok, zwłaszcza jeśli to wysoki brunet z prezentem: węglem, solą, chlebem albo whisky.",
  },
  filipiny: {
    id: "filipiny",
    code: "skok",
    month: 7,
    flag: "🇵🇭",
    country: "Filipiny",
    title: "Skok o północy",
    fact:
      "Na Filipinach dzieci o północy skaczą jak najwyżej, żeby urosnąć w nowym roku. A wszystko ma być okrągłe jak monety: 12 okrągłych owoców na stole, ubrania w kropki, monety brzęczące w kieszeniach.",
    irl: "Przed północą włóż monetę do kieszeni i potrząśnij nią o 00:00, żeby przyciągnąć pieniądze.",
  },
  polska: {
    id: "polska",
    code: "lewiatan",
    month: 8,
    flag: "🇵🇱",
    country: "Polska",
    title: "Sylwester i Lewiatan",
    fact:
      "Skąd w ogóle nazwa „Sylwester”? Według legendy papież Sylwester I w 314 roku uwięził potwora Lewiatana, który miał się uwolnić w roku 1000 i zniszczyć świat. Kiedy 31 grudnia 999 roku świat jednak przetrwał, świętowano z ulgą. Był akurat dzień św. Sylwestra.",
  },
  rumunia: {
    id: "rumunia",
    code: "zwierzeta",
    month: 9,
    flag: "🇷🇴",
    country: "Rumunia",
    title: "Mówiące zwierzęta",
    fact:
      "W rumuńskich wierzeniach w noc noworoczną zwierzęta przemawiają ludzkim głosem. Rolnicy próbowali je podsłuchać, choć podobno kto usłyszy, co mówią, ten ściąga na siebie pecha.",
  },
  czechy: {
    id: "czechy",
    code: "jablko",
    month: 10,
    flag: "🇨🇿",
    country: "Czechy",
    title: "Krojenie jabłka",
    fact:
      "U naszych sąsiadów na przełomie roku (tradycyjnie w Wigilię) kroi się jabłko w poprzek, przez środek. Jeśli gniazdo nasienne układa się w gwiazdkę, czeka cię zdrowy, szczęśliwy rok. Jeśli w krzyżyk, lepiej uważać.",
  },
  bulgaria: {
    id: "bulgaria",
    code: "surwa",
    month: 11,
    flag: "🇧🇬",
    country: "Bułgaria",
    title: "Surwaczka",
    fact:
      "W Bułgarii w Nowy Rok dzieci chodzą z survachką, czyli gałązką derenia ozdobioną włóczką, popcornem i suszonymi owocami. Klepią nią ludzi po plecach, recytując życzenia zdrowia i bogactwa. W zamian dostają słodycze albo monety.",
  },
};

export const STATION_LIST = STATION_IDS.map((id) => STATIONS[id]);

export const FINALE_CODE = "uvas";

export const stationByCode = (code: string | null) =>
  STATION_LIST.find((s) => s.code === code) ?? null;
