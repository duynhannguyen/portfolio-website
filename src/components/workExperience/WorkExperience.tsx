import { useEffect, useRef, useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import {
  CV_PATH,
  WORK_EXPERIENCE_CHAPTERS,
  WORK_EXPERIENCE_JUMP_ITEMS,
  WORK_EXPERIENCE_META,
} from "../../constants/constants";
import { useContainerNarrow } from "../../hooks/useContainerNarrow";
import { longestTransitionMs } from "../collapse/transition";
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

  const scrollTimer = useRef<number>();
  /** Counts jumps, so a card that finishes opening late cannot override a newer pick. */
  const jumpCount = useRef(0);
  useEffect(
    () => () => {
      jumpCount.current += 1;
      window.clearTimeout(scrollTimer.current);
    },
    []
  );

  /**
   * Scrolls to a project card. A card that is still opening is shorter than it will be,
   * so the pane could not scroll far enough yet: wait until it has finished.
   */
  const scrollToCard = (targetId: string, isOpening: boolean) => {
    window.clearTimeout(scrollTimer.current);
    const jump = ++jumpCount.current;
    const card = document.getElementById(targetId);
    const scroll = () =>
      card?.scrollIntoView?.({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
    if (!isOpening) {
      scroll();
      return;
    }
    // First let the card body mount, then wait for its opening transition (there is none
    // under reduced motion). A busy or background page starts it late, so wait for the
    // transition itself; the duration is the fallback where getAnimations is missing.
    scrollTimer.current = window.setTimeout(() => {
      const collapse = card?.querySelector(".collapse");
      const animations = collapse?.getAnimations?.() ?? [];
      if (animations.length > 0) {
        Promise.all(animations.map((animation) => animation.finished)).then(
          () => {
            if (jump === jumpCount.current) scroll();
          },
          // Cancelled: the card was closed again before it finished opening.
          () => {}
        );
        return;
      }
      const duration = collapse ? longestTransitionMs(collapse) : 0;
      if (duration === 0) {
        scroll();
        return;
      }
      scrollTimer.current = window.setTimeout(scroll, duration + 50);
    }, 0);
  };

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
    scrollToCard(targetId, isNarrow && !openIds.has(targetId));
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
            {WORK_EXPERIENCE_META.location} ·{" "}
            <span className="work-exp-company-period">{WORK_EXPERIENCE_META.period}</span>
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
