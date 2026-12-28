import { stationByCode, FINALE_CODE } from "@/data/stations";
import { navigate, useSearch } from "@/lib/router";
import { resetAll } from "@/lib/storage";
import { Calendar } from "@/screens/calendar";
import { Finale } from "@/screens/finale";
import { Home } from "@/screens/home";
import { Print } from "@/screens/print";
import { StationScreen } from "@/screens/station";

function App() {
  const search = useSearch();

  if (search.has("reset")) {
    if (window.confirm("Wyczyścić wszystkie zebrane winogrona i wróżby?")) resetAll();
    navigate();
    return null;
  }

  if (search.has("print")) return <Print />;
  if (search.get("v") === "kalendarz") return <Calendar />;

  const code = search.get("s");
  if (code === FINALE_CODE) return <Finale />;
  const station = stationByCode(code);
  // key: remount when jumping between stations
  if (station) return <StationScreen key={station.id} meta={station} />;

  return <Home />;
}

export default App;
