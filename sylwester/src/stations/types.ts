import type { Rng } from "@/lib/random";
import type { StationResult } from "@/lib/storage";

export type Outcome = Omit<StationResult, "at">;

export interface StationProps {
  /** Seeded per guest + station: fate is fixed once and for all. */
  rng: Rng;
  onDone: (outcome: Outcome) => void;
}
