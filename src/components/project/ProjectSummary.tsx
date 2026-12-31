import { FiArrowUpRight } from "react-icons/fi";
import { PROJECTS_COPY } from "../../constants/constants";
import Companion from "../companion/Companion";
import { useInterest } from "../companion/useInterest";
import type { ProjectItem } from "./projectDisplay";
import "./ProjectSummary.css";

type ProjectSummaryProps = {
  project: ProjectItem;
  headingLevel: 2 | 3;
  /** Reports when the visitor points at or focuses the Live Demo link, and when they leave. */
  onLiveInterest?: (interested: boolean) => void;
};

const ProjectSummary = ({ project, headingLevel, onLiveInterest }: ProjectSummaryProps) => {
  const title = project.projectName;
  // The companion comes to the Live Demo button and waves while the visitor considers it.
  const { isInterested, interestHandlers } = useInterest(onLiveInterest);
  const Heading = `h${headingLevel}` as const;
  const FeaturesHeading = `h${headingLevel + 1}` as "h3" | "h4";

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
            {...interestHandlers}
          >
            {PROJECTS_COPY.liveDemoLabel}
            <FiArrowUpRight aria-hidden="true" />
          </a>
        )}
        {project.projectLink.marketplace && (
          <a
            className="project-summary__btn project-summary__btn--live"
            href={project.projectLink.marketplace}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={PROJECTS_COPY.marketplaceAriaLabel(title)}
          >
            {PROJECTS_COPY.marketplaceLabel}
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
        {isInterested && <Companion mood="wave" className="project-summary__companion" />}
      </div>
      {project.keyFeatures && (
        <div className="project-summary__features">
          <FeaturesHeading className="project-summary__features-title">
            {PROJECTS_COPY.featuresTitle}
          </FeaturesHeading>
          <ul aria-label={PROJECTS_COPY.featuresAriaLabel(title)}>
            {project.keyFeatures.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ProjectSummary;
