import "./ProjectFillter.css";
import { FiCheck } from "react-icons/fi";
import { PROJECTS_COPY, techList } from "../../constants/constants";

type ProjectFillterProps = {
  fillterOptions: string[];
  getFillter: (option: string) => void;
  onClearFilters?: () => void;
};

const ProjectFillter = ({
  getFillter,
  fillterOptions,
  onClearFilters,
}: ProjectFillterProps) => {
  return (
    <div className="fillter-option-wrap">
      <div className="fillter-toolbar">
        {onClearFilters && fillterOptions.length > 0 && (
          <button
            type="button"
            className="fillter-clear"
            onClick={onClearFilters}
          >
            <span>{PROJECTS_COPY.filterClearLabel}</span>
            <span className="fillter-count">{fillterOptions.length}</span>
          </button>
        )}
      </div>
      {/* techList is pre-sorted in constants; never sort it here. */}
      {techList.map((tech) => (
        <label key={tech.name} className="fillter-option">
          <span className="fillter-checkbox">
            <input
              type="checkbox"
              checked={fillterOptions.includes(tech.name)}
              onChange={() => getFillter(tech.name)}
            />
            <FiCheck className="fillter-check" aria-hidden="true" />
          </span>
          <span className="frameWork-icon" aria-hidden="true">
            {tech.icon}
          </span>
          <span className="frameWork-text">{tech.name}</span>
        </label>
      ))}
    </div>
  );
};

export default ProjectFillter;
