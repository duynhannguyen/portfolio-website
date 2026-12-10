import { FiMail, FiPhone } from "react-icons/fi";
import { CONTACT_FORM_COPY, CONTACT_INFO } from "../../constants/constants";
import "./ContactSection.css";

const ContactSection = () => {
  return (
    <section aria-label={CONTACT_FORM_COPY.sidebarAriaLabel}>
      <ul className="contact">
        <li>
          <a className="contact__link" href={`mailto:${CONTACT_INFO.email}`}>
            <FiMail className="contact__icon" aria-hidden="true" />
            <span className="contact__text">{CONTACT_INFO.email}</span>
          </a>
        </li>
        <li>
          <a className="contact__link" href={CONTACT_INFO.phoneHref}>
            <FiPhone className="contact__icon" aria-hidden="true" />
            <span className="contact__text">{CONTACT_INFO.phoneDisplay}</span>
          </a>
        </li>
      </ul>
    </section>
  );
};

export default ContactSection;
