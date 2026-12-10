import { useState } from "react";
import "./App.css";
import type { TabFileKey } from "./constants/constants";
import Footer from "./components/footer/Footer";
import Header from "./components/header/Header";
import MainSection from "./components/mainSection/MainSection";
import { useTheme } from "./hooks/useTheme";

function App() {
  const { theme, toggleTheme } = useTheme();
  const [activeFileKey, setActiveFileKey] = useState<TabFileKey>("welcome");

  return (
    <div className="app-wrap">
      <Header />
      <main className="body-section">
        <MainSection onActiveFileChange={setActiveFileKey} />
      </main>
      <Footer
        activeFileKey={activeFileKey}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    </div>
  );
}

export default App;
