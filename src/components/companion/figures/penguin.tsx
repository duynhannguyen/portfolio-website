import { HANGING_ARMS } from "./figure";
import type { CompanionFigure } from "./figure";
import "./penguin.css";

export const PENGUIN_FIGURE: CompanionFigure = {
  ...HANGING_ARMS,
  acts: [
    { name: "waddle", ms: 5600 },
    { name: "fish", ms: 6000 },
    { name: "slide", ms: 5600 },
    { name: "snow", ms: 7500 },
  ],
  behind: null,
  shell: (
    <>
      <path
        className="companion__skin"
        d="M37 58c0-30 19-44 43-44s43 14 43 44c0 26-18 40-43 40S37 84 37 58z"
      />
      <path
        fill="#FFFFFF"
        stroke="none"
        d="M80 46C73 31 45 34 45 60c0 21 16 34 35 34s35-13 35-34c0-26-28-29-35-14z"
      />
      <ellipse className="companion__cheek" cx="54" cy="80" rx="6" ry="3.5" />
      <ellipse className="companion__cheek" cx="106" cy="80" rx="6" ry="3.5" />
      <path fill="#F0A63C" d="M69 74q11-6 22 0-3 11-11 13-8-2-11-13z" />
    </>
  ),
  body: (
    <>
      <path fill="#F0A63C" d="M46 137c0-8 26-8 28 0zM86 137c2-8 28-8 28 0z" />
      <path className="companion__skin" d="M50 92h60c12 22 8 40-30 40S38 114 50 92z" />
      <path fill="#FFFFFF" stroke="none" d="M58 100h44c6 18 0 30-22 30s-28-12-22-30z" />
      <path fill="#E08A70" d="M46 93q34 14 68 0v11q-34 16-68 0z" />
      <path className="companion__stitches" d="M53 101q27 11 54 0" />
    </>
  ),
  face: (
    <>
      <g className="companion__bit penguin-mouthful">
        <path fill="#85CED1" d="M75 78c-4-9-3-17 2-21l-6-9 9 4 9-4-6 9c5 4 6 12 2 21z" />
        <path fill="#F0A63C" d="M67 76q13 7 26 0-3 14-13 16-10-2-13-16z" />
      </g>
      <path
        className="companion__bit penguin-snow-cap"
        fill="#FFFFFF"
        d="M46 34c-4-8 4-14 10-12 4-12 18-14 24-8 6-6 20-4 24 8 6-2 14 4 10 12-8 6-14 0-20 3-8 4-14-2-20 1-8 2-20 4-28-4z"
      />
    </>
  ),
  hideout: (
    <path
      fill="#FFFFFF"
      d="M6 138c4-14 14-14 20-18 6-14 20-16 30-10 8-8 34-8 46 0 12-4 24 0 28 12 8 2 20 6 24 16z"
    />
  ),
  scene: (
    <>
      <g className="companion__bit penguin-fish">
        <path fill="#85CED1" d="M62 60c8-12 26-12 34 0l12-8-3 8 3 8-12-8c-8 12-26 12-34 0z" />
        <circle fill="#16272C" stroke="none" cx="71" cy="58" r="2.5" />
      </g>
      <path
        className="companion__bit penguin-spray"
        stroke="#236B70"
        d="M118 134h18M126 125h20M122 115h12"
      />
      <g className="penguin-flakes">
        <circle className="companion__bit" cx="28" cy="0" r="4" />
        <circle className="companion__bit" cx="58" cy="0" r="5" />
        <circle className="companion__bit" cx="84" cy="0" r="4" />
        <circle className="companion__bit" cx="110" cy="0" r="5" />
        <circle className="companion__bit" cx="138" cy="0" r="4" />
      </g>
    </>
  ),
  eyes: { left: 62, right: 98, y: 60 },
  style: {
    "--companion-skin": "#4F7484",
    "--companion-skin-deep": "#E79A8B",
    "--companion-lids": "#FFFFFF",
    "--companion-drop": "34px",
  },
};
