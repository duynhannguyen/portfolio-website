import { useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import {
  CV_PATH,
  WORK_EXPERIENCE_CHAPTERS,
  WORK_EXPERIENCE_JUMP_ITEMS,
  WORK_EXPERIENCE_META,
} from "../../constants/constants";
import { useContainerNarrow } from "../../hooks/useContainerNarrow";
import Companion from "../companion/Companion";
import { useInterest } from "../companion/useInterest";
import WorkExperienceCard from "./WorkExperienceCard";
import "./WorkExperience.css";

const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const WorkExperience = () => {
  const { ref, isNarrow } = useContainerNarrow<HTMLElement>();
  const { isInterested: isCvInterest, interestHandlers } = useInterest();
  const [activeTargetId, setActiveTargetId] = useState<string>(
    WORK_EXPERIENCE_JUMP_ITEMS[0].targetId
  );
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(
    () => new Set([WORK_EXPERIENCE_JUMP_ITEMS[0].targetId])
  );

  const handleToggle = (anchorId: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(anchorId)) {
        next.delete(anchorId);
      } else {
        next.add(anchorId);
      }
      return next;
    });
  };

  const handleJump = (targetId: string) => {
    setActiveTargetId(targetId);
    setOpenIds((prev) => {
      if (prev.has(targetId)) return prev;
      const next = new Set(prev);
      next.add(targetId);
      return next;
    });
    document.getElementById(targetId)?.scrollIntoView?.({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <article
      ref={ref}
      className="work-experience"
      data-layout={isNarrow ? "narrow" : "wide"}
    >
      <aside
        className="work-exp-rail"
        aria-label={WORK_EXPERIENCE_META.railAriaLabel}
      >
        <header className="work-exp-header">
          <h1 className="work-exp-title">{WORK_EXPERIENCE_META.title}</h1>
          <p className="work-exp-intro">{WORK_EXPERIENCE_META.intro}</p>
        </header>

        <section
          className="work-exp-company"
          aria-labelledby="work-exp-company-heading"
        >
          <h2 className="work-exp-company-name" id="work-exp-company-heading">
            {WORK_EXPERIENCE_META.company}
          </h2>
          <p className="work-exp-company-meta">
            {WORK_EXPERIENCE_META.location} · {WORK_EXPERIENCE_META.period}
          </p>
          <ol className="work-exp-roles">
            {WORK_EXPERIENCE_CHAPTERS.map((chapter) => (
              <li
                key={chapter.id}
                className="work-exp-role"
                data-current={chapter.isCurrent}
              >
                <span className="work-exp-role-dot" aria-hidden="true" />
                <div className="work-exp-role-info">
                  <span className="work-exp-role-title">{chapter.role}</span>
                  <span className="work-exp-role-period">{chapter.period}</span>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <nav
          className="work-exp-jump"
          aria-label={WORK_EXPERIENCE_META.jumpNavLabel}
        >
          <span className="work-exp-jump-label" aria-hidden="true">
            {WORK_EXPERIENCE_META.jumpNavLabel}
          </span>
          <ul className="work-exp-jump-list">
            {WORK_EXPERIENCE_JUMP_ITEMS.map((item) => {
              const isActive = activeTargetId === item.targetId;
              return (
                <li key={item.targetId}>
                  <button
                    type="button"
                    className="work-exp-jump-btn"
                    data-active={isActive}
                    aria-current={isActive ? "location" : undefined}
                    onClick={() => handleJump(item.targetId)}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="work-exp-actions">
          <a
            className="work-exp-cv"
            href={CV_PATH}
            target="_blank"
            rel="noopener noreferrer"
            {...interestHandlers}
          >
            {WORK_EXPERIENCE_META.cvButtonLabel}
            <FiArrowUpRight aria-hidden="true" />
          </a>
          <Companion
            className="work-exp-companion"
            mood={isCvInterest ? "wave" : "idle"}
          />
        </div>
      </aside>

      <section
        className="work-exp-timeline"
        aria-label={WORK_EXPERIENCE_META.timelineAriaLabel}
      >
        {WORK_EXPERIENCE_CHAPTERS.map((chapter) => {
          const chapterHeadingId = `work-exp-chapter-${chapter.id}`;
          return (
            <section
              key={chapter.id}
              className="work-exp-chapter"
              aria-labelledby={chapterHeadingId}
              data-current={chapter.isCurrent}
            >
              <h2 className="work-exp-chapter-heading" id={chapterHeadingId}>
                <span className="work-exp-chapter-node" aria-hidden="true" />
                <span className="work-exp-chapter-role">{chapter.role}</span>
                <span className="work-exp-chapter-period">{chapter.period}</span>
              </h2>
              <div className="work-exp-cards">
                {chapter.projects.map((project) => (
                  <WorkExperienceCard
                    key={project.anchorId}
                    project={project}
                    collapsible={isNarrow}
                    isOpen={openIds.has(project.anchorId)}
                    onToggle={() => handleToggle(project.anchorId)}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </section>
    </article>
  );
};

export default WorkExperience;
