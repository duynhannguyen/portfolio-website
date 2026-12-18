import { describe, expect, it } from "vitest";
import { buildContactPreviewLines } from "../components/contactForm/contactPreviewLines";
import type { CodeLine } from "../components/codeCard/codeTokens";

const lineText = (line: CodeLine) => line.map((token) => token.text).join("");
const render = (message: string) =>
  buildContactPreviewLines({ name: "Ann", email: "a@b.co", message }, "Tue, Dec 15").map(lineText);

describe("buildContactPreviewLines", () => {
  it("produces the message.ts snippet, one entry per source line", () => {
    expect(render("Hi")).toEqual([
      'const button = document.querySelector("#sendBtn");',
      "",
      "const message = {",
      '  name: "Ann",',
      '  email: "a@b.co",',
      '  message: "Hi",',
      '  date: "Tue, Dec 15",',
      "};",
      "",
      'button.addEventListener("click", () => {',
      "  form.send(message);",
      "});",
    ]);
  });

  it("falls back to empty strings for untouched fields", () => {
    const lines = buildContactPreviewLines({}, "Tue, Dec 15").map(lineText);
    expect(lines.slice(3, 6)).toEqual(['  name: "",', '  email: "",', '  message: "",']);
  });

  it("escapes quotes, backslashes and line breaks like a JS string literal", () => {
    const message = 'say "hi"\nback\\slash\r\ttab';
    const lines = render(message);

    expect(lines).toHaveLength(12);
    expect(lines[5]).toBe('  message: "say \\"hi\\"\\nback\\\\slash\\r\\ttab",');
    // What the preview shows evaluates back to exactly what was typed.
    const literal = lines[5].slice(lines[5].indexOf('"'), lines[5].lastIndexOf('"') + 1);
    expect(JSON.parse(literal)).toBe(message);
  });

  it("marks only the keyword and the string literals, leaving the rest in the base colour", () => {
    const [first] = buildContactPreviewLines({}, "d");
    expect(first.filter((token) => token.kind !== "plain").map((token) => [token.kind, token.text])).toEqual([
      ["keyword", "const"],
      ["string", '"#sendBtn"'],
    ]);
  });
});
