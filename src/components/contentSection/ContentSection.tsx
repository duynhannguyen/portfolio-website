import { Key } from "react";
import { ChildrenType, projectList } from "../../constants/constants";
import TabBar from "../tabBar/TabBar";
import "./ContentSection.css";
import Project from "../project/Project";
import { WORKSPACE_PANEL_ID, getTabId } from "../mainSection/workspaceTabs";

type ContentSectionProps = {
  tabs: ChildrenType[];
  onSelectTab: (key: Key) => void;
  onCloseTab: (key: Key) => void;
  myProjects: typeof projectList;
};

const ContentSection = ({
  tabs,
  onSelectTab,
  onCloseTab,
  myProjects,
}: ContentSectionProps) => {
  const activeTab = tabs.find((tab) => tab.isActive);

  return (
    <div className="content-section-container">
      <TabBar
        tabs={tabs}
        onSelectTab={onSelectTab}
        onCloseTab={onCloseTab}
      />
      <div
        className="content-section-wrap"
        role="tabpanel"
        id={WORKSPACE_PANEL_ID}
        aria-labelledby={activeTab ? getTabId(activeTab.key) : undefined}
      >
        {activeTab?.key === "projects" ? (
          <Project myProjects={myProjects} />
        ) : (
          activeTab?.component
        )}
      </div>
    </div>
  );
};

export default ContentSection;
