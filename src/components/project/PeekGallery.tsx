import { useState } from "react";
import { PROJECTS_COPY } from "../../constants/constants";
import ProjectCompanion from "../companion/ProjectCompanion";
import FadeImage from "./FadeImage";
import ImageLightbox from "./ImageLightbox";
import { liveHost, toFileName, type ProjectItem } from "./projectDisplay";
import "./PeekGallery.css";

type PeekGalleryProps = {
  project: ProjectItem;
  /** True while the companion is at the Live Demo button, in the summary above. */
  companionAway: boolean;
};

/** A small copy of the wide layout's preview: one screenshot, thumbnails, tap to enlarge. */
const PeekGallery = ({ project, companionAway }: PeekGalleryProps) => {
  const [shot, setShot] = useState(0);
  const [enlarged, setEnlarged] = useState(false);

  const title = project.projectName;
  const host = project.projectLink.live ? liveHost(project.projectLink.live) : null;
  const { src, caption } = project.projectShots[shot];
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
            <FadeImage src={src} alt={alt} />
          </button>
        </div>
      </div>

      {caption && <p className="peek-gallery__caption">{caption}</p>}

      <div className="peek-gallery__thumbs">
        {project.projectShots.map((item, index) => (
          <button
            key={item.src}
            type="button"
            className="peek-gallery__thumb"
            aria-pressed={shot === index}
            aria-label={PROJECTS_COPY.thumbnailAriaLabel(title, index + 1, item.caption)}
            onClick={() => setShot(index)}
          >
            <FadeImage src={item.src} alt="" loading="lazy" />
          </button>
        ))}
      </div>

      {enlarged && (
        <ImageLightbox
          src={src}
          alt={alt}
          onClose={() => setEnlarged(false)}
        />
      )}
    </div>
  );
};

export default PeekGallery;
