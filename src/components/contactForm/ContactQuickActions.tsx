import { FiMail, FiPhone } from "react-icons/fi";
import { CONTACT_FORM_COPY, CONTACT_INFO } from "../../constants/constants";

const ContactQuickActions = () => (
  <nav className="contact-quick-actions" aria-label={CONTACT_FORM_COPY.quickActionsAriaLabel}>
    <a className="contact-quick-action" href={`mailto:${CONTACT_INFO.email}`}>
      <FiMail aria-hidden="true" />
      <span className="contact-quick-action-text">{CONTACT_INFO.email}</span>
    </a>
    <a className="contact-quick-action" href={CONTACT_INFO.phoneHref}>
      <FiPhone aria-hidden="true" />
      <span className="contact-quick-action-text">{CONTACT_INFO.phoneDisplay}</span>
    </a>
  </nav>
);

export default ContactQuickActions;
