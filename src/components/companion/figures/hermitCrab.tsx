import type { CompanionFigure } from "./figure";
import "./hermitCrab.css";

export const HERMIT_CRAB_FIGURE: CompanionFigure = {
  acts: [
    { name: "sidewalk", ms: 5600 },
    { name: "bubbles", ms: 4500 },
    { name: "reshell", ms: 7500 },
    { name: "peek", ms: 5000 },
  ],
  arms: "up",
  behind: (
    <>
      {/* The soft back that its shell covers. */}
      <path className="companion__skin" d="M52 96c-4-30 10-44 28-44s32 14 28 44z" />
      <path className="companion__markings" d="M62 74q18-9 36 0M58 86q22-9 44 0" />
      <g className="companion__bit crab-new-shell">
        <path fill="#F0CB74" d="M32 96C38 62 62 20 82 6c18 16 40 56 46 90z" />
        <path d="M66 26q16 11 33 1M54 47q26 15 57 2M42 72q38 18 78 1" />
      </g>
      <path className="companion__crab-legs crab-step" d="M48 118l-14 12M98 124l8 12" />
      <path className="companion__crab-legs crab-step crab-step--late" d="M62 124l-8 12M112 118l14 12" />
    </>
  ),
  shell: (
    <>
      <path fill="#85CED1" d="M30 94C24 44 54 12 90 14c34 2 52 34 44 80z" />
      <path d="M78 55c-11-1-16-11-12-20 5-10 20-12 28-4 7 8 4 20-5 22-8 1-12-7-7-12" />
      <path className="companion__stitches" d="M42 84c-2-26 8-46 24-56M122 84c2-20-2-38-14-50" />
      <path className="companion__opening" d="M42 94c0-34 76-34 80 0z" />
    </>
  ),
  body: (
    <>
      <path className="companion__stalks" d="M66 88l-4-18M94 88l4-18" />
      <ellipse className="companion__skin" cx="80" cy="104" rx="42" ry="23" />
    </>
  ),
  leftArm: (
    <path
      className="companion__skin"
      d="M40 104c-16 2-26-6-26-18 0-10 8-16 16-14l-4 11 12-4c6 8 6 16 2 25z"
    />
  ),
  rightArm: (
    <path
      className="companion__skin"
      d="M120 104c16 2 26-6 26-18 0-10-8-16-16-14l4 11-12-4c-6 8-6 16-2 25z"
    />
  ),
  needle: "M139 78L114 56",
  thread: "M139 78c12 6 14 18 6 26",
  front: (
    <>
      <path d="M71 106q9 8 18 0" />
      <ellipse className="companion__cheek" cx="54" cy="105" rx="6" ry="3.5" />
      <ellipse className="companion__cheek" cx="106" cy="105" rx="6" ry="3.5" />
    </>
  ),
  scene: (
    <g className="crab-bubbles">
      <circle className="companion__bit" cx="92" cy="104" r="5" />
      <circle className="companion__bit" cx="100" cy="100" r="7" />
      <circle className="companion__bit" cx="90" cy="98" r="4" />
      <circle className="companion__bit" cx="104" cy="104" r="5" />
    </g>
  ),
  eyes: { left: 62, right: 98, y: 68 },
  style: {
    "--companion-skin": "#E8B4A0",
    "--companion-skin-deep": "#C97F66",
    "--companion-eyes-drop": "50px",
  },
};
