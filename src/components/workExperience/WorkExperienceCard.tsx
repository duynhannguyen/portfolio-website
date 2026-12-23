import { useId } from "react";
import { FiChevronRight } from "react-icons/fi";
import { WORK_EXPERIENCE_META } from "../../constants/constants";
import type { WorkExperienceProject } from "../../constants/constants";
import Collapse from "../collapse/Collapse";

export type WorkExperienceCardProps = {
  project: WorkExperienceProject;
  /** Narrow panes hide the stack chips and bullets behind a heading toggle. */
  collapsible: boolean;
  isOpen: boolean;
  onToggle: () => void;
};

const WorkExperienceCard = ({
  project,
  collapsible,
  isOpen,
  onToggle,
}: WorkExperienceCardProps) => {
  const headingId = `${project.anchorId}-heading`;
  const bodyId = useId();
  const body = (
    <div id={bodyId} className="work-exp-card-body">
      <ul
        className="chip-list chip-list--lead"
        aria-label={WORK_EXPERIENCE_META.techStackAriaLabel(project.title)}
      >
        {project.stack.map((tech) => (
          <li key={tech} className="chip">
            {tech}
          </li>
        ))}
      </ul>
      <ul className="work-exp-bullets">
        {project.bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
    </div>
  );

  return (
    <section
      id={project.anchorId}
      className={`work-exp-card${project.isInternMilestone ? " work-exp-card--intern" : ""}`}
      aria-labelledby={headingId}
      data-open={collapsible ? isOpen : undefined}
    >
      <h3 className="work-exp-card-heading" id={headingId}>
        {collapsible ? (
          <button
            type="button"
            className="work-exp-card-toggle"
            aria-expanded={isOpen}
            aria-controls={isOpen ? bodyId : undefined}
            onClick={onToggle}
          >
            <FiChevronRight className="work-exp-card-chevron" aria-hidden="true" />
            <span>{project.title}</span>
          </button>
        ) : (
          project.title
        )}
      </h3>
      <p className="work-exp-card-subtitle">
        {project.subtitle} · {WORK_EXPERIENCE_META.teamSizeLabel(project.teamSize)}
      </p>
      {collapsible ? <Collapse open={isOpen}>{body}</Collapse> : body}
    </section>
  );
};

export default WorkExperienceCard;
