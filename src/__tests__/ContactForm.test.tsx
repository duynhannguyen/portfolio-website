import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ContactForm from "../components/contactForm/ContactForm";
import { CONTACT_FORM_COPY, CONTACT_FORM_LIMITS, CONTACT_INFO } from "../constants/constants";
import MailAPI from "../services/mailAPI";
import { installContainerWidth } from "../test/containerWidth";

type SendMailResponse = Awaited<ReturnType<typeof MailAPI.sendMail>>;

const fillForm = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText(/_name/i), "Recruiter");
  await user.type(screen.getByLabelText(/_email/i), "hr@company.com");
  await user.type(screen.getByLabelText(/_message/i), "Let's interview!");
};

describe("ContactForm submission & live preview", () => {
  let dom: ReturnType<typeof installContainerWidth> | undefined;

  afterEach(() => {
    dom?.restore();
    dom = undefined;
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("preserves user input and shows an error alert instead of Success when MailAPI rejects", async () => {
    vi.spyOn(MailAPI, "sendMail").mockRejectedValueOnce(new Error("Network down"));
    const user = userEvent.setup();
    render(<ContactForm />);

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: /send/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/unable to send|failed|error/i);
    expect(screen.queryByText(/thank you/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/_name/i)).toHaveValue("Recruiter");
    expect(screen.getByLabelText(/_email/i)).toHaveValue("hr@company.com");
    expect(screen.getByLabelText(/_message/i)).toHaveValue("Let's interview!");
  });

  it("cancels the delayed-response notice when the send rejects", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.spyOn(MailAPI, "sendMail").mockRejectedValueOnce(new Error("Network down"));
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<ContactForm />);

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: /send/i }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(CONTACT_FORM_LIMITS.delayedNoticeMs + 1000);
    });

    expect(screen.queryByText(/taking longer/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/thank you/i)).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(/unable to send/i);
  });

  it("shows the delayed notice while a send is pending, then replaces it with the error on rejection", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    let rejectSend: (reason: Error) => void = () => undefined;
    vi.spyOn(MailAPI, "sendMail").mockReturnValueOnce(
      new Promise<SendMailResponse>((_resolve, reject) => {
        rejectSend = reject;
      }),
    );
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<ContactForm />);

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: /send/i }));

    await act(async () => {
      vi.advanceTimersByTime(CONTACT_FORM_LIMITS.delayedNoticeMs + 1000);
    });
    expect(screen.getByRole("status")).toHaveTextContent(/taking longer/i);

    await act(async () => {
      rejectSend(new Error("Timeout"));
    });
    expect(screen.queryByText(/taking longer/i)).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(/unable to send/i);
    expect(screen.getByLabelText(/_message/i)).toHaveValue("Let's interview!");
  });

  it("shows the thank-you card only after a successful send, then returns an empty form", async () => {
    vi.spyOn(MailAPI, "sendMail").mockResolvedValueOnce({ status: 200 } as SendMailResponse);
    const user = userEvent.setup();
    render(<ContactForm />);

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: /send/i }));

    expect(await screen.findByText(/thank you/i)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /send another message/i }));
    expect(screen.getByLabelText(/_name/i)).toHaveValue("");
    expect(screen.getByLabelText(/_message/i)).toHaveValue("");
  });

  it("does not steal focus when the form mounts", () => {
    render(<ContactForm />);
    expect(screen.getByLabelText(/_message/i)).not.toHaveFocus();
  });

  it("narrow: shows quick contact links and a collapsed preview that the toggle opens", async () => {
    dom = installContainerWidth(500);
    const user = userEvent.setup();
    render(<ContactForm />);

    const nav = screen.getByRole("navigation", { name: CONTACT_FORM_COPY.quickActionsAriaLabel });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("link", { name: CONTACT_INFO.email })).toHaveAttribute(
      "href",
      `mailto:${CONTACT_INFO.email}`,
    );
    expect(screen.getByRole("link", { name: CONTACT_INFO.phoneDisplay })).toHaveAttribute(
      "href",
      CONTACT_INFO.phoneHref,
    );

    const toggle = screen.getByRole("button", { name: new RegExp(CONTACT_FORM_COPY.previewFileName, "i") });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    const regionId = toggle.getAttribute("aria-controls");
    expect(regionId).toBeTruthy();
    expect(document.getElementById(regionId as string)).toBeInTheDocument();
    expect(document.querySelector(".preview-code")).toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });

  it("wide: has no quick links and no preview toggle; the preview shows message.ts", () => {
    dom = installContainerWidth(1000);
    render(<ContactForm />);

    expect(screen.queryByRole("navigation", { name: CONTACT_FORM_COPY.quickActionsAriaLabel })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: CONTACT_INFO.email })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /message\.ts/ })).not.toBeInTheDocument();
    expect(screen.getByText(CONTACT_FORM_COPY.previewFileName)).toBeInTheDocument();
    expect(document.querySelector(".preview-code")).toBeInTheDocument();
  });

  it("keeps typed values when the layout changes from wide to narrow", async () => {
    dom = installContainerWidth(1000);
    const user = userEvent.setup();
    render(<ContactForm />);
    await fillForm(user);
    const form = screen.getByRole("form", { name: CONTACT_FORM_COPY.formAriaLabel });

    dom.setWidth(500);

    expect(screen.getByRole("navigation", { name: CONTACT_FORM_COPY.quickActionsAriaLabel })).toBeInTheDocument();
    expect(screen.getByRole("form", { name: CONTACT_FORM_COPY.formAriaLabel })).toBe(form);
    expect(screen.getByLabelText(/_name/i)).toHaveValue("Recruiter");
    expect(screen.getByLabelText(/_email/i)).toHaveValue("hr@company.com");
    expect(screen.getByLabelText(/_message/i)).toHaveValue("Let's interview!");
  });

  it("narrow: keeps the quick links while the success card shows", async () => {
    dom = installContainerWidth(500);
    vi.spyOn(MailAPI, "sendMail").mockResolvedValueOnce({ status: 200 } as SendMailResponse);
    const user = userEvent.setup();
    render(<ContactForm />);

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: /send message/i }));
    expect(await screen.findByText(/thank you/i)).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: CONTACT_FORM_COPY.quickActionsAriaLabel })).toBeInTheDocument();
  });
});
