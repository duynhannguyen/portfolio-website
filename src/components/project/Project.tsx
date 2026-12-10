import { useState } from "react";
import { PROJECTS_COPY, projectList } from "../../constants/constants";
import { useContainerNarrow } from "../../hooks/useContainerNarrow";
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
  const [selectedName, setSelectedName] = useState<string | null>(
    () => myProjects[0]?.projectName ?? null,
  );

  // The root div is rendered in every state: the hook attaches its ref only at mount.
  return (
    <div ref={ref} className="project-view" data-layout={isNarrow ? "narrow" : "wide"}>
      {myProjects.length === 0 ? (
        <div className="project-empty">
          <p className="project-empty__title">{PROJECTS_COPY.emptyTitle}</p>
          <p className="project-empty__hint">{PROJECTS_COPY.emptyHint}</p>
          {activeFilters.length > 0 && (
            <ul className="project-empty__filters" aria-label={PROJECTS_COPY.selectedTagsAriaLabel}>
              {activeFilters.map((filter) => (
                <li key={filter} className="project-empty__filter">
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
          openName={selectedName}
          onToggle={setSelectedName}
        />
      ) : (
        <ProjectsSplit
          projects={myProjects}
          selectedName={selectedName}
          onSelect={setSelectedName}
        />
      )}
    </div>
  );
};

export default Project;
