import { useState } from "react";
import "./App.css";
import { projectList } from "./constants/constants";
import type { ProjectCounts, TabFileKey } from "./constants/constants";
import Footer from "./components/footer/Footer";
import Header from "./components/header/Header";
import MainSection from "./components/mainSection/MainSection";
import { useTheme } from "./hooks/useTheme";

function App() {
  const { theme, toggleTheme } = useTheme();
  const [activeFileKey, setActiveFileKey] = useState<TabFileKey>("welcome");
  const [projectCounts, setProjectCounts] = useState<ProjectCounts>({
    shown: projectList.length,
    total: projectList.length,
  });

  return (
    <div className="app-wrap">
      <Header />
      <main className="body-section">
        <MainSection
          onActiveFileChange={setActiveFileKey}
          onVisibleProjectsChange={setProjectCounts}
        />
      </main>
      <Footer
        activeFileKey={activeFileKey}
        theme={theme}
        onToggleTheme={toggleTheme}
        projectCounts={projectCounts}
      />
    </div>
  );
}

export default App;
