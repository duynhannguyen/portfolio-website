// First, so that the figures' own styles come after the rig's.
import "./Companion.css";
import type { CSSProperties } from "react";
import type { CompanionId } from "../../constants/constants";
import { useCompanion } from "../../hooks/useCompanion";
import { useIsDark } from "../../hooks/useIsDark";
import { COMPANION_FIGURES } from "./figures";
import type { CompanionAct } from "./figures/figure";
import { useIdleAct } from "./useIdleAct";

/**
 * idle: goes through its own acts, and sleeps in the dark theme. watch: follows the Welcome
 * tide, jumps when it hits the wall, and cheers. wave: greets in its own way. hide: goes
 * behind its own hideout. duck: a quick dip down and back. glance: looks down at what it
 * stands on. type: holds its hands over a small keyboard; `tap` makes it hit a key.
 * still: only sits, awake in both themes, as in the companion picker.
 */
export type CompanionMood =
  | "idle"
  | "watch"
  | "wave"
  | "hide"
  | "duck"
  | "glance"
  | "type"
  | "still";

type CompanionProps = {
  /** Which companion to draw; by default the one the visitor chose. */
  who?: CompanionId;
  mood?: CompanionMood;
  className?: string;
  /** Makes an idle or still companion do this one act now, in place of its usual round. */
  act?: CompanionAct;
  /** The hand that hits a key in the type mood; each change of hand is one tap. */
  tap?: "left" | "right";
  /** Length of a duck or glance; the caller ends the mood after it. */
  reactionMs?: number;
};

/**
 * The portfolio's mascot. The default is a hermit crab, which changes shells as it grows;
 * the visitor can choose another (see figures/). Each one has some stitching on it, from
 * Nhan's years in garment technology. Decorative: the text beside it carries the meaning.
 * Every state is static CSS; motion only leads into it.
 */
const Companion = ({
  who,
  mood = "idle",
  className = "",
  act: askedAct,
  tap,
  reactionMs,
}: CompanionProps) => {
  const { companion } = useCompanion();
  const isAsleep = useIsDark() && mood === "idle";
  const id = who ?? companion;
  const figure = COMPANION_FIGURES[id];
  const { left, right, y } = figure.eyes;
  const ownAct = useIdleAct(figure.acts, mood === "idle" && !askedAct && !isAsleep);
  const act = isAsleep ? null : askedAct ?? ownAct;
  const actMs = reactionMs ?? act?.ms;

  const shell = <g className="companion__shell">{figure.shell}</g>;
  const body = (
    <g className="companion__body">
      {figure.body}
      <g className="companion__keyboard">
        <rect x="20" y="119" width="120" height="19" rx="5" />
        <path className="companion__keys" d="M30 125h104M38 132h88" />
      </g>
      <g className="companion__claw companion__claw--left">
        <g className="companion__arm companion__arm--left">{figure.leftArm}</g>
      </g>
      <g className="companion__claw companion__claw--right">
        <g className="companion__arm companion__arm--right">{figure.rightArm}</g>
        <path className="companion__thread" d={figure.thread} />
        <path className="companion__needle" d={figure.needle} />
      </g>
      {figure.front}
    </g>
  );
  // The crab sits in front of its shell; the others' heads are in front of the body.
  const isShellBehind = figure.arms === "up";

  return (
    <svg
      className={`companion ${className}`.trim()}
      data-companion={id}
      data-arms={figure.arms}
      data-mood={mood}
      data-act={act?.name}
      data-tap={tap}
      style={{ ...figure.style, ...(actMs && { "--act-ms": `${actMs}ms` }) } as CSSProperties}
      viewBox="0 0 160 140"
      aria-hidden="true"
      focusable="false"
    >
      <g className="companion__figure">
        <g className="companion__legs">{figure.behind}</g>
        {isShellBehind && shell}
        {body}
        <g className="companion__head">
          {!isShellBehind && shell}
          <g className="companion__eyes">
            <circle className="companion__eyeball" cx={left} cy={y} r="10" />
            <circle className="companion__eyeball" cx={right} cy={y} r="10" />
            <g className="companion__pupils">
              <circle cx={left + 1} cy={y + 1} r="5" />
              <circle cx={right - 1} cy={y + 1} r="5" />
            </g>
            <g className="companion__closed">
              <circle cx={left} cy={y} r="10" />
              <circle cx={right} cy={y} r="10" />
              <path d={`M${left - 7} ${y + 1}q7 6 14 0M${right - 7} ${y + 1}q7 6 14 0`} />
            </g>
          </g>
          {figure.face}
        </g>
        {figure.reach}
        <g className="companion__hideout">{figure.hideout}</g>
      </g>
      {figure.scene}
      <path className="companion__snore" d="M142 28h11l-11 12h11M158 6h9l-9 10h9" />
    </svg>
  );
};

export default Companion;
