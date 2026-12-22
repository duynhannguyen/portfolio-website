import { useSyncExternalStore } from "react";
import { COMPANION_LIST, COMPANION_STORAGE_KEY, DEFAULT_COMPANION } from "../constants/constants";
import type { CompanionId } from "../constants/constants";

const isCompanionId = (value: unknown): value is CompanionId =>
  COMPANION_LIST.some(({ id }) => id === value);

const readStored = (): CompanionId => {
  try {
    const stored = window.localStorage.getItem(COMPANION_STORAGE_KEY);
    return isCompanionId(stored) ? stored : DEFAULT_COMPANION;
  } catch {
    return DEFAULT_COMPANION;
  }
};

/** One choice for the whole page, kept outside React so every companion follows it. */
let chosen = readStored();
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

const setCompanion = (id: CompanionId) => {
  chosen = id;
  try {
    window.localStorage.setItem(COMPANION_STORAGE_KEY, id);
  } catch {
    // Storage may be blocked; the choice still applies for this session.
  }
  listeners.forEach((listener) => listener());
};

export const useCompanion = () => ({
  companion: useSyncExternalStore(subscribe, () => chosen),
  setCompanion,
});
