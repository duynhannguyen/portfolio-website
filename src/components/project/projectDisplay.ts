import type { projectList } from "../../constants/constants";

export type ProjectItem = (typeof projectList)[number];

/**
 * A project's title (`projectName`) is free text for people. Its `slug` is the
 * separate id behind the file name and the code identifier shown in the UI, so
 * a title can have spaces and accents: "Gấp Trang Bookshop" is `gap-trang.tsx`.
 */
export const toFileName = (slug: string): string => `${slug}.tsx`;

/** `issue-tracker` -> `issueTracker`. */
export const toIdentifier = (slug: string): string =>
  slug
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((word, index) =>
      index === 0
        ? word.charAt(0).toLowerCase() + word.slice(1)
        : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join("");

export const liveHost = (url: string): string => {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
};
