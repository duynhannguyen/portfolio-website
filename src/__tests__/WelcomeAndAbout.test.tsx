import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import MainSection from "../components/mainSection/MainSection";
import WelcomePage from "../components/welcomePage/WelcomePage";
import AboutMe from "../components/aboutMe/AboutMe";
import { CV_PATH } from "../constants/constants";
import { installContainerWidth } from "../test/containerWidth";
import { stubCollapseDuration } from "../test/transitionDuration";

describe("WelcomePage first viewport & consolidated AboutMe", () => {
  it("renders full-stack positioning, theme-aware myLife.ts code card, and opens tabs without duplicating existing tabs", async () => {
    const user = userEvent.setup();
    render(<MainSection />);

    expect(screen.getByText("Junior Full-Stack Web Developer · nearly 2 yrs exp")).toBeInTheDocument();
    expect(screen.getByText(/myLife\.ts/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /cv\.pdf/i })).toHaveAttribute("href", CV_PATH);

    await user.click(screen.getByRole("button", { name: /view projects/i }));
    // Re-clicking Projects in Activity Bar twice must not duplicate projects.tsx tab
    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    expect(screen.getAllByRole("button", { name: /close projects\.tsx/i })).toHaveLength(1);
  });

  it("opens about-me.md from the About Me quick action and keeps a single tab per file", async () => {
    const user = userEvent.setup();
    render(<MainSection />);

    await user.click(screen.getByRole("button", { name: /^about me$/i }));
    expect(screen.getByRole("tab", { name: "about-me.md", selected: true })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /personal info/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    // Opening a second file and returning via the Explorer must not duplicate about-me.md
    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    await user.click(await screen.findByRole("button", { name: /personal info/i }));
    await user.click(await screen.findByRole("treeitem", { name: "about-me.md" }));
    expect(screen.getAllByRole("tab", { name: "about-me.md" })).toHaveLength(1);
  });

  it("reports the clicked quick action target through onOpenFile", async () => {
    const user = userEvent.setup();
    const onOpenFile = vi.fn();
    render(<WelcomePage onOpenFile={onOpenFile} />);

    await user.click(screen.getByRole("button", { name: /view projects/i }));
    expect(onOpenFile).toHaveBeenLastCalledWith("projects");
    await user.click(screen.getByRole("button", { name: /^about me$/i }));
    expect(onOpenFile).toHaveBeenLastCalledWith("about-me");
  });

  it("renders the code card as text with no raster images", () => {
    render(<WelcomePage onOpenFile={vi.fn()} />);
    expect(screen.getByRole("figure", { name: /developer profile typescript snippet/i })).toBeInTheDocument();
    expect(document.querySelector("img")).toBeNull();
  });

  it("displays consolidated HUTECH education, career transition, and nearly 2 yr full-stack summary in AboutMe", () => {
    render(<AboutMe />);
    expect(screen.getByRole("heading", { name: /HUTECH/i })).toBeInTheDocument();
    expect(screen.getByText("GPA: 3.02")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /career transition/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /MindX/i })).toBeInTheDocument();
    expect(screen.getByText("Nearly 2 Years of Experience")).toBeInTheDocument();
    expect(screen.queryByText(/myLife_dark\.png/i)).not.toBeInTheDocument();
    expect(document.querySelector("img")).toBeNull();
    expect(screen.getByRole("link", { name: /download cv\.pdf/i })).toHaveAttribute("href", CV_PATH);
  });

  it("renders the Work Experience button only when a handler is given, and calls it on click", async () => {
    const user = userEvent.setup();
    const onOpenWorkExperience = vi.fn();
    render(<AboutMe onOpenWorkExperience={onOpenWorkExperience} />);

    await user.click(screen.getByRole("button", { name: "Work Experience" }));
    expect(onOpenWorkExperience).toHaveBeenCalledTimes(1);
  });

  it("opens work-experience.tsx from AboutMe and focuses the existing tab on a second click", async () => {
    const user = userEvent.setup();
    render(<MainSection />);
    const workTab = () => screen.getByRole("tab", { name: "work-experience.tsx" });

    await user.click(screen.getByRole("button", { name: /^about me$/i }));
    await user.click(screen.getByRole("button", { name: "Work Experience" }));
    expect(workTab()).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByText(/Additional projects and features I worked on at UniqTech/)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "about-me.md" }));
    await user.click(screen.getByRole("button", { name: "Work Experience" }));
    expect(workTab()).toHaveAttribute("aria-selected", "true");
    expect(screen.getAllByRole("tab")).toHaveLength(2);
  });

  describe("container layouts", () => {
    let width: ReturnType<typeof installContainerWidth> | undefined;

    afterEach(() => {
      width?.restore();
      width = undefined;
    });

    it("narrow: highlights stay closed until the card button opens them", async () => {
      const user = userEvent.setup();
      width = installContainerWidth(500);
      render(<AboutMe />);
      expect(screen.queryByText("GPA: 3.02")).not.toBeInTheDocument();
      const toggle = screen.getByRole("button", { name: /HUTECH/i });
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      expect(toggle).not.toHaveAttribute("aria-controls");
      await user.click(toggle);
      expect(toggle).toHaveAttribute("aria-expanded", "true");
      const highlights = screen.getByText("GPA: 3.02").closest("ul");
      expect(toggle).toHaveAttribute("aria-controls", highlights?.id);
      expect(screen.getByText("GPA: 3.02")).toBeInTheDocument();
      await user.click(toggle);
      expect(screen.queryByText("GPA: 3.02")).not.toBeInTheDocument();
    });

    it("narrow: closing highlights animate out inert, are not announced, then leave the DOM", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      const restoreDuration = stubCollapseDuration("0.18s");
      try {
        const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
        width = installContainerWidth(500);
        render(<AboutMe />);
        const toggle = screen.getByRole("button", { name: /HUTECH/i });

        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByText("GPA: 3.02").closest("[inert]")).toBeNull();

        await user.click(toggle);
        // The state is closed at once; the content only finishes its exit.
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        expect(toggle).not.toHaveAttribute("aria-controls");
        const closing = screen.getByText("GPA: 3.02").closest("ul")?.parentElement;
        expect(closing).toHaveAttribute("inert");
        expect(closing).toHaveAttribute("aria-hidden", "true");

        await act(async () => {
          await vi.advanceTimersByTimeAsync(400);
        });
        expect(screen.queryByText("GPA: 3.02")).not.toBeInTheDocument();
      } finally {
        restoreDuration();
        vi.useRealTimers();
      }
    });

    it("wide: shows every highlight and has no card toggle buttons", () => {
      width = installContainerWidth(1000);
      render(<AboutMe />);
      expect(screen.getByText("GPA: 3.02")).toBeInTheDocument();
      expect(screen.queryAllByRole("button")).toHaveLength(0);
    });

    it.each([
      ["wide", 1000],
      ["narrow", 500],
    ])("%s: keeps one h1, the stack badges and the CV link", (layout, containerWidth) => {
      width = installContainerWidth(containerWidth);
      const { container } = render(<AboutMe />);
      expect(container.querySelector("article")).toHaveAttribute("data-layout", layout);
      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
      expect(screen.getByRole("heading", { name: /core stack/i })).toBeInTheDocument();
      expect(screen.getByText("PostgreSQL")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /download cv\.pdf/i })).toHaveAttribute(
        "href",
        CV_PATH
      );
    });
  });
});
