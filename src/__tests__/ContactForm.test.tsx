import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ContactForm from "../components/contactForm/ContactForm";
import { CONTACT_FORM_LIMITS } from "../constants/constants";
import MailAPI from "../services/mailAPI";

type SendMailResponse = Awaited<ReturnType<typeof MailAPI.sendMail>>;

const fillForm = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText(/_name/i), "Recruiter");
  await user.type(screen.getByLabelText(/_email/i), "hr@company.com");
  await user.type(screen.getByLabelText(/_message/i), "Let's interview!");
};

describe("ContactForm submission & live preview", () => {
  afterEach(() => {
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
});
