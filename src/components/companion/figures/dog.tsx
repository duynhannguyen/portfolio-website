import { HANGING_ARMS, limb } from "./figure";
import type { CompanionFigure } from "./figure";
import "./dog.css";

export const DOG_FIGURE: CompanionFigure = {
  ...HANGING_ARMS,
  acts: [
    { name: "fetch", ms: 6000 },
    { name: "scratch", ms: 4200 },
    { name: "dig", ms: 7500 },
    { name: "shake", ms: 4600 },
  ],
  behind: (
    <g className="companion__tail">
      {limb("M50 122c-18 0-28-10-28-28")}
    </g>
  ),
  shell: (
    <>
      <path
        className="companion__skin"
        d="M36 56c0-28 20-40 44-40s44 12 44 40c0 27-18 42-44 42S36 83 36 56z"
      />
      <path
        className="companion__patch"
        stroke="none"
        d="M88 18c22 3 34 17 34 38 0 9-3 17-7 23-18 0-29-10-29-26 0-14 0-26 2-35z"
      />
      <path
        className="companion__patch dog-ear dog-ear--left"
        d="M48 24C28 20 16 38 17 62c1 18 18 20 22 4 2-12 2-28 9-42z"
      />
      <path
        className="companion__patch dog-ear dog-ear--right"
        d="M112 24c20-4 32 14 31 38-1 18-18 20-22 4-2-12-2-28-9-42z"
      />
      <ellipse fill="#FFFFFF" stroke="none" cx="80" cy="82" rx="21" ry="13" />
      <path className="dog-tongue" fill="#E58F8B" d="M75 88h10v4a5 5 0 0 1-10 0z" strokeWidth="2.5" />
      <path d="M80 79v7M69 85q5.500 5 11 1q5.500 4 11-1" />
      <ellipse className="dog-nose" fill="#16272C" cx="80" cy="75" rx="6" ry="4" />
    </>
  ),
  body: (
    <>
      <path className="companion__skin" d="M50 92h60c10 24 8 38-2 44H52c-10-6-12-20-2-44z" />
      <path fill="#E08A70" d="M48 94h64l-32 32z" />
      <path className="companion__stitches" d="M60 101l20 18 20-18" />
    </>
  ),
  face: (
    <>
      <g className="companion__bit dog-caught">
        <circle fill="#C9D65A" cx="80" cy="91" r="11" />
        <path stroke="#FAF7F0" d="M72 86q8 5 16 0" strokeWidth="2.5" />
      </g>
      <path
        className="companion__bit dog-bone"
        fill="#FFFFFF"
        d="M58 86a6 6 0 1 0-8 5 6 6 0 1 0 8 6h44a6 6 0 1 0 8-6 6 6 0 1 0-8-5z"
      />
    </>
  ),
  reach: <g className="companion__bit dog-hind-leg">{limb("M112 130C140 132 152 106 138 80", 21)}</g>,
  hideout: (
    <>
      <path className="companion__skin" d="M40 138l6-42a13 13 0 0 1 26 4l-6 38z" />
      <path className="companion__skin" d="M120 138l-5-24a13 13 0 0 0-26 5l5 19z" />
      <path d="M55 92l-1 6M64 93l-1 6M97 111l1 6M106 109l1 6" strokeWidth="2.5" />
    </>
  ),
  scene: (
    <>
      <g className="companion__bit dog-ball">
        <circle fill="#C9D65A" cx="80" cy="91" r="11" />
        <path stroke="#FAF7F0" d="M72 86q8 5 16 0" strokeWidth="2.5" />
      </g>
      <ellipse className="companion__bit dog-hole" cx="80" cy="136" rx="34" ry="5" />
      <g className="dog-dirt">
        <circle className="companion__bit" cx="56" cy="130" r="5" />
        <circle className="companion__bit" cx="104" cy="130" r="5" />
        <circle className="companion__bit" cx="62" cy="132" r="4" />
        <circle className="companion__bit" cx="98" cy="132" r="4" />
      </g>
      <g className="dog-drops">
        <path className="companion__bit" d="M30 40q-6 8 0 12q6-4 0-12z" />
        <path className="companion__bit" d="M130 40q-6 8 0 12q6-4 0-12z" />
        <path className="companion__bit" d="M52 14q-6 8 0 12q6-4 0-12z" />
        <path className="companion__bit" d="M108 14q-6 8 0 12q6-4 0-12z" />
        <path className="companion__bit" d="M34 96q-6 8 0 12q6-4 0-12z" />
        <path className="companion__bit" d="M126 96q-6 8 0 12q6-4 0-12z" />
      </g>
    </>
  ),
  eyes: { left: 61, right: 99, y: 56 },
  style: { "--companion-skin": "#F6E8CF", "--companion-skin-deep": "#A86F3E" },
};
