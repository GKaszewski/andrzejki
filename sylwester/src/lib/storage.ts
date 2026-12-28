import { useSyncExternalStore } from "react";
import type { StationId } from "@/data/stations";

export interface StationResult {
  emoji: string;
  headline: string;
  text: string;
  at: number;
}

export interface FinaleResult {
  eaten: boolean[];
  at: number;
}

export interface State {
  seed: string;
  results: Partial<Record<StationId, StationResult>>;
  finale?: FinaleResult;
}

const KEY = "sylwester-2026";
const EVENT = "sylwester-state";

const fresh = (): State => ({
  seed: Math.random().toString(36).slice(2) + Date.now().toString(36),
  results: {},
});

let cache: State | null = null;

const read = (): State => {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      cache = JSON.parse(raw) as State;
      return cache;
    }
  } catch {
    /* corrupted storage – start over */
  }
  cache = fresh();
  localStorage.setItem(KEY, JSON.stringify(cache));
  return cache;
};

const write = (state: State) => {
  cache = state;
  localStorage.setItem(KEY, JSON.stringify(state));
  window.dispatchEvent(new Event(EVENT));
};

const subscribe = (cb: () => void) => {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
};

export const useAppState = () => useSyncExternalStore(subscribe, read);

export const getState = read;

export const saveResult = (id: StationId, result: Omit<StationResult, "at">) => {
  const state = read();
  write({ ...state, results: { ...state.results, [id]: { ...result, at: Date.now() } } });
};

export const saveFinale = (eaten: boolean[]) => {
  write({ ...read(), finale: { eaten, at: Date.now() } });
};

export const resetAll = () => write(fresh());
