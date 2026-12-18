import { FiArrowUpRight } from "react-icons/fi";
import {
  ABOUT_ME_META,
  ABOUT_ME_SECTIONS,
  CV_PATH,
} from "../../constants/constants";
import { useContainerNarrow } from "../../hooks/useContainerNarrow";
import AboutMeCard from "./AboutMeCard";
import "./AboutMe.css";

const AboutMe = () => {
  const { ref, isNarrow } = useContainerNarrow<HTMLElement>();

  return (
    <article
      ref={ref}
      className="about-me"
      data-layout={isNarrow ? "narrow" : "wide"}
    >
      <div className="about-me-identity">
        <header className="about-me-header">
          <h1 className="about-me-title">{ABOUT_ME_META.title}</h1>
          <p className="about-me-intro">{ABOUT_ME_META.intro}</p>
        </header>

        <section className="about-me-stack" aria-labelledby="about-me-stack-heading">
          <h2 className="about-me-stack-heading" id="about-me-stack-heading">
            {ABOUT_ME_META.coreStackHeading}
          </h2>
          <ul className="chip-list">
            {ABOUT_ME_META.coreStack.map((tech) => (
              <li key={tech} className="chip">
                {tech}
              </li>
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
      </div>

      <div className="about-me-cards">
        {ABOUT_ME_SECTIONS.map((section) => (
          <AboutMeCard key={section.id} section={section} collapsible={isNarrow} />
        ))}
      </div>
    </article>
  );
};

export default AboutMe;
