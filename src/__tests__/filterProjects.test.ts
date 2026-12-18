import { describe, expect, it } from "vitest";
import {
  countProjectsByTag,
  filterProjectsByTags,
} from "../components/projectFillter/filterProjects";
import { PROJECTS_COPY, projectList, techList } from "../constants/constants";

const project = (...projectTag: string[]) => ({ projectTag });

describe("filterProjectsByTags", () => {
  const projects = [
    project("React", "CSS"),
    project("React", "MongoDB"),
    project("HTML", "CSS"),
  ];

  it("returns every project when nothing is selected", () => {
    expect(filterProjectsByTags(projects, [])).toEqual(projects);
  });

  it("keeps only projects that have every selected tag (AND)", () => {
    expect(filterProjectsByTags(projects, ["React"])).toEqual([
      projects[0],
      projects[1],
    ]);
    expect(filterProjectsByTags(projects, ["React", "CSS"])).toEqual([
      projects[0],
    ]);
    expect(filterProjectsByTags(projects, ["MongoDB", "CSS"])).toEqual([]);
  });

  it("does not mutate its inputs", () => {
    const selected = ["React"];
    filterProjectsByTags(projects, selected);
    expect(projects).toHaveLength(3);
    expect(selected).toEqual(["React"]);
  });
});

describe("countProjectsByTag", () => {
  it("counts the projects that carry each tag", () => {
    const counts = countProjectsByTag([
      project("React", "CSS"),
      project("React", "MongoDB"),
    ]);
    expect(counts).toEqual({ React: 2, CSS: 1, MongoDB: 1 });
  });

  it("counts a project once per tag even if the tag is listed twice", () => {
    expect(countProjectsByTag([project("React", "React")])).toEqual({
      React: 1,
    });
  });

  it("returns an empty record for no projects", () => {
    expect(countProjectsByTag([])).toEqual({});
  });

  it("is the result size when the user adds that tag next (faceted preview)", () => {
    const visible = filterProjectsByTags(projectList, ["React"]);
    const counts = countProjectsByTag(visible);

    for (const { name } of techList) {
      const next = filterProjectsByTags(projectList, ["React", name]);
      expect(counts[name] ?? 0).toBe(next.length);
    }
    // A selected tag's count is the number of visible projects.
    expect(counts.React).toBe(visible.length);
  });
});

describe("PROJECTS_COPY.filterCountLabel", () => {
  it("speaks the count with the right plural", () => {
    expect(PROJECTS_COPY.filterCountLabel(0)).toBe("0 projects");
    expect(PROJECTS_COPY.filterCountLabel(1)).toBe("1 project");
    expect(PROJECTS_COPY.filterCountLabel(6)).toBe("6 projects");
  });
});
