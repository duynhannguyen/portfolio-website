import type { CSSProperties } from "react";
import { IDLE_ACTS, useIdleAct } from "./useIdleAct";
import type { IdleAct } from "./useIdleAct";
import "./HermitCrab.css";

/**
 * idle: glances about, and sleeps in the dark theme. watch: follows the Welcome tide,
 * jumps when it hits the wall, and cheers. wave: greets. hide: stays in its shell.
 * duck: a quick dip into the shell and back. glance: looks down at what it stands on.
 * type: taps on a small keyboard for as long as the mood lasts.
 */
export type CrabMood = "idle" | "watch" | "wave" | "hide" | "duck" | "glance" | "type";

type HermitCrabProps = {
  mood?: CrabMood;
  className?: string;
  /** Makes an idle crab do this one act now, in place of its usual round. */
  act?: IdleAct["name"];
  /** Length of a duck or glance; the caller ends the mood after it. */
  reactionMs?: number;
};

/**
 * The portfolio's mascot, a hermit crab: it changes shells as it grows, and the stitching
 * on this one is from Nhan's years in garment technology. Decorative: the text beside it
 * carries the meaning. Every state is static CSS; motion only leads into it.
 */
const HermitCrab = ({ mood = "idle", className = "", act: askedAct, reactionMs }: HermitCrabProps) => {
  const ownAct = useIdleAct(mood === "idle" && !askedAct);
  const act = askedAct ? IDLE_ACTS.find(({ name }) => name === askedAct) : ownAct;
  const actMs = reactionMs ?? act?.ms;

  return (
    <svg
      className={`hermit-crab ${className}`.trim()}
      data-mood={mood}
      data-act={act?.name}
      style={actMs ? ({ "--act-ms": `${actMs}ms` } as CSSProperties) : undefined}
      viewBox="0 0 160 140"
      aria-hidden="true"
      focusable="false"
    >
      <g className="hermit-crab__figure">
        <path
          className="hermit-crab__legs"
          d="M48 118l-14 12M62 124l-8 12M98 124l8 12M112 118l14 12"
        />
        <g className="hermit-crab__shell">
          <path className="hermit-crab__dome" d="M30 94C24 44 54 12 90 14c34 2 52 34 44 80z" />
          <path d="M78 55c-11-1-16-11-12-20 5-10 20-12 28-4 7 8 4 20-5 22-8 1-12-7-7-12" />
          <path
            className="hermit-crab__stitches"
            d="M42 84c-2-26 8-46 24-56M122 84c2-20-2-38-14-50"
          />
          <path className="hermit-crab__opening" d="M42 94c0-34 76-34 80 0z" />
        </g>
        <g className="hermit-crab__body">
          <path className="hermit-crab__stalks" d="M66 88l-4-18M94 88l4-18" />
          <ellipse className="hermit-crab__skin" cx="80" cy="104" rx="42" ry="23" />
          <g className="hermit-crab__keyboard">
            <rect x="20" y="119" width="120" height="19" rx="5" />
            <path className="hermit-crab__keys" d="M30 125h104M38 132h88" />
          </g>
          <path
            className="hermit-crab__skin hermit-crab__claw hermit-crab__claw--left"
            d="M40 104c-16 2-26-6-26-18 0-10 8-16 16-14l-4 11 12-4c6 8 6 16 2 25z"
          />
          <g className="hermit-crab__claw hermit-crab__claw--right">
            <path
              className="hermit-crab__skin"
              d="M120 104c16 2 26-6 26-18 0-10-8-16-16-14l4 11-12-4c-6 8-6 16-2 25z"
            />
            <path className="hermit-crab__thread" d="M139 78c12 6 14 18 6 26" />
            <path className="hermit-crab__needle" d="M139 78L114 56" />
          </g>
          <path d="M71 106q9 8 18 0" />
          <ellipse className="hermit-crab__cheek" cx="54" cy="105" rx="6" ry="3.5" />
          <ellipse className="hermit-crab__cheek" cx="106" cy="105" rx="6" ry="3.5" />
        </g>
        <g className="hermit-crab__eyes">
          <circle className="hermit-crab__eyeball" cx="62" cy="68" r="10" />
          <circle className="hermit-crab__eyeball" cx="98" cy="68" r="10" />
          <g className="hermit-crab__pupils">
            <circle cx="63" cy="69" r="5" />
            <circle cx="97" cy="69" r="5" />
          </g>
          <path className="hermit-crab__lids" d="M55 69q7 6 14 0M91 69q7 6 14 0" />
        </g>
      </g>
      <g className="hermit-crab__bubbles">
        <circle cx="92" cy="104" r="5" />
        <circle cx="100" cy="100" r="7" />
        <circle cx="90" cy="98" r="4" />
        <circle cx="104" cy="104" r="5" />
      </g>
      <path className="hermit-crab__snore" d="M142 28h11l-11 12h11M158 6h9l-9 10h9" />
    </svg>
  );
};

export default HermitCrab;
