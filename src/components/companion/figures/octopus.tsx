import { HANGING_ARMS, limb } from "./figure";
import type { CompanionFigure } from "./figure";
import "./octopus.css";

export const OCTOPUS_FIGURE: CompanionFigure = {
  ...HANGING_ARMS,
  acts: [
    { name: "juggle", ms: 6600 },
    { name: "camouflage", ms: 7000 },
    { name: "jet", ms: 5200 },
    { name: "jar", ms: 7000 },
  ],
  behind: (
    <>
      <g className="octopus-tentacle octopus-tentacle--left">{limb("M58 118c-4 14-20 18-34 12")}</g>
      <g className="octopus-tentacle octopus-tentacle--right">{limb("M102 118c4 14 20 18 34 12")}</g>
    </>
  ),
  shell: (
    <>
      <path
        className="companion__skin"
        d="M35 62C33 30 54 9 80 9s47 21 45 53c-1 23-18 36-45 36S36 85 35 62z"
      />
      <path
        className="companion__patch"
        stroke="none"
        d="M58 24a5 4 0 1 0 .1 0zM74 17a3.500 3 0 1 0 .1 0zM47 38a3.500 3 0 1 0 .1 0z"
      />
      <path d="M71 84q9 8 18 0" />
      <ellipse className="companion__cheek" cx="49" cy="80" rx="6" ry="3.5" />
      <ellipse className="companion__cheek" cx="111" cy="80" rx="6" ry="3.5" />
    </>
  ),
  body: (
    <>
      {limb("M70 116c0 12-6 16-14 17")}
      {limb("M90 116c0 12 6 16 14 17")}
      <path className="companion__skin" d="M48 92h64c4 18-10 30-32 30S44 110 48 92z" />
      <path className="octopus-scarf" fill="#F0CB74" d="M46 93q34 14 68 0v11q-34 16-68 0z" />
      <path className="companion__stitches" d="M53 101q27 11 54 0" />
    </>
  ),
  hideout: (
    <g className="octopus-ink">
      <path d="M12 138c-10-12 2-24 14-20 2-12 20-14 26-4 8-8 20-8 28 0 8-8 20-8 28 0 6-10 24-8 26 4 12-4 24 8 14 20z" />
      <circle cx="18" cy="98" r="6" />
      <circle cx="142" cy="96" r="7" />
      <circle cx="130" cy="78" r="4" />
    </g>
  ),
  scene: (
    <>
      {/* The stack it keeps in the air: a page, an API and a database. */}
      <g className="companion__bit octopus-stack">
        <g className="octopus-toss">
          <rect fill="#FAF7F0" x="68" y="52" width="24" height="19" rx="3" />
          <path d="M68 58h24" />
        </g>
        <g className="octopus-toss">
          <circle fill="#E08A70" cx="80" cy="61" r="12" />
          <path stroke="#FAF7F0" d="M77 55q-4 0-3 3t-2 3q3 0 2 3t3 3M83 55q4 0 3 3t2 3q-3 0-2 3t-3 3" strokeWidth="2.5" />
        </g>
        <g className="octopus-toss">
          <path fill="#85CED1" d="M70 54v15c0 5 20 5 20 0V54z" />
          <ellipse fill="#85CED1" cx="80" cy="54" rx="10" ry="4" />
          <path d="M70 62c0 5 20 5 20 0" strokeWidth="2.5" />
        </g>
      </g>
      <g className="octopus-ink octopus-squirt">
        <circle className="companion__bit" cx="66" cy="132" r="9" />
        <circle className="companion__bit" cx="94" cy="132" r="9" />
        <circle className="companion__bit" cx="80" cy="134" r="12" />
      </g>
      <g className="companion__bit octopus-jar">
        <rect className="octopus-glass" x="22" y="26" width="116" height="112" rx="16" />
        <path stroke="#FFFFFF" d="M34 46v44M34 102v8" strokeWidth="5" />
        <g className="octopus-lid">
          <rect fill="#E08A70" x="30" y="12" width="100" height="16" rx="5" />
          <path d="M46 17v6M63 17v6M80 17v6M97 17v6M114 17v6" strokeWidth="2.5" />
        </g>
      </g>
    </>
  ),
  eyes: { left: 61, right: 99, y: 62 },
  style: { "--companion-skin": "#BFA8DC", "--companion-skin-deep": "#8263AE" },
};
