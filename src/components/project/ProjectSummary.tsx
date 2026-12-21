import { FiArrowUpRight } from "react-icons/fi";
import { PROJECTS_COPY } from "../../constants/constants";
import type { ProjectItem } from "./projectDisplay";
import "./ProjectSummary.css";

type ProjectSummaryProps = {
  project: ProjectItem;
  headingLevel: 2 | 3;
};

const ProjectSummary = ({ project, headingLevel }: ProjectSummaryProps) => {
  const title = project.projectName;
  const Heading = `h${headingLevel}` as const;

  return (
    <div className="project-summary" data-heading-level={headingLevel}>
      <Heading className="project-summary__title">{title}</Heading>
      <p className="project-summary__descr">{project.projectDescr}</p>
      <ul
        className="chip-list chip-list--lead"
        aria-label={PROJECTS_COPY.tagsAriaLabel(title)}
      >
        {project.projectTag.map((tag) => (
          <li key={tag} className="chip">
            {tag}
          </li>
        ))}
      </ul>
      <div className="project-summary__actions">
        {project.projectLink.live && (
          <a
            className="project-summary__btn project-summary__btn--live"
            href={project.projectLink.live}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={PROJECTS_COPY.liveAriaLabel(title)}
          >
            {PROJECTS_COPY.liveDemoLabel}
            <FiArrowUpRight aria-hidden="true" />
          </a>
        )}
        <a
          className="project-summary__btn project-summary__btn--source"
          href={project.projectLink.gitHub}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={PROJECTS_COPY.sourceAriaLabel(title)}
        >
          {PROJECTS_COPY.sourceLabel}
        </a>
      </div>
    </div>
  );
};

export default ProjectSummary;
