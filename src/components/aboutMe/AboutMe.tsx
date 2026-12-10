import { FiArrowUpRight } from "react-icons/fi";
import {
  ABOUT_ME_META,
  ABOUT_ME_SECTIONS,
  CV_PATH,
} from "../../constants/constants";
import "./AboutMe.css";

const AboutMe = () => (
  <article className="about-me">
    <header className="about-me-header">
      <h1 className="about-me-title">{ABOUT_ME_META.title}</h1>
      <p className="about-me-intro">{ABOUT_ME_META.intro}</p>
    </header>

    <div className="about-me-cards">
      {ABOUT_ME_SECTIONS.map((section) => (
        <section
          className="about-me-card"
          key={section.id}
          aria-labelledby={`about-me-${section.id}`}
        >
          <h2 className="about-me-card-heading" id={`about-me-${section.id}`}>
            {section.heading}
          </h2>
          <p className="about-me-card-period">{section.period}</p>
          <p className="about-me-card-summary">{section.summary}</p>
          <ul className="about-me-highlights">
            {section.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>

    <section className="about-me-stack" aria-labelledby="about-me-stack-heading">
      <h2 className="about-me-stack-heading" id="about-me-stack-heading">
        {ABOUT_ME_META.coreStackHeading}
      </h2>
      <ul className="about-me-badges">
        {ABOUT_ME_META.coreStack.map((tech) => (
          <li key={tech}>{tech}</li>
        ))}
      </ul>
      <a
        className="about-me-cv"
        href={CV_PATH}
        target="_blank"
        rel="noopener noreferrer"
      >
        {ABOUT_ME_META.cvButtonLabel}
        <FiArrowUpRight aria-hidden="true" />
      </a>
    </section>
  </article>
);

export default AboutMe;
