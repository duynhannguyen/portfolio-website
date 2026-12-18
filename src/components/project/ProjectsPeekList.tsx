import { useCallback, useId, useLayoutEffect, useRef } from "react";
import { FiChevronRight } from "react-icons/fi";
import { PROJECTS_COPY, PROJECTS_PEEK_TAG_LIMIT } from "../../constants/constants";
import Collapse from "../collapse/Collapse";
import FadeImage from "./FadeImage";
import ProjectSummary from "./ProjectSummary";
import { toFileName, type ProjectItem } from "./projectDisplay";
import "./ProjectsPeekList.css";

type ProjectsPeekListProps = {
  projects: ProjectItem[];
  /** Name of the open project, or null when every row is closed. */
  openName: string | null;
  onToggle: (projectName: string | null) => void;
};

/** Nearest ancestor that scrolls vertically, or null when the viewport scrolls. */
const findScrollParent = (element: HTMLElement): HTMLElement | null => {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    const { overflowY } = getComputedStyle(parent);
    if (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") {
      return parent;
    }
  }
  return null;
};

const ProjectsPeekList = ({ projects, openName, onToggle }: ProjectsPeekListProps) => {
  const baseId = useId();
  const rowRefs = useRef(new Map<string, HTMLButtonElement>());
  // Set by a click that opens a row; consumed once the row has been brought into view.
  const pendingScrollName = useRef<string | null>(null);

  // Opening a row closes the open panel (it may sit above). Browsers without scroll
  // anchoring (iOS WebKit) then leave the tapped row above the viewport, so bring it
  // back, and stop looking once it has.
  const revealPendingRow = useCallback(() => {
    const name = pendingScrollName.current;
    const row = name === null ? undefined : rowRefs.current.get(name);
    if (!row) return;
    const containerTop = findScrollParent(row)?.getBoundingClientRect().top ?? 0;
    if (row.getBoundingClientRect().top < containerTop) {
      pendingScrollName.current = null;
      row.scrollIntoView?.({ block: "nearest" });
    }
  }, []);

  // At the click, in case the layout has already moved. A panel that closes with a
  // transition has not moved anything yet, so every panel also checks once it has left.
  useLayoutEffect(() => {
    if (openName === null || pendingScrollName.current !== openName) return;
    revealPendingRow();
  }, [openName, revealPendingRow]);

  return (
    <ul className="projects-peek" aria-label={PROJECTS_COPY.listLabel}>
      {projects.map((project, index) => {
        const isOpen = project.projectName === openName;
        const title = project.projectName;
        const peekId = `${baseId}-peek-${index}`;
        const extraTags = project.projectTag.length - PROJECTS_PEEK_TAG_LIMIT;

        return (
          <li key={project.projectName} className="projects-peek__item" data-open={isOpen}>
            <button
              type="button"
              ref={(node) => {
                if (node) rowRefs.current.set(project.projectName, node);
                else rowRefs.current.delete(project.projectName);
              }}
              className="projects-peek__row"
              aria-expanded={isOpen}
              aria-controls={isOpen ? peekId : undefined}
              onClick={() => {
                pendingScrollName.current = isOpen ? null : project.projectName;
                onToggle(isOpen ? null : project.projectName);
              }}
            >
              <FiChevronRight className="projects-peek__chevron" aria-hidden="true" />
              <span className="projects-peek__file">{toFileName(project.slug)}</span>
              <span className="projects-peek__desc">{project.projectDescr}</span>
              <span className="projects-peek__tags chip-list" aria-hidden="true">
                {project.projectTag.slice(0, PROJECTS_PEEK_TAG_LIMIT).map((tag) => (
                  <span key={tag} className="chip">
                    {tag}
                  </span>
                ))}
                {extraTags > 0 && (
                  <span className="chip chip--more">
                    {PROJECTS_COPY.moreTagsLabel(extraTags)}
                  </span>
                )}
              </span>
            </button>

            <Collapse
              open={isOpen}
              id={peekId}
              role="region"
              aria-label={PROJECTS_COPY.peekRegionLabel(title)}
              className="projects-peek__panel"
              onClosed={revealPendingRow}
            >
              <ProjectSummary project={project} headingLevel={2} />
              <div className="projects-peek__shot">
                <FadeImage
                  src={project.projectImg.front}
                  alt={PROJECTS_COPY.screenshotAlt(title)}
                />
              </div>
              <div className="projects-peek__shot">
                <FadeImage
                  src={project.projectImg.back}
                  alt={PROJECTS_COPY.secondScreenshotAlt(title)}
                  loading="lazy"
                />
              </div>
            </Collapse>
          </li>
        );
      })}
    </ul>
  );
};

export default ProjectsPeekList;
