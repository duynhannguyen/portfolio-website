import { useEffect, useRef } from "react";
import { FiX } from "react-icons/fi";
import { PROJECTS_COPY } from "../../constants/constants";
import "./ImageLightbox.css";

type ImageLightboxProps = {
  src: string;
  alt: string;
  onClose: () => void;
};

/**
 * Shows one image as large as the screen allows, in a native modal `<dialog>`: the
 * browser makes the page inert, handles Esc and the back gesture, and returns focus to
 * the button that opened it. Mount it to open it; `onClose` runs when it closes.
 */
const ImageLightbox = ({ src, alt, onClose }: ImageLightboxProps) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="image-lightbox"
      aria-label={alt}
      onClose={onClose}
      // A tap on the dark area around the image (the dialog itself) closes it.
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current?.close();
      }}
    >
      <img className="image-lightbox__img" src={src} alt={alt} decoding="async" />
      <button
        type="button"
        className="image-lightbox__close"
        aria-label={PROJECTS_COPY.closeImageLabel}
        autoFocus
        onClick={() => ref.current?.close()}
      >
        <FiX aria-hidden="true" />
      </button>
    </dialog>
  );
};

export default ImageLightbox;
