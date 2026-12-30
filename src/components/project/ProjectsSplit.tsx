import { useState } from "react";
import { PROJECTS_COPY } from "../../constants/constants";
import FileIcon from "../fileIcon/FileIcon";
import ProjectCompanion from "../companion/ProjectCompanion";
import FadeImage from "./FadeImage";
import ProjectSummary from "./ProjectSummary";
import {
  liveHost,
  toFileName,
  toIdentifier,
  type ProjectItem,
} from "./projectDisplay";
import "./ProjectsSplit.css";

type ProjectsSplitProps = {
  projects: ProjectItem[];
  /** Name of the selected project; the first project is shown when it is not in `projects`. */
  selectedName: string | null;
  onSelect: (projectName: string) => void;
};

const ProjectsSplit = ({ projects, selectedName, onSelect }: ProjectsSplitProps) => {
  const selected =
    projects.find((project) => project.projectName === selectedName) ?? projects[0];
  // The thumbnail choice belongs to one project: a different selection starts on the first one.
  const [shotChoice, setShotChoice] = useState<{ name: string; shot: number }>({
    name: selected?.projectName ?? "",
    shot: 0,
  });
  const [isInviting, setIsInviting] = useState(false);
  // The text under the screenshot fades in whenever a different project is selected, but
  // not on the first render: the view's own entrance already covers that.
  const [swap, setSwap] = useState({ name: selected?.projectName ?? "", changed: false });
  if (selected && swap.name !== selected.projectName) {
    setSwap({ name: selected.projectName, changed: true });
    // The link under the pointer is replaced without a leave event.
    setIsInviting(false);
  }
  if (!selected) return null;
  const shot = shotChoice.name === selected.projectName ? shotChoice.shot : 0;
  const { src, caption } = selected.projectShots[shot];

  const title = selected.projectName;
  const host = selected.projectLink.live
    ? liveHost(selected.projectLink.live)
    : null;
  const { snippet } = PROJECTS_COPY;

  return (
    <div className="projects-split">
      <nav className="projects-split__list" aria-label={PROJECTS_COPY.listLabel}>
        <p className="projects-split__list-title">{PROJECTS_COPY.listTitle}</p>
        <ul>
          {projects.map((project) => (
            <li key={project.projectName}>
              <button
                type="button"
                className="projects-split__item"
                aria-current={
                  project.projectName === selected.projectName ? "true" : undefined
                }
                onClick={() => onSelect(project.projectName)}
              >
                <FileIcon />
                <span className="projects-split__file">
                  {toFileName(project.slug)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <article className="projects-split__detail">
        <div className="projects-split__inner">
          <p
            key={`${selected.projectName}-crumb`}
            className="projects-split__crumb projects-split__swap"
            data-swapped={swap.changed}
          >
            {PROJECTS_COPY.breadcrumbRoot} /{" "}
            <strong>{toFileName(selected.slug)}</strong>
          </p>

          <div className="projects-split__stage">
            <ProjectCompanion projectName={title} shot={shot} away={isInviting} />
            <div className="projects-split__browser">
              <div className="projects-split__bar">
                <span className="projects-split__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span className="projects-split__url">
                  {host ?? toFileName(selected.slug)}
                </span>
              </div>
              <div className="projects-split__screen">
                {/* The visible preview loads eagerly; only the thumbnails below defer. */}
                <FadeImage
                  src={src}
                  alt={PROJECTS_COPY.screenshotAlt(title)}
                />
              </div>
            </div>
          </div>

          {caption && <p className="projects-split__caption">{caption}</p>}

          <div className="projects-split__thumbs">
            {selected.projectShots.map((item, index) => (
              <button
                key={item.src}
                type="button"
                className="projects-split__thumb"
                aria-pressed={shot === index}
                aria-label={PROJECTS_COPY.thumbnailAriaLabel(title, index + 1, item.caption)}
                onClick={() => setShotChoice({ name: selected.projectName, shot: index })}
              >
                <FadeImage src={item.src} alt="" loading="lazy" />
              </button>
            ))}
          </div>

          <div
            key={`${selected.projectName}-summary`}
            className="projects-split__swap"
            data-swapped={swap.changed}
          >
            <ProjectSummary
              project={selected}
              headingLevel={2}
              onLiveInterest={setIsInviting}
            />
          </div>

          <pre
            key={`${selected.projectName}-code`}
            className="project-code projects-split__swap"
            data-swapped={swap.changed}
          >
            <code>
              <span className="project-code__line">
                <span className="project-code__keyword">{snippet.declaration}</span>{" "}
                <span className="project-code__name">
                  {toIdentifier(selected.slug)}
                </span>{" "}
                = {"{"}
              </span>
              <span className="project-code__line">
                {"  "}
                {snippet.stackKey}: [
                {selected.projectTag.map((tag, index) => (
                  <span key={tag}>
                    <span className="project-code__string">"{tag}"</span>
                    {index < selected.projectTag.length - 1 ? ", " : ""}
                  </span>
                ))}
                ],
              </span>
              {host && (
                <span className="project-code__line">
                  {"  "}
                  {snippet.liveKey}:{" "}
                  <span className="project-code__string">"{host}"</span>,
                </span>
              )}
              <span className="project-code__line">{"};"}</span>
            </code>
          </pre>
        </div>
      </article>
    </div>
  );
};

export default ProjectsSplit;
