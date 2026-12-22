import { useForm } from "react-hook-form";
import "./ContactForm.css";
import { useEffect, useRef, useState } from "react";
import { FiArrowRight } from "react-icons/fi";
import {
  CONTACT_FORM_COPY,
  CONTACT_FORM_ERROR_IDS,
  CONTACT_FORM_LIMITS,
  CONTACT_PREVIEW_DATE_FORMAT,
  EMAIL_PATTERN,
} from "../../constants/constants";
import type { ContactFormStatus } from "../../constants/constants";
import { useContainerNarrow } from "../../hooks/useContainerNarrow";
import MailAPI from "../../services/mailAPI";
import Loading from "../loading/Loading";
import ContactCompanion from "../companion/ContactCompanion";
import Companion from "../companion/Companion";
import ContactPreview from "./ContactPreview";
import { buildContactPreviewLines } from "./contactPreviewLines";
import ContactQuickActions from "./ContactQuickActions";

export type FormEmailValues = {
  name?: string;
  email?: string;
  message?: string;
};

const ContactForm = () => {
  const { ref, isNarrow } = useContainerNarrow();
  const [inputValue, setInputValue] = useState<FormEmailValues>({
    name: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = useState<ContactFormStatus>("Idle");
  const delayedTimer = useRef<ReturnType<typeof setTimeout>>();
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormEmailValues>({
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

  useEffect(() => {
    const subscription = watch((data) => {
      setInputValue({
        name: data.name,
        email: data.email,
        message: data.message,
      });
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [watch]);

  useEffect(() => () => clearTimeout(delayedTimer.current), []);

  const formattedDate = new Date().toLocaleDateString(
    CONTACT_PREVIEW_DATE_FORMAT.locale,
    CONTACT_PREVIEW_DATE_FORMAT.options,
  );

  const onSubmit = async (data: FormEmailValues) => {
    setStatus("Idle");
    delayedTimer.current = setTimeout(() => {
      setStatus("Delayed");
    }, CONTACT_FORM_LIMITS.delayedNoticeMs);
    try {
      await MailAPI.sendMail(data);
      reset();
      setStatus("Success");
    } catch {
      setStatus("Error");
    } finally {
      clearTimeout(delayedTimer.current);
    }
  };

  const previewLines = buildContactPreviewLines(inputValue, formattedDate);

  const preview = (
    <div className="contact-form__preview">
      {/* After a send the companion waves on the thank-you card instead. */}
      {status !== "Success" && (
        <ContactCompanion
          typed={Object.values(inputValue).join("\n")}
          failed={status === "Error"}
        />
      )}
      <ContactPreview lines={previewLines} collapsible={isNarrow} />
    </div>
  );

  const {
    name: nameErrorId,
    email: emailErrorId,
    message: messageErrorId,
  } = CONTACT_FORM_ERROR_IDS;

  return (
    <div
      ref={ref}
      className="contact-form"
      data-layout={isNarrow ? "narrow" : "wide"}
    >
      {isNarrow && <ContactQuickActions />}
      <div className="contact-form__submit">
        {status === "Success" ? (
          <div className="email-noti" role="status">
            <Companion mood="wave" />
            <h3 className="email-noti-title">{CONTACT_FORM_COPY.success.title}</h3>
            <p className="email-noti-message">{CONTACT_FORM_COPY.success.body}</p>
            <button
              type="button"
              onClick={() => {
                setStatus("Idle");
              }}
              className="email-noti-btn"
            >
              {CONTACT_FORM_COPY.success.resetLabel}
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="form-submit"
            aria-label={CONTACT_FORM_COPY.formAriaLabel}
            noValidate
          >
            {status === "Error" && (
              <p
                role="alert"
                className="form-submit__banner form-submit__banner--error"
              >
                {CONTACT_FORM_COPY.errorNotice}
              </p>
            )}
            {status === "Delayed" && (
              <p
                role="status"
                className="form-submit__banner form-submit__banner--warning"
              >
                {CONTACT_FORM_COPY.delayedNotice}
              </p>
            )}

            <div className="form-submit__field">
              <label className="form-submit__label" htmlFor="name-input">
                {CONTACT_FORM_COPY.fields.name}
              </label>
              <input
                {...register("name", {
                  required: CONTACT_FORM_COPY.validation.required,
                })}
                className="form-submit__input"
                id="name-input"
                type="text"
                autoComplete="name"
                aria-invalid={errors.name ? "true" : "false"}
                aria-describedby={errors.name ? nameErrorId : undefined}
              />
              {errors.name && (
                <p id={nameErrorId} className="form-submit__error-text">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="form-submit__field">
              <label className="form-submit__label" htmlFor="email-input">
                {CONTACT_FORM_COPY.fields.email}
              </label>
              <input
                {...register("email", {
                  required: CONTACT_FORM_COPY.validation.required,
                  pattern: {
                    value: EMAIL_PATTERN,
                    message: CONTACT_FORM_COPY.validation.invalidEmail,
                  },
                })}
                className="form-submit__input"
                id="email-input"
                type="email"
                autoComplete="email"
                aria-invalid={errors.email ? "true" : "false"}
                aria-describedby={errors.email ? emailErrorId : undefined}
              />
              {errors.email && (
                <p id={emailErrorId} className="form-submit__error-text">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="form-submit__field">
              <label className="form-submit__label" htmlFor="message-area">
                {CONTACT_FORM_COPY.fields.message}
              </label>
              <textarea
                {...register("message", {
                  required: CONTACT_FORM_COPY.validation.required,
                })}
                id="message-area"
                maxLength={CONTACT_FORM_LIMITS.messageMaxLength}
                className="form-submit__textarea"
                aria-invalid={errors.message ? "true" : "false"}
                aria-describedby={errors.message ? messageErrorId : undefined}
              />
              {errors.message && (
                <p id={messageErrorId} className="form-submit__error-text">
                  {errors.message.message}
                </p>
              )}
            </div>

            {isNarrow && preview}

            <button
              type="submit"
              className="form-submit__btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loading />
                  {CONTACT_FORM_COPY.submittingLabel}
                </>
              ) : (
                <>
                  {CONTACT_FORM_COPY.submitLabel}
                  <FiArrowRight aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
      {!isNarrow && (
        <div className="contact-form__aside">{preview}</div>
      )}
    </div>
  );
};

export default ContactForm;
