import { PROJECTS_COPY, projectList } from "../../constants/constants";
import "./ProjectCard.css";
import { FiArrowUpRight } from "react-icons/fi";

type ProjectCardProps = (typeof projectList)[0];

/** Legacy data prefixes names with "_" (repo-style); drop it for display. */
const toDisplayName = (projectName: string) => projectName.replace(/^_/, "");

const ProjectCard = ({
  projectName,
  projectImg,
  projectDescr,
  projectLink,
  projectTag,
}: ProjectCardProps) => {
  const title = toDisplayName(projectName);

  return (
    <article className="project-card">
      <div className="project-card__media">
        <img
          className="project-card__image project-card__image--front"
          src={projectImg.front}
          alt={PROJECTS_COPY.screenshotAlt(title)}
          loading="lazy"
        />
        <img
          className="project-card__image project-card__image--back"
          src={projectImg.back}
          alt=""
          loading="lazy"
        />
      </div>
      <div className="project-card__body">
        <h3 className="project-card__title">{title}</h3>
        <p className="project-card__description">{projectDescr}</p>
        <ul className="project-card__tags" aria-label={PROJECTS_COPY.tagsAriaLabel(title)}>
          {projectTag.map((tag) => (
            <li key={tag} className="project-card__tag">
              {tag}
            </li>
          ))}
        </ul>
        <div className="project-card__actions">
          <a
            className="project-card__btn project-card__btn--live"
            href={projectLink.live}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={PROJECTS_COPY.liveAriaLabel(title)}
          >
            <span>{PROJECTS_COPY.liveDemoLabel}</span>
            <FiArrowUpRight aria-hidden="true" />
          </a>
          <a
            className="project-card__btn project-card__btn--source"
            href={projectLink.gitHub}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={PROJECTS_COPY.sourceAriaLabel(title)}
          >
            {PROJECTS_COPY.sourceLabel}
          </a>
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
