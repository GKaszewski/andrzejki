import type { ComponentType } from "react";
import type { StationId } from "@/data/stations";
import type { StationProps } from "./types";
import { Japonia } from "./japonia";
import { Brazylia } from "./brazylia";
import { Dania } from "./dania";
import { Grecja } from "./grecja";
import { Ekwador } from "./ekwador";
import { Kolumbia } from "./kolumbia";
import { Szkocja } from "./szkocja";
import { Filipiny } from "./filipiny";
import { Polska } from "./polska";
import { Rumunia } from "./rumunia";
import { Czechy } from "./czechy";
import { Bulgaria } from "./bulgaria";

export const STATION_COMPONENTS: Record<StationId, ComponentType<StationProps>> = {
  japonia: Japonia,
  brazylia: Brazylia,
  dania: Dania,
  grecja: Grecja,
  ekwador: Ekwador,
  kolumbia: Kolumbia,
  szkocja: Szkocja,
  filipiny: Filipiny,
  polska: Polska,
  rumunia: Rumunia,
  czechy: Czechy,
  bulgaria: Bulgaria,
};
