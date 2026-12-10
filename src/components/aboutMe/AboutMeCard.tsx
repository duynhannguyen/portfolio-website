import { useId, useState } from "react";
import { FiChevronRight } from "react-icons/fi";
import type { AboutMeSection } from "../../constants/constants";

type AboutMeCardProps = {
  section: AboutMeSection;
  /** Narrow panes hide the highlights behind a toggle on the heading. */
  collapsible: boolean;
};

const AboutMeCard = ({ section, collapsible }: AboutMeCardProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const headingId = `about-me-${section.id}`;
  const highlightsId = useId();
  const showHighlights = !collapsible || isOpen;

  return (
    <section
      className="about-me-card"
      aria-labelledby={headingId}
      data-open={collapsible ? isOpen : undefined}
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
      {showHighlights && (
        <ul className="about-me-highlights" id={highlightsId}>
          {section.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default AboutMeCard;
