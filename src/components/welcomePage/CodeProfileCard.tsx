import { MY_LIFE_CODE_DATA, WELCOME_COPY } from "../../constants/constants";
import CodeLines from "../codeCard/CodeLines";
import {
  keyword,
  property,
  punctuation,
  string,
  type CodeLine,
} from "../codeCard/codeTokens";
import "../../styles/codeCard.css";
import "./CodeProfileCard.css";

const field = (key: string, value: string): CodeLine => [
  punctuation("  "),
  property(key),
  punctuation(": "),
  string(`"${value}"`),
  punctuation(","),
];

const variableName = WELCOME_COPY.codeCardFilename.replace(/\.ts$/, "");

/** The snippet is derived from MY_LIFE_CODE_DATA so the card cannot drift from it. */
const CODE_LINES: readonly CodeLine[] = [
  [keyword("const"), punctuation(` ${variableName} = {`)],
  field("name", MY_LIFE_CODE_DATA.name),
  field("role", MY_LIFE_CODE_DATA.role),
  field("experience", MY_LIFE_CODE_DATA.experience),
  field("location", MY_LIFE_CODE_DATA.location),
  [punctuation("  "), property("coreStack"), punctuation(": [")],
  ...MY_LIFE_CODE_DATA.coreStack.map(
    (item): CodeLine => [punctuation("    "), string(`"${item}"`), punctuation(",")]
  ),
  [punctuation("  ],")],
  field("status", MY_LIFE_CODE_DATA.status),
  [punctuation("} "), keyword("as const"), punctuation(";")],
];

const CodeProfileCard = () => (
  <figure className="code-card" aria-label={WELCOME_COPY.codeCardAriaLabel}>
    <figcaption className="code-card-header">
      <span className="code-card-dot" aria-hidden="true" />
      <span className="code-card-filename">{WELCOME_COPY.codeCardFilename}</span>
    </figcaption>
    <pre className="code-card-body" tabIndex={0}>
      <CodeLines lines={CODE_LINES} />
    </pre>
  </figure>
);

export default CodeProfileCard;
