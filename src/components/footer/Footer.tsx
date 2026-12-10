import { FiGitBranch, FiMoon, FiSun } from "react-icons/fi";
import { IDE_CHROME_COPY, WORKSPACE_FILES } from "../../constants/constants";
import type { TabFileKey, ThemeMode } from "../../constants/constants";
import "./Footer.css";

type FooterProps = {
  activeFileKey: TabFileKey;
  theme: ThemeMode;
  onToggleTheme: () => void;
};

const Footer = ({ activeFileKey, theme, onToggleTheme }: FooterProps) => {
  const isDark = theme === "dark";
  const activeFile = WORKSPACE_FILES[activeFileKey];
  const ThemeIcon = isDark ? FiMoon : FiSun;

  return (
    <footer className="footer-wrap">
      <div className="footer-cluster">
        <span className="footer-item">
          <span className="footer-status-dot" aria-hidden="true" />
          {IDE_CHROME_COPY.statusAvailability}
        </span>
        <span className="footer-item">
          <FiGitBranch className="footer-icon" aria-hidden="true" />
          {IDE_CHROME_COPY.gitBranch}
        </span>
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
          aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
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
