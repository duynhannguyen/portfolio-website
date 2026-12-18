import { Fragment } from "react";
import type { CodeLine } from "./codeTokens";
import "../../styles/codeCard.css";

type CodeLinesProps = {
  lines: readonly CodeLine[];
  /** Let long lines wrap inside their own cell instead of scrolling the card sideways. */
  wrap?: boolean;
  /** Number of the first line, for a block that continues another one. */
  startAt?: number;
};

/**
 * One row per logical line: a decorative line number beside the code. A wrapped
 * line stays in its own cell, so continuation rows sit right of the number column.
 */
const CodeLines = ({ lines, wrap = false, startAt = 1 }: CodeLinesProps) => (
  <code className={wrap ? "code-lines code-lines--wrap" : "code-lines"}>
    {lines.map((line, index) => (
      <span className="code-line" key={index}>
        <span className="code-line-number" aria-hidden="true">
          {startAt + index}
        </span>
        <span className="code-line-text">
          {line.map((token, tokenIndex) =>
            token.kind === "plain" ? (
              <Fragment key={tokenIndex}>{token.text}</Fragment>
            ) : (
              <span className={`token-${token.kind}`} key={tokenIndex}>
                {token.text}
              </span>
            )
          )}
        </span>
      </span>
    ))}
  </code>
);

export default CodeLines;
