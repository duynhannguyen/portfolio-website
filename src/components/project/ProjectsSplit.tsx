import { useState } from "react";
import { FiFileText } from "react-icons/fi";
import { PROJECTS_COPY } from "../../constants/constants";
import ProjectSummary from "./ProjectSummary";
import {
  liveHost,
  toDisplayName,
  toFileName,
  toIdentifier,
  type ProjectItem,
} from "./projectDisplay";
import "./ProjectsSplit.css";

type Shot = "front" | "back";
const SHOTS: readonly Shot[] = ["front", "back"];

type ProjectsSplitProps = {
  projects: ProjectItem[];
  /** Name of the selected project; the first project is shown when it is not in `projects`. */
  selectedName: string | null;
  onSelect: (projectName: string) => void;
};

const ProjectsSplit = ({ projects, selectedName, onSelect }: ProjectsSplitProps) => {
  const selected =
    projects.find((project) => project.projectName === selectedName) ?? projects[0];
  // The thumbnail choice belongs to one project: a different selection starts on "front".
  const [shotChoice, setShotChoice] = useState<{ name: string; shot: Shot }>({
    name: selected?.projectName ?? "",
    shot: "front",
  });
  if (!selected) return null;
  const shot = shotChoice.name === selected.projectName ? shotChoice.shot : "front";

  const title = toDisplayName(selected.projectName);
  const host = liveHost(selected.projectLink.live);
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
                <FiFileText aria-hidden="true" />
                <span className="projects-split__file">
                  {toFileName(project.projectName)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <article className="projects-split__detail">
        <div className="projects-split__inner">
          <p className="projects-split__crumb">
            {PROJECTS_COPY.breadcrumbRoot} /{" "}
            <strong>{toFileName(selected.projectName)}</strong>
          </p>

          <div className="projects-split__browser">
            <div className="projects-split__bar">
              <span className="projects-split__dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className="projects-split__url">{host}</span>
            </div>
            <div className="projects-split__screen">
              <img
                src={selected.projectImg[shot]}
                alt={PROJECTS_COPY.screenshotAlt(title)}
              />
            </div>
          </div>

          <div className="projects-split__thumbs">
            {SHOTS.map((key, index) => (
              <button
                key={key}
                type="button"
                className="projects-split__thumb"
                aria-pressed={shot === key}
                aria-label={PROJECTS_COPY.thumbnailAriaLabel(title, index + 1)}
                onClick={() => setShotChoice({ name: selected.projectName, shot: key })}
              >
                <img src={selected.projectImg[key]} alt="" />
              </button>
            ))}
          </div>

          <ProjectSummary project={selected} headingLevel={2} />

          <pre className="project-code">
            <code>
              <span className="project-code__line">
                <span className="project-code__keyword">{snippet.declaration}</span>{" "}
                <span className="project-code__name">
                  {toIdentifier(selected.projectName)}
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
              <span className="project-code__line">
                {"  "}
                {snippet.liveKey}:{" "}
                <span className="project-code__string">"{host}"</span>,
              </span>
              <span className="project-code__line">{"};"}</span>
            </code>
          </pre>
        </div>
      </article>
    </div>
  );
};

export default ProjectsSplit;
