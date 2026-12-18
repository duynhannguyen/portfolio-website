import { FiArrowUpRight, FiGithub } from "react-icons/fi";
import { CV_PATH, GITHUB_URL, IDE_CHROME_COPY } from "../../constants/constants";
import "./Header.css";

const Header = () => {
  return (
    <header className="header-wrap">
      <div className="header-dots" aria-hidden="true">
        <span className="header-dot header-dot-coral" />
        <span className="header-dot header-dot-sand" />
        <span className="header-dot header-dot-aqua" />
      </div>
      <div className="header-title">
        {IDE_CHROME_COPY.workspaceName}
        <span className="header-title-project">
          {" — "}
          {IDE_CHROME_COPY.workspaceProject}
        </span>
      </div>
      <nav className="header-links">
        <a
          href={CV_PATH}
          target="_blank"
          rel="noopener noreferrer"
          className="header-link header-link-cv"
        >
          {IDE_CHROME_COPY.cvLabel}
          <FiArrowUpRight className="header-link-icon" aria-hidden="true" />
        </a>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="header-link"
          aria-label={IDE_CHROME_COPY.githubLabel}
        >
          <FiGithub className="header-link-icon" aria-hidden="true" />
          <span className="header-link-label">{IDE_CHROME_COPY.githubLabel}</span>
        </a>
      </nav>
    </header>
  );
};

export default Header;
