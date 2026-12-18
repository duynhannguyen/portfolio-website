import { useState } from "react";
import type { CSSProperties } from "react";
import "./ActivityBar.css";
import { NavigateSectionProps } from "../navigateSection/NavigateSection";
import { iconList } from "../../constants/constants";

type ActivityBarProps = NavigateSectionProps;

const ActivityBar = ({ clickToFolded, folderTitle }: ActivityBarProps) => {
  const activeIndex = iconList.findIndex((item) => item.title === folderTitle);
  // One marker slides between the buttons. With nothing active it stays on the last
  // button it marked and fades out there, rather than sliding away.
  const [markerIndex, setMarkerIndex] = useState(Math.max(activeIndex, 0));
  if (activeIndex >= 0 && activeIndex !== markerIndex) {
    setMarkerIndex(activeIndex);
  }

  return (
    <div className="activity-bar-wrap">
      <div
        className="activity-bar-track"
        style={{ "--marker-index": markerIndex } as CSSProperties}
      >
        {iconList.map((item, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              type="button"
              key={item.title}
              className={`icon-element${isActive ? " is-active" : ""}`}
              aria-label={item.title}
              aria-pressed={isActive}
              onClick={() => clickToFolded(item.title)}
            >
              {item.icon}
            </button>
          );
        })}
        <span
          className="activity-bar-marker"
          data-visible={activeIndex >= 0}
          aria-hidden="true"
        />
      </div>
    </div>
  );
};

export default ActivityBar;
