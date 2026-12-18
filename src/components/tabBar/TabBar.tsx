import { Key, KeyboardEvent, useEffect, useRef } from "react";
import { FiX } from "react-icons/fi";
import { ChildrenType, IDE_CHROME_COPY } from "../../constants/constants";
import FileIcon from "../fileIcon/FileIcon";
import { WORKSPACE_PANEL_ID, getTabId } from "../mainSection/workspaceTabs";
import "./TabBar.css";

export type TabBarProps = {
  tabs: ChildrenType[];
  onSelectTab: (key: Key) => void;
  onCloseTab: (key: Key) => void;
};

const TabBar = ({ tabs, onSelectTab, onCloseTab }: TabBarProps) => {
  const tabRefs = useRef(new Map<Key, HTMLButtonElement>());
  const refocusActiveTab = useRef(false);

  // After a keyboard action (notably Delete, which closes the focused tab),
  // focus moves to the newly active tab once the tab list has re-rendered, so
  // keyboard users stay in the tablist.
  useEffect(() => {
    if (!refocusActiveTab.current) return;
    refocusActiveTab.current = false;
    const activeTab = tabs.find((tab) => tab.isActive);
    if (activeTab) tabRefs.current.get(activeTab.key)?.focus();
  }, [tabs]);

  const activateAt = (index: number) => {
    const target = tabs[index];
    refocusActiveTab.current = true;
    onSelectTab(target.key);
    tabRefs.current.get(target.key)?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case "ArrowRight":
        activateAt((index + 1) % tabs.length);
        break;
      case "ArrowLeft":
        activateAt((index - 1 + tabs.length) % tabs.length);
        break;
      case "Home":
        activateAt(0);
        break;
      case "End":
        activateAt(tabs.length - 1);
        break;
      case "Delete":
        refocusActiveTab.current = true;
        onCloseTab(tabs[index].key);
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  return (
    <div className="tab-bar-wrap" role="tablist" aria-label={IDE_CHROME_COPY.openFilesLabel}>
      {tabs.map((tab, index) => (
        <div
          key={tab.key}
          role="presentation"
          className={`tab-container${tab.isActive ? " active-tab-container" : ""}`}
        >
          <button
            type="button"
            role="tab"
            id={getTabId(tab.key)}
            aria-selected={tab.isActive}
            aria-controls={WORKSPACE_PANEL_ID}
            tabIndex={tab.isActive ? 0 : -1}
            ref={(element) => {
              if (element) tabRefs.current.set(tab.key, element);
              else tabRefs.current.delete(tab.key);
            }}
            className="tab-select"
            onClick={() => onSelectTab(tab.key)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <FileIcon />
            {tab.title}
          </button>
          <button
            type="button"
            tabIndex={-1}
            className="close-mark"
            aria-label={IDE_CHROME_COPY.closeTabLabel(tab.title)}
            onClick={() => onCloseTab(tab.key)}
          >
            <FiX aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default TabBar;
