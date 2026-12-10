import ActivityBar from "../activityBar/ActivityBar";
import { IDE_CHROME_COPY } from "../../constants/constants";
import "./NavigateSection.css";
export type NavigateSectionProps = {
  folderTitle: string;
  clickToFolded: (title: string) => void;
};

const NavigateSection = ({
  clickToFolded,
  folderTitle,
}: NavigateSectionProps) => {
  return (
    <nav className="navigate-section-wrap" aria-label={IDE_CHROME_COPY.activityBarLabel}>
      <ActivityBar clickToFolded={clickToFolded} folderTitle={folderTitle} />
    </nav>
  );
};

export default NavigateSection;
