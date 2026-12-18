/**
 * Token model for the two code cards (Welcome `myLife.ts`, Contact `message.ts`).
 * Each snippet is a fixed template, so it is described as lines of tokens rather
 * than run through a highlighter. `plain` text is rendered without a span and
 * inherits the card's `--syntax-property` colour.
 */
export type TokenKind =
  | "keyword"
  | "property"
  | "string"
  | "number"
  | "comment"
  | "punctuation"
  | "plain";

export type CodeToken = { readonly kind: TokenKind; readonly text: string };
export type CodeLine = readonly CodeToken[];

const token =
  (kind: TokenKind) =>
  (text: string): CodeToken => ({ kind, text });

export const keyword = token("keyword");
export const property = token("property");
export const string = token("string");
export const punctuation = token("punctuation");
export const plain = token("plain");
