import { useId, useState } from "react";
import Highlight from "react-highlight";
import { FiChevronRight } from "react-icons/fi";
import { CONTACT_FORM_COPY } from "../../constants/constants";

type ContactPreviewProps = {
  code: string;
  /** Narrow panes clamp the preview to a few lines behind a toggle on the header. */
  collapsible: boolean;
};

const ContactPreview = ({ code, collapsible }: ContactPreviewProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const codeId = useId();

  return (
    <section
      className="contact-preview"
      aria-label={CONTACT_FORM_COPY.previewAriaLabel}
      data-open={collapsible ? isOpen : undefined}
    >
      {collapsible ? (
        <button
          type="button"
          className="contact-preview-header contact-preview-toggle"
          aria-expanded={isOpen}
          aria-controls={codeId}
          onClick={() => setIsOpen((open) => !open)}
        >
          <FiChevronRight className="contact-preview-chevron" aria-hidden="true" />
          {CONTACT_FORM_COPY.previewFileName}
        </button>
      ) : (
        <p className="contact-preview-header">{CONTACT_FORM_COPY.previewFileName}</p>
      )}
      <div
        className="contact-preview-body"
        id={codeId}
        data-collapsed={collapsible && !isOpen ? "true" : undefined}
      >
        <Highlight className="preview-code javascript">{code}</Highlight>
      </div>
    </section>
  );
};

export default ContactPreview;
