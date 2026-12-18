import { useId, useState } from "react";
import { FiChevronRight } from "react-icons/fi";
import { CONTACT_FORM_COPY } from "../../constants/constants";
import CodeLines from "../codeCard/CodeLines";
import Collapse from "../collapse/Collapse";
import type { CodeLine } from "../codeCard/codeTokens";
import "../../styles/codeCard.css";

/** A collapsed preview still shows this many source lines. */
const COLLAPSED_LINE_COUNT = 3;

type ContactPreviewProps = {
  lines: readonly CodeLine[];
  /** Narrow panes clamp the preview to a few lines behind a toggle on the header. */
  collapsible: boolean;
};

const ContactPreview = ({ lines, collapsible }: ContactPreviewProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const codeId = useId();
  const isCollapsed = collapsible && !isOpen;

  return (
    <section
      className="contact-preview"
      aria-label={CONTACT_FORM_COPY.previewAriaLabel}
      data-open={collapsible ? isOpen : undefined}
    >
      {collapsible ? (
        <button
          type="button"
          className="code-card-header contact-preview-header contact-preview-toggle"
          aria-expanded={isOpen}
          aria-controls={codeId}
          onClick={() => setIsOpen((open) => !open)}
        >
          <FiChevronRight className="contact-preview-chevron" aria-hidden="true" />
          <span className="code-card-dot" aria-hidden="true" />
          <span className="code-card-filename">{CONTACT_FORM_COPY.previewFileName}</span>
        </button>
      ) : (
        <p className="code-card-header contact-preview-header">
          <span className="code-card-dot" aria-hidden="true" />
          <span className="code-card-filename">{CONTACT_FORM_COPY.previewFileName}</span>
        </p>
      )}
      <div
        className="contact-preview-body"
        id={codeId}
        data-collapsed={collapsible ? String(isCollapsed) : undefined}
      >
        {collapsible ? (
          <>
            <pre className="contact-preview-code">
              <CodeLines lines={lines.slice(0, COLLAPSED_LINE_COUNT)} wrap />
            </pre>
            <Collapse open={isOpen}>
              <pre className="contact-preview-code">
                <CodeLines
                  lines={lines.slice(COLLAPSED_LINE_COUNT)}
                  startAt={COLLAPSED_LINE_COUNT + 1}
                  wrap
                />
              </pre>
            </Collapse>
          </>
        ) : (
          <pre className="contact-preview-code">
            <CodeLines lines={lines} wrap />
          </pre>
        )}
      </div>
    </section>
  );
};

export default ContactPreview;
