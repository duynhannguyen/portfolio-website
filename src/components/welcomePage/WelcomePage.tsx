import { useCallback, useRef, useState } from "react";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { CV_PATH, WELCOME_COPY } from "../../constants/constants";
import type { OpenableFileKey } from "../mainSection/workspaceTabs";
import Companion from "../companion/Companion";
import CodeProfileCard from "./CodeProfileCard";
import StackTide from "./StackTide";
import "./WelcomePage.css";

export type WelcomePageProps = {
  onOpenFile: (target: OpenableFileKey) => void;
};

const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The tide greets a visit once; coming back to this tab shows calm water. */
let hasGreeted = false;

const WelcomePage = ({ onOpenFile }: WelcomePageProps) => {
  // Reduced motion: the tide never starts by itself, only when the visitor asks the companion.
  const [isTidePlaying, setIsTidePlaying] = useState(
    () => !hasGreeted && !prefersReducedMotion()
  );
  const floorRef = useRef<HTMLDivElement>(null);
  // Playing but not running yet: on a phone the wave waits until it is scrolled into view.
  const [isTideRunning, setIsTideRunning] = useState(false);
  const startTide = useCallback(() => {
    hasGreeted = true;
    setIsTideRunning(true);
  }, []);
  const endTide = useCallback(() => {
    setIsTidePlaying(false);
    setIsTideRunning(false);
  }, []);

  const toggleTide = () => {
    if (isTideRunning) {
      endTide();
      return;
    }
    setIsTidePlaying(true);
    // Shows the water when it is below the fold; does nothing when it is in view.
    floorRef.current?.scrollIntoView?.({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "nearest",
    });
  };

  return (
    <div className="welcome-view">
      <StackTide playing={isTidePlaying} onStart={startTide} onEnd={endTide} floorRef={floorRef} />
      <div ref={floorRef} className="welcome-floor" aria-hidden="true" />
      <div className="welcome-page">
        <div className="welcome-pitch">
          <h1 className="welcome-name">{WELCOME_COPY.name}</h1>
          <p className="welcome-role">
            <span className="welcome-role-dot" aria-hidden="true" />
            {WELCOME_COPY.roleSubtitle}
          </p>
          <p className="welcome-lead">{WELCOME_COPY.lead}</p>
          <div className="welcome-actions">
            <button
              type="button"
              className="welcome-button welcome-button-primary"
              onClick={() => onOpenFile("projects")}
            >
              {WELCOME_COPY.actions.projects}
              <FiArrowRight aria-hidden="true" />
            </button>
            <button
              type="button"
              className="welcome-button welcome-button-secondary"
              onClick={() => onOpenFile("about-me")}
            >
              {WELCOME_COPY.actions.about}
            </button>
            <a
              className="welcome-button welcome-button-ghost"
              href={CV_PATH}
              target="_blank"
              rel="noopener noreferrer"
            >
              {WELCOME_COPY.actions.cv}
              <FiArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="welcome-card">
          <button
            type="button"
            className="welcome-companion"
            aria-label={
              isTideRunning ? WELCOME_COPY.stopTideLabel : WELCOME_COPY.playTideLabel
            }
            onClick={toggleTide}
          >
            <Companion mood={isTideRunning ? "watch" : "idle"} />
          </button>
          <CodeProfileCard />
        </div>
      </div>
    </div>
  );
};

export default WelcomePage;
