import { useState } from "react";
import { PROJECTS_COPY, projectList } from "../../constants/constants";
import { useContainerNarrow } from "../../hooks/useContainerNarrow";
import Companion from "../companion/Companion";
import ProjectsPeekList from "./ProjectsPeekList";
import ProjectsSplit from "./ProjectsSplit";
import "./Project.css";

type ProjectProps = {
  myProjects: typeof projectList;
  activeFilters?: string[];
  onClearFilters?: () => void;
};

const Project = ({
  myProjects,
  activeFilters = [],
  onClearFilters,
}: ProjectProps) => {
  const { ref, isNarrow } = useContainerNarrow();
  // One selection shared by both layouts, so a resize keeps the same project in view.
  // undefined means nothing was chosen yet (the first project shows); null means the
  // user closed every row (narrow) and it stays null across filter changes.
  const [selectedName, setSelectedName] = useState<string | null | undefined>(undefined);
  // A filter can remove the selected project: both layouts then use the first remaining one.
  const effectiveName =
    selectedName === null
      ? null
      : (myProjects.find((project) => project.projectName === selectedName)
          ?.projectName ?? myProjects[0]?.projectName ?? null);
  if (effectiveName !== null && effectiveName !== selectedName) {
    // Write the fallback back so clearing the filter keeps what the user was shown.
    setSelectedName(effectiveName);
  }

  // The root div is rendered in every state: the hook attaches its ref only at mount.
  return (
    <div ref={ref} className="project-view" data-layout={isNarrow ? "narrow" : "wide"}>
      {myProjects.length === 0 ? (
        <div className="project-empty">
          <Companion mood="hide" />
          <p className="project-empty__title">{PROJECTS_COPY.emptyTitle}</p>
          <p className="project-empty__hint">{PROJECTS_COPY.emptyHint}</p>
          {activeFilters.length > 0 && (
            <ul className="chip-list" aria-label={PROJECTS_COPY.selectedTagsAriaLabel}>
              {activeFilters.map((filter) => (
                <li key={filter} className="chip">
                  {filter}
                </li>
              ))}
            </ul>
          )}
          {onClearFilters && (
            <button
              type="button"
              className="project-empty__clear"
              onClick={onClearFilters}
            >
              {PROJECTS_COPY.clearFiltersLabel}
            </button>
          )}
        </div>
      ) : isNarrow ? (
        <ProjectsPeekList
          projects={myProjects}
          openName={effectiveName}
          onToggle={setSelectedName}
        />
      ) : (
        <ProjectsSplit
          projects={myProjects}
          selectedName={effectiveName}
          onSelect={setSelectedName}
        />
      )}
    </div>
  );
};

export default Project;
