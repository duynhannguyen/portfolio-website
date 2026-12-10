import type { projectList } from "../../constants/constants";

export type ProjectItem = (typeof projectList)[number];

/** Legacy data prefixes names with "_" (repo-style); drop it for display. */
export const toDisplayName = (projectName: string): string =>
  projectName.replace(/^_/, "");

export const toFileName = (projectName: string): string =>
  `${toDisplayName(projectName).trim().toLowerCase().replace(/\s+/g, "-")}.tsx`;

export const toIdentifier = (projectName: string): string =>
  toDisplayName(projectName)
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
