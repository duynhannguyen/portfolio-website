import "./ActivityBar.css";
import { NavigateSectionProps } from "../navigateSection/NavigateSection";
import { iconList } from "../../constants/constants";

type ActivityBarProps = NavigateSectionProps;

const ActivityBar = ({ clickToFolded, folderTitle }: ActivityBarProps) => {
  return (
    <div className="activity-bar-wrap">
      {iconList.map((item) => {
        const isActive = folderTitle === item.title;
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
    </div>
  );
};

export default ActivityBar;
