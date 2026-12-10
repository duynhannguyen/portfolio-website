import { FiGitBranch, FiMoon, FiSun } from "react-icons/fi";
import { IDE_CHROME_COPY, WORKSPACE_FILES } from "../../constants/constants";
import type { ProjectCounts, TabFileKey, ThemeMode } from "../../constants/constants";
import "./Footer.css";

type FooterProps = {
  activeFileKey: TabFileKey;
  theme: ThemeMode;
  onToggleTheme: () => void;
  projectCounts?: ProjectCounts;
};

const Footer = ({
  activeFileKey,
  theme,
  onToggleTheme,
  projectCounts,
}: FooterProps) => {
  const isDark = theme === "dark";
  const activeFile = WORKSPACE_FILES[activeFileKey];
  const ThemeIcon = isDark ? FiMoon : FiSun;

  return (
    <footer className="footer-wrap">
      <div className="footer-cluster">
        <span className="footer-item footer-availability">
          <span className="footer-status-dot" aria-hidden="true" />
          <span className="footer-availability-text">
            {IDE_CHROME_COPY.statusAvailability}
          </span>
        </span>
        <span className="footer-item footer-branch">
          <FiGitBranch className="footer-icon" aria-hidden="true" />
          {IDE_CHROME_COPY.gitBranch}
        </span>
        {activeFileKey === "projects" && projectCounts && (
          <span className="footer-item">
            {IDE_CHROME_COPY.projectCountLabel(
              projectCounts.shown,
              projectCounts.total
            )}
          </span>
        )}
      </div>
      <div className="footer-cluster">
        <span className="footer-item footer-file" title={activeFile.filename}>
          {activeFile.language}
        </span>
        <span className="footer-item footer-encoding">{IDE_CHROME_COPY.encoding}</span>
        <button
          type="button"
          className="footer-theme-toggle"
          onClick={onToggleTheme}
          aria-pressed={isDark}
          aria-label={IDE_CHROME_COPY.themeToggleLabel}
        >
          <ThemeIcon className="footer-icon" aria-hidden="true" />
          <span className="footer-theme-label">
            {IDE_CHROME_COPY.themeLabels[theme]}
          </span>
        </button>
      </div>
    </footer>
  );
};

export default Footer;
