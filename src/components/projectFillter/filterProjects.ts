import type { ProjectData } from "../../constants/constants";

type Tagged = Pick<ProjectData, "projectTag">;

/**
 * The one filter rule: a project stays visible only when it has every selected
 * tag (the tags are AND-ed). MainSection uses it for the list, and the sidebar
 * counts below are taken from its result.
 */
export const filterProjectsByTags = <T extends Tagged>(
  projects: readonly T[],
  selectedTags: readonly string[],
): T[] =>
  projects.filter((project) =>
    selectedTags.every((tag) => project.projectTag.includes(tag)),
  );

/**
 * How many of the given (already filtered) projects carry each tag. A tag's
 * count is the size of the result if the user added that tag next, and for an
 * already selected tag it equals the number of visible projects.
 */
export const countProjectsByTag = (
  visibleProjects: readonly Tagged[],
): Record<string, number> => {
  const counts: Record<string, number> = {};
  for (const project of visibleProjects) {
    for (const tag of new Set(project.projectTag)) {
      counts[tag] = (counts[tag] ?? 0) + 1;
    }
  }
  return counts;
};
