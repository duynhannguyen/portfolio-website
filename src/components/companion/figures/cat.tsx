import { HANGING_ARMS, limb } from "./figure";
import type { CompanionFigure } from "./figure";
import "./cat.css";

export const CAT_FIGURE: CompanionFigure = {
  ...HANGING_ARMS,
  acts: [
    { name: "groom", ms: 6000 },
    { name: "yarn", ms: 7500 },
    { name: "mug", ms: 8000 },
    { name: "hunt", ms: 7000 },
  ],
  behind: (
    <g className="companion__tail">
      {limb("M52 124c-30 6-42-14-34-38")}
    </g>
  ),
  shell: (
    <>
      <path
        className="companion__skin"
        d="M33 62L35 14 60 29c13-4 27-4 40 0l25-15 2 48c1 22-19 35-47 35S32 84 33 62z"
      />
      <path fill="#E79A8B" stroke="none" d="M42 39l1-13 11 7zM118 39l-1-13-11 7z" />
      <path className="companion__markings" d="M80 30v12M69 32v8M91 32v8" />
      <path d="M32 76l-14-3M34 85l-13 4M128 76l14-3M126 85l13 4" strokeWidth="2.5" />
      <ellipse fill="#FAF1E2" stroke="none" cx="80" cy="83" rx="15" ry="9" />
      <path fill="#C4685A" d="M77 77h6l-3 3z" />
      <path d="M71 85q4.500 4 9 0q4.500 4 9 0" />
    </>
  ),
  body: (
    <>
      <path className="companion__skin" d="M50 92h60c10 24 8 38-2 44H52c-10-6-12-20-2-44z" />
      <path fill="#85CED1" d="M48 94h64l-32 32z" />
      <path className="companion__stitches" d="M60 101l20 18 20-18" />
    </>
  ),
  face: (
    <path
      className="companion__bit cat-tongue"
      fill="#E58F8B"
      d="M80 86h10v6a5 5 0 0 1-10 0z"
      strokeWidth="2.5"
    />
  ),
  reach: (
    <g className="companion__bit cat-paw">
      {limb("M114 128C128 114 124 98 104 92", 21)}
      <path d="M98 89l5 1M98 95l5 0" strokeWidth="2.5" />
    </g>
  ),
  hideout: (
    <>
      <path fill="#D8AE78" d="M26 104h108v34H26z" />
      <path fill="#E6C595" d="M26 104l-14 13 10 3 12-16zM134 104l14 13-10 3-12-16z" />
      <path d="M70 104v13h20v-13" strokeWidth="2.5" />
    </>
  ),
  scene: (
    <>
      <g className="companion__bit cat-yarn">
        <path stroke="#A8557A" d="M134 134q10 5 14-2t10-1" />
        <circle fill="#E3A3BC" cx="126" cy="124" r="13" />
        <path
          stroke="#A8557A"
          d="M115 121q10-9 20-5M114 126q12-10 24-4M117 132q10-10 21-5M119 114q-3 8 3 9M130 126q6 3 2 9"
          strokeWidth="2"
        />
      </g>
      <g className="companion__bit cat-mug">
        <path d="M155 113c11-2 11 14 0 12" />
        <path fill="#FAF7F0" d="M137 107h19v23a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4z" />
        <path stroke="#236B70" d="M139 117h15" />
        <path className="cat-steam" stroke="#236B70" d="M143 101q-3-4 0-8M151 101q3-4 0-8" strokeWidth="2.5" />
      </g>
      <circle className="companion__bit cat-laser" cx="80" cy="131" r="6" />
    </>
  ),
  eyes: { left: 60, right: 100, y: 62 },
  style: {
    "--companion-skin": "#EDB76F",
    "--companion-skin-deep": "#B9742F",
    "--companion-drop": "28px",
  },
};
