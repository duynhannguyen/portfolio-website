import { useEffect, useState } from "react";

/** What an idle crab does, in order, and for how long. HermitCrab.css animates each one. */
export const IDLE_ACTS = [
  { name: "look", ms: 9000 },
  { name: "bubbles", ms: 4500 },
  { name: "peek", ms: 5000 },
  { name: "stitch", ms: 5000 },
] as const;

export type IdleAct = (typeof IDLE_ACTS)[number];

const FIRST_REST_MS = 1500;
/** The crab sits still between two acts, so it never competes with the text for long. */
const REST_MS = 4000;

/** Steps through the acts, with a rest (null) before each one, while `active`. */
export const useIdleAct = (active: boolean): IdleAct | null => {
  const [act, setAct] = useState<IdleAct | null>(null);

  useEffect(() => {
    if (!active) return;
    let timer: number;
    const perform = (index: number) => {
      const next = IDLE_ACTS[index % IDLE_ACTS.length];
      setAct(next);
      timer = window.setTimeout(() => {
        setAct(null);
        timer = window.setTimeout(() => perform(index + 1), REST_MS);
      }, next.ms);
    };
    timer = window.setTimeout(() => perform(0), FIRST_REST_MS);
    return () => {
      window.clearTimeout(timer);
      setAct(null);
    };
  }, [active]);

  return active ? act : null;
};
