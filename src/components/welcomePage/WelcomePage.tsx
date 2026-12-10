import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { CV_PATH, WELCOME_COPY } from "../../constants/constants";
import type { OpenableFileKey } from "../mainSection/workspaceTabs";
import CodeProfileCard from "./CodeProfileCard";
import "./WelcomePage.css";

export type WelcomePageProps = {
  onOpenFile: (target: OpenableFileKey) => void;
};

const WelcomePage = ({ onOpenFile }: WelcomePageProps) => (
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
    <CodeProfileCard />
  </div>
);

export default WelcomePage;
