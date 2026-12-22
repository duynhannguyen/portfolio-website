import { useEffect, useState } from "react";
import type { CompanionAct } from "./figures/figure";

const FIRST_REST_MS = 1500;
/** The companion sits still between two acts, so it never competes with the text for long. */
const REST_MS = 4000;

/** Steps through `acts`, with a rest (null) before each one, while `active`. */
export const useIdleAct = (acts: readonly CompanionAct[], active: boolean): CompanionAct | null => {
  const [act, setAct] = useState<CompanionAct | null>(null);

  useEffect(() => {
    if (!active) return;
    let timer: number;
    const perform = (index: number) => {
      const next = acts[index % acts.length];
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
  }, [acts, active]);

  return active ? act : null;
};
