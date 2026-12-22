import type { CSSProperties, ReactNode } from "react";

/** One thing a companion does while idle; its own CSS file animates it over `ms`. */
export type CompanionAct = { readonly name: string; readonly ms: number };

/** Mending the stitching: the one act they all share, played on request on About Me. */
export const STITCH_ACT: CompanionAct = { name: "stitch", ms: 5000 };

/**
 * The drawing and the habits of one companion. The slots are on a shared rig, so
 * Companion.css gives all of them the same moods; the acts belong to one companion only.
 * Arms turn at (40,104) and (120,104) in the 160x140 viewBox.
 */
export type CompanionFigure = {
  /** Its own idle acts, in order. The first one also introduces it in the picker. */
  acts: readonly CompanionAct[];
  /** Resting arms: the crab holds its claws up, the others let their arms hang. */
  arms: "up" | "down";
  /** Behind the body: legs or a tail. */
  behind: ReactNode;
  /** The part that drops when it hides: the crab's shell, or a head that ducks. */
  shell: ReactNode;
  body: ReactNode;
  leftArm: ReactNode;
  rightArm: ReactNode;
  /** The needle's path and the thread's path, held in the right hand to mend its stitching. */
  needle: string;
  thread: string;
  /** On top of the arms. */
  front?: ReactNode;
  /** On top of the eyes; moves with the head. */
  face?: ReactNode;
  /** In front of the head; moves with the whole figure. */
  reach?: ReactNode;
  /** What it hides behind. */
  hideout?: ReactNode;
  /** Things around it, which do not move with it. */
  scene?: ReactNode;
  eyes: { left: number; right: number; y: number };
  style: CSSProperties & Record<`--${string}`, string>;
};

/** A stroke with an ink outline, for tails, tentacles and arms. */
export const limb = (d: string, width = 15) => (
  <>
    <path d={d} strokeWidth={width} />
    <path className="companion__limb-fill" d={d} strokeWidth={width - 6} />
  </>
);

/** Arms and needle of the companions that sit upright. */
export const HANGING_ARMS = {
  arms: "down",
  leftArm: (
    <path className="companion__skin" d="M50 99C36 100 26 112 25 124c0 9 15 10 18 2 2-7 8-10 15-13 8-5 1-15-8-14z" />
  ),
  rightArm: (
    <path className="companion__skin" d="M110 99c14 1 24 13 25 25 0 9-15 10-18 2-2-7-8-10-15-13-8-5-1-15 8-14z" />
  ),
  needle: "M124 122L100 106",
  thread: "M124 122c14 6 20-6 14-16",
} as const;
