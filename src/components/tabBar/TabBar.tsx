import { Key } from "react";
import { FiX } from "react-icons/fi";
import { ChildrenType } from "../../constants/constants";
import "./TabBar.css";

export type TabBarProps = {
  tabs: ChildrenType[];
  onSelectTab: (key: Key) => void;
  onCloseTab: (key: Key) => void;
};

const TabBar = ({ tabs, onSelectTab, onCloseTab }: TabBarProps) => {
  return (
    <div className="tab-bar-wrap" role="tablist" aria-label="Open files">
      {tabs.map((tab) => (
        <div
          key={tab.key}
          role="presentation"
          className={`tab-container${tab.isActive ? " active-tab-container" : ""}`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab.isActive}
            className="tab-select"
            onClick={() => onSelectTab(tab.key)}
          >
            {tab.title}
          </button>
          <button
            type="button"
            className="close-mark"
            aria-label={`Close ${tab.title}`}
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
