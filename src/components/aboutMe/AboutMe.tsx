import { useState } from "react";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import {
  ABOUT_ME_META,
  ABOUT_ME_SECTIONS,
  CV_PATH,
} from "../../constants/constants";
import { useContainerNarrow } from "../../hooks/useContainerNarrow";
import Companion from "../companion/Companion";
import { STITCH_ACT } from "../companion/figures/figure";
import { useInterest } from "../companion/useInterest";
import AboutMeCard from "./AboutMeCard";
import "./AboutMe.css";

/** The garment technology years: the stitching that every companion has comes from them. */
const GARMENT_SECTION_ID = "hutech-education";

export type AboutMeProps = { onOpenWorkExperience?: () => void };

const AboutMe = ({ onOpenWorkExperience }: AboutMeProps) => {
  const { ref, isNarrow } = useContainerNarrow<HTMLElement>();
  const { isInterested: isCvInterest, interestHandlers } = useInterest();
  const [isAtGarment, setIsAtGarment] = useState(false);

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
          <div className="about-me-actions">
            {onOpenWorkExperience && (
              <button
                type="button"
                className="about-me-work-exp"
                onClick={onOpenWorkExperience}
              >
                {ABOUT_ME_META.workExperienceButtonLabel}
                <FiArrowRight aria-hidden="true" />
              </button>
            )}
            <a
              className="about-me-cv"
              href={CV_PATH}
              target="_blank"
              rel="noopener noreferrer"
              {...interestHandlers}
            >
              {ABOUT_ME_META.cvButtonLabel}
              <FiArrowUpRight aria-hidden="true" />
            </a>
            <Companion
              className="about-me-companion"
              mood={isCvInterest ? "wave" : "idle"}
              act={isAtGarment ? STITCH_ACT : undefined}
            />
          </div>
        </section>
      </div>

      <div className="about-me-cards">
        {ABOUT_ME_SECTIONS.map((section) => (
          <AboutMeCard
            key={section.id}
            section={section}
            collapsible={isNarrow}
            onHover={section.id === GARMENT_SECTION_ID ? setIsAtGarment : undefined}
          />
        ))}
      </div>
    </article>
  );
};

export default AboutMe;
