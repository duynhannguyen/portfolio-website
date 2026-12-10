import { MY_LIFE_CODE_DATA, WELCOME_COPY } from "../../constants/constants";
import "./CodeProfileCard.css";

type TokenKind = "keyword" | "property" | "string" | "punctuation";
type CodeToken = { kind: TokenKind; text: string };
type CodeLine = readonly CodeToken[];

const keyword = (text: string): CodeToken => ({ kind: "keyword", text });
const property = (text: string): CodeToken => ({ kind: "property", text });
const string = (text: string): CodeToken => ({ kind: "string", text });
const punctuation = (text: string): CodeToken => ({ kind: "punctuation", text });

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
      <code>
        {CODE_LINES.map((line, index) => (
          <span className="code-line" key={index}>
            <span className="code-line-number" aria-hidden="true">
              {index + 1}
            </span>
            <span className="code-line-text">
              {line.map((token, tokenIndex) => (
                <span className={`token-${token.kind}`} key={tokenIndex}>
                  {token.text}
                </span>
              ))}
            </span>
          </span>
        ))}
      </code>
    </pre>
  </figure>
);

export default CodeProfileCard;
