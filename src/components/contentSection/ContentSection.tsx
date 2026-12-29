import { Key, useLayoutEffect, useRef } from "react";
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
  activeFilters: string[];
  onClearFilters: () => void;
};

const ContentSection = ({
  tabs,
  onSelectTab,
  onCloseTab,
  myProjects,
  activeFilters,
  onClearFilters,
}: ContentSectionProps) => {
  const activeTab = tabs.find((tab) => tab.isActive);

  // All tabs share this scroll container, so a newly selected one must start at the top.
  const panelRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (panelRef.current) panelRef.current.scrollTop = 0;
  }, [activeTab?.key]);

  return (
    <div className="content-section-container">
      <TabBar
        tabs={tabs}
        onSelectTab={onSelectTab}
        onCloseTab={onCloseTab}
      />
      <div
        ref={panelRef}
        className="content-section-wrap"
        role="tabpanel"
        id={WORKSPACE_PANEL_ID}
        aria-labelledby={activeTab ? getTabId(activeTab.key) : undefined}
      >
        {activeTab && (
          // Keyed by tab: a view still mounts and unmounts as before (it keeps no
          // state across tabs), and the incoming one fades in.
          <div key={activeTab.key} className="content-view">
            {activeTab.key === "projects" ? (
              <Project
                myProjects={myProjects}
                activeFilters={activeFilters}
                onClearFilters={onClearFilters}
              />
            ) : (
              activeTab.component
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContentSection;
