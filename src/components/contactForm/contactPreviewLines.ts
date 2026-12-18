import {
  keyword,
  plain,
  property,
  string,
  type CodeLine,
} from "../codeCard/codeTokens";

type PreviewValues = { name?: string; email?: string; message?: string };

/** A JS string literal for `value`: quotes, backslashes and line breaks are escaped. */
const literal = (value: string) => string(JSON.stringify(value));

const field = (key: string, value: string): CodeLine => [
  plain("  "),
  property(key),
  plain(": "),
  literal(value),
  plain(","),
];

/** The message.ts snippet mirrored from the form; one entry per source line. */
export const buildContactPreviewLines = (
  values: PreviewValues,
  formattedDate: string
): CodeLine[] => [
  [
    keyword("const"),
    plain(" button = document.querySelector("),
    string('"#sendBtn"'),
    plain(");"),
  ],
  [],
  [keyword("const"), plain(" message = {")],
  field("name", values.name ?? ""),
  field("email", values.email ?? ""),
  field("message", values.message ?? ""),
  field("date", formattedDate),
  [plain("};")],
  [],
  [plain("button.addEventListener("), string('"click"'), plain(", () => {")],
  [plain("  form.send(message);")],
  [plain("});")],
];
