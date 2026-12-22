import { useState } from "react";
import { PROJECTS_COPY } from "../../constants/constants";
import ProjectCompanion from "../companion/ProjectCompanion";
import FadeImage from "./FadeImage";
import ImageLightbox from "./ImageLightbox";
import { liveHost, toFileName, type ProjectItem } from "./projectDisplay";
import "./PeekGallery.css";

type Shot = "front" | "back";
const SHOTS: readonly Shot[] = ["front", "back"];

type PeekGalleryProps = {
  project: ProjectItem;
  /** True while the companion is at the Live Demo button, in the summary above. */
  companionAway: boolean;
};

/** A small copy of the wide layout's preview: one screenshot, thumbnails, tap to enlarge. */
const PeekGallery = ({ project, companionAway }: PeekGalleryProps) => {
  const [shot, setShot] = useState<Shot>("front");
  const [enlarged, setEnlarged] = useState(false);

  const title = project.projectName;
  const host = project.projectLink.live ? liveHost(project.projectLink.live) : null;
  const alt = PROJECTS_COPY.screenshotAlt(title);

  return (
    <div className="peek-gallery">
      <div className="peek-gallery__stage">
        <ProjectCompanion projectName={title} shot={shot} away={companionAway} emerges />
        <div className="peek-gallery__browser">
          <div className="peek-gallery__bar">
            <span className="peek-gallery__dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="peek-gallery__url">{host ?? toFileName(project.slug)}</span>
          </div>
          <button
            type="button"
            className="peek-gallery__screen"
            aria-label={PROJECTS_COPY.enlargeLabel(title)}
            onClick={() => setEnlarged(true)}
          >
            <FadeImage src={project.projectImg[shot]} alt={alt} />
          </button>
        </div>
      </div>

      <div className="peek-gallery__thumbs">
        {SHOTS.map((key, index) => (
          <button
            key={key}
            type="button"
            className="peek-gallery__thumb"
            aria-pressed={shot === key}
            aria-label={PROJECTS_COPY.thumbnailAriaLabel(title, index + 1)}
            onClick={() => setShot(key)}
          >
            <FadeImage src={project.projectImg[key]} alt="" loading="lazy" />
          </button>
        ))}
      </div>

      {enlarged && (
        <ImageLightbox
          src={project.projectImg[shot]}
          alt={alt}
          onClose={() => setEnlarged(false)}
        />
      )}
    </div>
  );
};

export default PeekGallery;
