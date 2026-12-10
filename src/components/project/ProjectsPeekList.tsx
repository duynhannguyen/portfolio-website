import { useId } from "react";
import { FiChevronRight } from "react-icons/fi";
import { PROJECTS_COPY, PROJECTS_PEEK_TAG_LIMIT } from "../../constants/constants";
import ProjectSummary from "./ProjectSummary";
import { toDisplayName, toFileName, type ProjectItem } from "./projectDisplay";
import "./ProjectsPeekList.css";

type ProjectsPeekListProps = {
  projects: ProjectItem[];
  /** Name of the open project, or null when every row is closed. */
  openName: string | null;
  onToggle: (projectName: string | null) => void;
};

const ProjectsPeekList = ({ projects, openName, onToggle }: ProjectsPeekListProps) => {
  const baseId = useId();

  return (
    <ul className="projects-peek" aria-label={PROJECTS_COPY.listLabel}>
      {projects.map((project, index) => {
        const isOpen = project.projectName === openName;
        const title = toDisplayName(project.projectName);
        const peekId = `${baseId}-peek-${index}`;
        const extraTags = project.projectTag.length - PROJECTS_PEEK_TAG_LIMIT;

        return (
          <li key={project.projectName} className="projects-peek__item" data-open={isOpen}>
            <button
              type="button"
              className="projects-peek__row"
              aria-expanded={isOpen}
              aria-controls={peekId}
              onClick={() => onToggle(isOpen ? null : project.projectName)}
            >
              <FiChevronRight className="projects-peek__chevron" aria-hidden="true" />
              <span className="projects-peek__file">{toFileName(project.projectName)}</span>
              <span className="projects-peek__desc">{project.projectDescr}</span>
              <span className="projects-peek__tags" aria-hidden="true">
                {project.projectTag.slice(0, PROJECTS_PEEK_TAG_LIMIT).map((tag) => (
                  <span key={tag} className="projects-peek__tag">
                    {tag}
                  </span>
                ))}
                {extraTags > 0 && (
                  <span className="projects-peek__tag projects-peek__tag--more">
                    {PROJECTS_COPY.moreTagsLabel(extraTags)}
                  </span>
                )}
              </span>
            </button>

            {isOpen && (
              <div
                id={peekId}
                role="region"
                aria-label={PROJECTS_COPY.peekRegionLabel(title)}
                className="projects-peek__panel"
              >
                <ProjectSummary project={project} headingLevel={3} />
                <div className="projects-peek__shot">
                  <img
                    src={project.projectImg.front}
                    alt={PROJECTS_COPY.screenshotAlt(title)}
                    loading="lazy"
                  />
                </div>
                <div className="projects-peek__shot">
                  <img
                    src={project.projectImg.back}
                    alt={PROJECTS_COPY.secondScreenshotAlt(title)}
                    loading="lazy"
                  />
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default ProjectsPeekList;
