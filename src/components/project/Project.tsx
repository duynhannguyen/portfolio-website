import { PROJECTS_COPY, projectList } from "../../constants/constants";
import ProjectCard from "../projectCard/ProjectCard";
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
  if (myProjects.length === 0) {
    return (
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
    );
  }

  return (
    <div className="project-wrap">
      {myProjects.map((project) => (
        <ProjectCard key={project.projectName} {...project} />
      ))}
    </div>
  );
};

export default Project;
