import { useId, useState } from "react";
import { FiChevronRight } from "react-icons/fi";
import type { AboutMeSection } from "../../constants/constants";
import Collapse from "../collapse/Collapse";

type AboutMeCardProps = {
  section: AboutMeSection;
  /** Narrow panes hide the highlights behind a toggle on the heading. */
  collapsible: boolean;
  /** Reports when the pointer enters and leaves the card. */
  onHover?: (hovered: boolean) => void;
};

const AboutMeCard = ({ section, collapsible, onHover }: AboutMeCardProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const headingId = `about-me-${section.id}`;
  const highlightsId = useId();
  const highlights = (
    <ul className="about-me-highlights chip-list chip-list--lead" id={highlightsId}>
      {section.highlights.map((highlight) => (
        <li key={highlight} className="chip">
          {highlight}
        </li>
      ))}
    </ul>
  );

  return (
    <section
      className="about-me-card"
      aria-labelledby={headingId}
      data-open={collapsible ? isOpen : undefined}
      onPointerEnter={() => onHover?.(true)}
      onPointerLeave={() => onHover?.(false)}
    >
      <h2 className="about-me-card-heading" id={headingId}>
        {collapsible ? (
          <button
            type="button"
            className="about-me-card-toggle"
            aria-expanded={isOpen}
            aria-controls={isOpen ? highlightsId : undefined}
            onClick={() => setIsOpen((open) => !open)}
          >
            <FiChevronRight className="about-me-card-chevron" aria-hidden="true" />
            {section.heading}
          </button>
        ) : (
          section.heading
        )}
      </h2>
      <p className="about-me-card-period">{section.period}</p>
      <p className="about-me-card-summary">{section.summary}</p>
      {collapsible ? <Collapse open={isOpen}>{highlights}</Collapse> : highlights}
    </section>
  );
};

export default AboutMeCard;
