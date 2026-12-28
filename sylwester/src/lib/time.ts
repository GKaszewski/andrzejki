export const MONTHS = [
  "Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec",
  "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień",
] as const;

/** "w styczniu", "we wrześniu" … */
export const MONTHS_IN = [
  "w styczniu", "w lutym", "w marcu", "w kwietniu", "w maju", "w czerwcu",
  "w lipcu", "w sierpniu", "we wrześniu", "w październiku", "w listopadzie", "w grudniu",
] as const;

export const NEW_YEAR = 2027;

/** Midnight in the guest's own timezone. */
export const midnight = () => new Date(NEW_YEAR, 0, 1, 0, 0, 0, 0);

export const formatCountdown = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => n.toString().padStart(2, "0");
  return h > 23 ? `${Math.floor(h / 24)} d ${pad(h % 24)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}:${pad(s)}`;
};
