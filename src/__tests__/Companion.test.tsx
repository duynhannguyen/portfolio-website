import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import AboutMe from "../components/aboutMe/AboutMe";
import ContactForm from "../components/contactForm/ContactForm";
import Project from "../components/project/Project";
import Companion from "../components/companion/Companion";
import { COMPANION_FIGURES } from "../components/companion/figures";
import ProjectCompanion from "../components/companion/ProjectCompanion";
import WelcomePage from "../components/welcomePage/WelcomePage";
import {
  ABOUT_ME_META,
  COMPANION_LIST,
  CONTACT_FORM_COPY,
  MY_LIFE_CODE_DATA,
  PROJECTS_COPY,
  WELCOME_COPY,
  projectList,
} from "../constants/constants";
import MailAPI from "../services/mailAPI";

afterEach(() => vi.unstubAllGlobals());

/** The page greets once per load and remembers it in its module, so load it afresh. */
const loadWelcomePage = async () => {
  vi.resetModules();
  return (await import("../components/welcomePage/WelcomePage")).default;
};

describe("companion and welcome tide", () => {
  it("floats one icon per core stack item, hidden from assistive technology", () => {
    const { container } = render(<WelcomePage onOpenFile={vi.fn()} />);
    const names = [...container.querySelectorAll("[data-tech]")].map((icon) =>
      icon.getAttribute("data-tech"),
    );
    expect(names).toEqual([...MY_LIFE_CODE_DATA.coreStack]);
    expect(container.querySelector(".stack-tide")).toHaveAttribute("aria-hidden", "true");
  });

  it("lets the companion stop the running tide and play it again", async () => {
    const user = userEvent.setup();
    const FreshWelcome = await loadWelcomePage();
    const { container } = render(<FreshWelcome onOpenFile={vi.fn()} />);
    const companion = container.querySelector(".companion");
    expect(companion).toHaveAttribute("data-mood", "watch");
    await user.click(screen.getByRole("button", { name: WELCOME_COPY.stopTideLabel }));
    expect(companion).toHaveAttribute("data-mood", "idle");
    await user.click(screen.getByRole("button", { name: WELCOME_COPY.playTideLabel }));
    expect(screen.getByRole("button", { name: WELCOME_COPY.stopTideLabel })).toBeInTheDocument();
  });

  it("offers to play, not stop, while the wave still waits below the fold", async () => {
    const observed: IntersectionObserverCallback[] = [];
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: IntersectionObserverCallback) {
          observed.push(callback);
        }
        observe() {}
        disconnect() {}
      },
    );
    const FreshWelcome = await loadWelcomePage();
    render(<FreshWelcome onOpenFile={vi.fn()} />);
    expect(screen.getByRole("button", { name: WELCOME_COPY.playTideLabel })).toBeInTheDocument();

    const visible = [{ isIntersecting: true }] as IntersectionObserverEntry[];
    act(() => observed[0](visible, {} as IntersectionObserver));
    expect(screen.getByRole("button", { name: WELCOME_COPY.stopTideLabel })).toBeInTheDocument();
  });

  it("starts still under reduced motion, and plays only when the companion is clicked", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce") }));
    render(<WelcomePage onOpenFile={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: WELCOME_COPY.playTideLabel }));
    expect(screen.getByRole("button", { name: WELCOME_COPY.stopTideLabel })).toBeInTheDocument();
  });

  it.each(COMPANION_LIST.map(({ id }) => id))(
    "takes the %s through its own acts with a rest between, and drops them when the mood changes",
    (id) => {
      vi.useFakeTimers();
      try {
        const { container, rerender } = render(<Companion who={id} />);
        const companion = container.querySelector(".companion")!;
        const seen: string[] = [];
        let previous: string | null = null;
        for (let ms = 0; ms < 55_000; ms += 500) {
          act(() => void vi.advanceTimersByTime(500));
          const current = companion.getAttribute("data-act");
          if (current && current !== previous) {
            expect(previous).toBeNull();
            seen.push(current);
          }
          previous = current;
        }
        const own = COMPANION_FIGURES[id].acts.map(({ name }) => name);
        expect(seen.slice(0, own.length + 1)).toEqual([...own, own[0]]);

        rerender(<Companion who={id} mood="watch" />);
        expect(companion).not.toHaveAttribute("data-act");
      } finally {
        vi.useRealTimers();
      }
    },
  );

  it("shares no idle act between two companions", () => {
    const names = Object.values(COMPANION_FIGURES).flatMap(({ acts }) => acts.map(({ name }) => name));
    expect(new Set(names).size).toBe(names.length);
  });

  it("does nothing while it sleeps in the dark theme, and starts once it is light", async () => {
    vi.useFakeTimers();
    try {
      document.documentElement.dataset.theme = "dark";
      const { container } = render(<Companion />);
      act(() => void vi.advanceTimersByTime(20_000));
      expect(container.querySelector(".companion")).not.toHaveAttribute("data-act");

      await act(async () => {
        delete document.documentElement.dataset.theme;
      });
      act(() => void vi.advanceTimersByTime(2000));
      expect(container.querySelector(".companion")).toHaveAttribute("data-act");
    } finally {
      delete document.documentElement.dataset.theme;
      vi.useRealTimers();
    }
  });

  it("ducks for a new project, glances at a new screenshot, then goes back to idling", () => {
    vi.useFakeTimers();
    try {
      const view = (name: string, shot: string) => (
        <ProjectCompanion projectName={name} shot={shot} away={false} />
      );
      const { container, rerender } = render(view("A", "front"));
      const mood = () => container.querySelector(".companion")?.getAttribute("data-mood");
      expect(mood()).toBe("idle");

      rerender(view("A", "back"));
      expect(mood()).toBe("glance");
      rerender(view("B", "front"));
      expect(mood()).toBe("duck");
      act(() => void vi.advanceTimersByTime(1300));
      expect(mood()).toBe("idle");
    } finally {
      vi.useRealTimers();
    }
  });

  it("moves to the Live Demo button and waves while it is hovered or focused", async () => {
    const user = userEvent.setup();
    const { container } = render(<Project myProjects={projectList} />);
    const live = screen.getByRole("link", {
      name: PROJECTS_COPY.liveAriaLabel(projectList[0].projectName),
    });
    const expectAtButton = (atButton: boolean) => {
      const waving = container.querySelector('.project-summary [data-mood="wave"]');
      if (atButton) expect(waving).toBeInTheDocument();
      else expect(waving).not.toBeInTheDocument();
      expect(container.querySelector(".project-companion")).toHaveAttribute(
        "data-away",
        String(atButton),
      );
    };
    expectAtButton(false);
    await user.hover(live);
    expectAtButton(true);
    await user.unhover(live);
    expectAtButton(false);
    act(() => live.focus());
    expectAtButton(true);
  });

  it("types along on Contact until shortly after the last key", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(<ContactForm />);
      const mood = () => container.querySelector(".contact-companion .companion")?.getAttribute("data-mood");
      expect(mood()).toBe("idle");
      fireEvent.input(screen.getByLabelText(/_name/i), { target: { value: "R" } });
      expect(mood()).toBe("type");
      act(() => void vi.advanceTimersByTime(700));
      fireEvent.input(screen.getByLabelText(/_name/i), { target: { value: "Re" } });
      act(() => void vi.advanceTimersByTime(700));
      expect(mood()).toBe("type");
      act(() => void vi.advanceTimersByTime(300));
      expect(mood()).toBe("idle");
    } finally {
      vi.useRealTimers();
    }
  });

  it("taps once per key with alternate claws, and once for an accent typed as delete and retype", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(<ContactForm />);
      const tapAfter = (value: string, ms: number) => {
        act(() => void vi.advanceTimersByTime(ms));
        fireEvent.input(screen.getByLabelText(/_name/i), { target: { value } });
        return container.querySelector(".contact-companion .companion")?.getAttribute("data-tap");
      };
      expect(tapAfter("a", 100)).toBe("left");
      expect(tapAfter("an", 100)).toBe("right");
      expect(tapAfter("ana", 100)).toBe("left");
      expect(tapAfter("an", 100)).toBe("right");
      expect(tapAfter("anâ", 2)).toBe("right");
      expect(tapAfter("anân", 100)).toBe("left");
    } finally {
      vi.useRealTimers();
    }
  });

  it("hides when a send fails, and leaves one waving companion when it works", async () => {
    const send = vi.spyOn(MailAPI, "sendMail").mockRejectedValueOnce(new Error("Network down"));
    send.mockResolvedValueOnce({} as Awaited<ReturnType<typeof MailAPI.sendMail>>);
    const user = userEvent.setup();
    const { container } = render(<ContactForm />);
    const moods = () =>
      [...container.querySelectorAll(".companion")].map((companion) => companion.getAttribute("data-mood"));
    await user.type(screen.getByLabelText(/_name/i), "R");
    await user.type(screen.getByLabelText(/_email/i), "r@example.com");
    await user.type(screen.getByLabelText(/_message/i), "Hi");

    await user.click(screen.getByRole("button", { name: CONTACT_FORM_COPY.submitLabel }));
    await screen.findByRole("alert");
    expect(moods()).toEqual(["hide"]);

    await user.click(screen.getByRole("button", { name: CONTACT_FORM_COPY.submitLabel }));
    await screen.findByText(CONTACT_FORM_COPY.success.title);
    expect(moods()).toEqual(["wave"]);
    send.mockRestore();
  });

  it("waves at the CV link and mends its shell at the garment card on About Me", async () => {
    const user = userEvent.setup();
    const { container } = render(<AboutMe />);
    const companion = container.querySelector(".companion");
    const cv = screen.getByRole("link", { name: ABOUT_ME_META.cvButtonLabel });
    await user.hover(cv);
    expect(companion).toHaveAttribute("data-mood", "wave");
    await user.unhover(cv);
    expect(companion).toHaveAttribute("data-mood", "idle");

    const garment = screen.getByRole("region", { name: /HUTECH/ });
    await user.hover(garment);
    expect(companion).toHaveAttribute("data-act", "stitch");
    await user.unhover(garment);
    expect(companion).not.toHaveAttribute("data-act");
  });

  it("hides in its shell when no project matches", () => {
    const { container } = render(<Project myProjects={[]} activeFilters={["React"]} />);
    expect(container.querySelector(".companion")).toHaveAttribute("data-mood", "hide");
  });
});
