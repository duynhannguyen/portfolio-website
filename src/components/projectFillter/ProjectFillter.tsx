import "./ProjectFillter.css";
import { FiCheck } from "react-icons/fi";
import { PROJECTS_COPY, techList } from "../../constants/constants";

type ProjectFillterProps = {
  fillterOptions: string[];
  /** Visible projects per tag (see countProjectsByTag). */
  tagCounts: Record<string, number>;
  getFillter: (option: string) => void;
};

const countId = (tech: string) =>
  `fillter-count-${tech.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

/** Clear action for the sidebar heading row; the caller renders it only while a filter is active. */
export const FilterClearButton = ({
  count,
  onClear,
}: {
  count: number;
  onClear: () => void;
}) => (
  <button type="button" className="fillter-clear" onClick={onClear}>
    <span>{PROJECTS_COPY.filterClearLabel}</span>
    <span className="fillter-count">{count}</span>
  </button>
);

const ProjectFillter = ({
  getFillter,
  fillterOptions,
  tagCounts,
}: ProjectFillterProps) => {
  return (
    <div className="fillter-option-wrap">
      {/* techList is pre-sorted in constants; never sort it here. */}
      {techList.map((tech) => {
        const count = tagCounts[tech.name] ?? 0;
        const checked = fillterOptions.includes(tech.name);
        const describedBy = countId(tech.name);
        return (
          <div key={tech.name} className="fillter-row">
            <label
              className={`fillter-option${
                count === 0 && !checked ? " fillter-option--empty" : ""
              }`}
            >
              <span className="fillter-checkbox">
                <input
                  type="checkbox"
                  checked={checked}
                  aria-describedby={describedBy}
                  onChange={() => getFillter(tech.name)}
                />
                <FiCheck className="fillter-check" aria-hidden="true" />
              </span>
              <span className="frameWork-icon" aria-hidden="true">
                {tech.icon}
              </span>
              <span className="frameWork-text">{tech.name}</span>
            </label>
            {/* Beside the label, not in it: the label text (and so the checkbox
                name) stays the plain tech name. It overlays the row's right edge
                and lets clicks through to the label. */}
            <span className="fillter-option-count" aria-hidden="true">
              {count}
            </span>
            {/* Hidden, yet still read as the checkbox's description; the visible number above is aria-hidden. */}
            <span id={describedBy} hidden>
              {PROJECTS_COPY.filterCountLabel(count)}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default ProjectFillter;
