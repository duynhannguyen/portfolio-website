import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import WorkExperience from "../components/workExperience/WorkExperience";
import {
  CV_PATH,
  WORK_EXPERIENCE_CHAPTERS,
  WORK_EXPERIENCE_JUMP_ITEMS,
  WORK_EXPERIENCE_META,
} from "../constants/constants";
import { installContainerWidth } from "../test/containerWidth";
import { stubCollapseDuration } from "../test/transitionDuration";

const allProjects = WORK_EXPERIENCE_CHAPTERS.flatMap((chapter) => chapter.projects);
const oppProject = WORK_EXPERIENCE_CHAPTERS[0].projects[0];
const spacetimeProject = WORK_EXPERIENCE_CHAPTERS[0].projects[1];
const yuzunihonProject = WORK_EXPERIENCE_CHAPTERS[0].projects[2];
const threeRbDevProject = WORK_EXPERIENCE_CHAPTERS[0].projects[3];
const threeRbInternProject = WORK_EXPERIENCE_CHAPTERS[1].projects[0];

describe("WorkExperience", () => {
  let width: ReturnType<typeof installContainerWidth> | undefined;

  afterEach(() => {
    width?.restore();
    width = undefined;
    vi.restoreAllMocks();
  });

  it("wide: renders company summary, both roles, all 5 project cards expanded, no card toggles, and CV link", () => {
    width = installContainerWidth(1000);
    const { container } = render(<WorkExperience />);

    const article = container.querySelector("article.work-experience");
    expect(article).toHaveAttribute("data-layout", "wide");

    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(WORK_EXPERIENCE_META.title);

    const rail = container.querySelector(".work-exp-rail") as HTMLElement;
    expect(within(rail).getByText(WORK_EXPERIENCE_META.company)).toBeInTheDocument();
    expect(within(rail).getByText("Software Developer")).toBeInTheDocument();
    expect(within(rail).getByText("Full-Stack Developer Intern")).toBeInTheDocument();

    expect(container.querySelectorAll(".work-exp-card-toggle")).toHaveLength(0);

    for (const project of allProjects) {
      const card = container.querySelector(`#${project.anchorId}`) as HTMLElement;
      expect(card).toBeInTheDocument();
      for (const bullet of project.bullets) {
        expect(within(card).getByText(bullet)).toBeInTheDocument();
      }
      const stackList = within(card).getByRole("list", {
        name: WORK_EXPERIENCE_META.techStackAriaLabel(project.title),
      });
      expect(stackList).toHaveClass("chip-list", "chip-list--lead");
      expect(stackList.querySelector(".chip")).toHaveTextContent(project.stack[0]);
    }

    expect(
      screen.getByRole("link", { name: new RegExp(WORK_EXPERIENCE_META.cvButtonLabel, "i") })
    ).toHaveAttribute("href", CV_PATH);
  });

  it("narrow: starts with only the first card open and toggles card bodies through Collapse", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const restoreDuration = stubCollapseDuration("0.18s");
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      width = installContainerWidth(500);
      const { container } = render(<WorkExperience />);

      expect(container.querySelector("article.work-experience")).toHaveAttribute(
        "data-layout",
        "narrow"
      );

      const oppCard = container.querySelector(`#${oppProject.anchorId}`) as HTMLElement;
      const oppToggle = within(oppCard).getByRole("button", {
        name: oppProject.title,
      });
      expect(oppToggle).toHaveAttribute("aria-expanded", "true");
      expect(within(oppCard).getByText(oppProject.bullets[0])).toBeInTheDocument();

      for (const project of allProjects.slice(1)) {
        const card = container.querySelector(`#${project.anchorId}`) as HTMLElement;
        const toggle = within(card).getByRole("button", { name: project.title });
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        expect(toggle).not.toHaveAttribute("aria-controls");
        expect(within(card).queryByText(project.bullets[0])).not.toBeInTheDocument();
      }

      // Expand Yuzunihon card
      const yuzuCard = container.querySelector(`#${yuzunihonProject.anchorId}`) as HTMLElement;
      const yuzuToggle = within(yuzuCard).getByRole("button", {
        name: yuzunihonProject.title,
      });
      await user.click(yuzuToggle);
      expect(yuzuToggle).toHaveAttribute("aria-expanded", "true");
      const yuzuBody = yuzuCard.querySelector(".work-exp-card-body") as HTMLElement;
      expect(yuzuToggle).toHaveAttribute("aria-controls", yuzuBody.id);
      expect(within(yuzuCard).getByText(yuzunihonProject.bullets[0])).toBeInTheDocument();
      expect(within(yuzuCard).getByText(yuzunihonProject.bullets[0]).closest("[inert]")).toBeNull();

      // Collapse Yuzunihon card — becomes inert and aria-hidden while animating out, then unmounts
      await user.click(yuzuToggle);
      expect(yuzuToggle).toHaveAttribute("aria-expanded", "false");
      expect(yuzuToggle).not.toHaveAttribute("aria-controls");
      const closing = within(yuzuCard).getByText(yuzunihonProject.bullets[0]).closest("[inert]");
      expect(closing).toHaveAttribute("inert");
      expect(closing).toHaveAttribute("aria-hidden", "true");

      await act(async () => {
        await vi.advanceTimersByTimeAsync(400);
      });
      expect(within(yuzuCard).queryByText(yuzunihonProject.bullets[0])).not.toBeInTheDocument();
    } finally {
      restoreDuration();
      vi.useRealTimers();
    }
  });

  it("narrow: clicking a Jump to project button expands its card, marks it active, and scrolls into view", async () => {
    const user = userEvent.setup();
    width = installContainerWidth(500);
    const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;
    const scrollIntoView = vi.fn();
    HTMLElement.prototype.scrollIntoView = scrollIntoView;

    try {
      const { container } = render(<WorkExperience />);

      const spacetimeCard = container.querySelector(`#${spacetimeProject.anchorId}`) as HTMLElement;
      expect(within(spacetimeCard).queryByText(spacetimeProject.bullets[0])).not.toBeInTheDocument();

      const jumpNav = screen.getByRole("navigation", { name: WORK_EXPERIENCE_META.jumpNavLabel });
      const spacetimeJump = within(jumpNav).getByRole("button", { name: "Spacetime" });
      await user.click(spacetimeJump);

      const spacetimeToggle = within(spacetimeCard).getByRole("button", {
        name: spacetimeProject.title,
      });
      expect(spacetimeToggle).toHaveAttribute("aria-expanded", "true");
      expect(within(spacetimeCard).getByText(spacetimeProject.bullets[0])).toBeInTheDocument();
      expect(spacetimeJump).toHaveAttribute("data-active", "true");
      expect(spacetimeJump).toHaveAttribute("aria-current", "location");
      await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
      expect(scrollIntoView.mock.instances[0]).toBe(spacetimeCard);
    } finally {
      HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  it("keeps distinct IDs for both 3rb.io cards and targets #work-exp-3rb-dev from Jump to project", async () => {
    const user = userEvent.setup();
    width = installContainerWidth(500);
    const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;
    const scrollIntoView = vi.fn();
    HTMLElement.prototype.scrollIntoView = scrollIntoView;

    try {
      const { container } = render(<WorkExperience />);

      const devCard = container.querySelector(`#${threeRbDevProject.anchorId}`) as HTMLElement;
      const internCard = container.querySelector(`#${threeRbInternProject.anchorId}`) as HTMLElement;
      expect(devCard).toBeInTheDocument();
      expect(internCard).toBeInTheDocument();
      expect(devCard).not.toBe(internCard);
      expect(devCard.id).toBe("work-exp-3rb-dev");
      expect(internCard.id).toBe("work-exp-3rb-intern");
      expect(internCard).toHaveClass("work-exp-card--intern");

      const jumpNav = screen.getByRole("navigation", { name: WORK_EXPERIENCE_META.jumpNavLabel });
      expect(within(jumpNav).getAllByRole("button")).toHaveLength(WORK_EXPERIENCE_JUMP_ITEMS.length);

      const threeRbJump = within(jumpNav).getByRole("button", { name: "3rb.io" });
      await user.click(threeRbJump);

      expect(within(devCard).getByRole("button", { name: threeRbDevProject.title })).toHaveAttribute(
        "aria-expanded",
        "true"
      );
      expect(within(devCard).getByText(threeRbDevProject.bullets[0])).toBeInTheDocument();
      expect(
        within(internCard).getByRole("button", { name: threeRbInternProject.title })
      ).toHaveAttribute("aria-expanded", "false");
      await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
      expect(scrollIntoView.mock.instances[0]).toBe(devCard);
    } finally {
      HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  describe("jump scroll timing", () => {
    const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;
    let scrollIntoView: ReturnType<typeof vi.fn>;
    let restoreDuration: (() => void) | undefined;

    const setUp = (duration: string, reducedMotion = false) => {
      vi.useFakeTimers();
      restoreDuration = stubCollapseDuration(duration);
      scrollIntoView = vi.fn();
      HTMLElement.prototype.scrollIntoView = scrollIntoView;
      window.matchMedia = vi.fn().mockReturnValue({
        matches: reducedMotion,
      }) as unknown as typeof window.matchMedia;
      width = installContainerWidth(500);
      return render(<WorkExperience />);
    };

    const jump = (name: string) => {
      const nav = screen.getByRole("navigation", { name: WORK_EXPERIENCE_META.jumpNavLabel });
      fireEvent.click(within(nav).getByRole("button", { name }));
    };

    const advance = (ms: number) =>
      act(() => {
        vi.advanceTimersByTime(ms);
      });

    afterEach(() => {
      restoreDuration?.();
      HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
      // @ts-expect-error jsdom has no matchMedia; remove the test-only mock
      delete window.matchMedia;
      vi.useRealTimers();
    });

    it("waits for a closed card to finish opening, then scrolls smoothly", () => {
      setUp("0.24s");
      jump("3rb.io");
      expect(scrollIntoView).not.toHaveBeenCalled();
      advance(200);
      expect(scrollIntoView).not.toHaveBeenCalled();
      advance(200);
      expect(scrollIntoView).toHaveBeenCalledTimes(1);
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
    });

    it("waits for the real opening transition, however late the browser runs it", async () => {
      setUp("0.24s");
      let finish = () => {};
      const finished = new Promise<void>((resolve) => {
        finish = resolve;
      });
      HTMLElement.prototype.getAnimations = () => [{ finished } as unknown as Animation];
      try {
        jump("3rb.io");
        advance(5000);
        expect(scrollIntoView).not.toHaveBeenCalled();
        await act(async () => finish());
        expect(scrollIntoView).toHaveBeenCalledTimes(1);
      } finally {
        // @ts-expect-error jsdom has no getAnimations; remove the test-only stub
        delete HTMLElement.prototype.getAnimations;
      }
    });

    it("scrolls without smoothing under reduced motion, once the card is in the DOM", () => {
      setUp("0s", true);
      jump("3rb.io");
      expect(scrollIntoView).not.toHaveBeenCalled();
      advance(0);
      expect(scrollIntoView).toHaveBeenCalledTimes(1);
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "start" });
    });

    it("scrolls at once to a card that is already open", () => {
      setUp("0.24s");
      jump("On Pitch Performance");
      expect(scrollIntoView).toHaveBeenCalledTimes(1);
    });

    it("drops a pending scroll when another project is picked first", () => {
      const { container } = setUp("0.24s");
      jump("3rb.io");
      jump("On Pitch Performance");
      advance(1000);
      expect(scrollIntoView).toHaveBeenCalledTimes(1);
      expect(scrollIntoView.mock.instances[0]).toBe(
        container.querySelector(`#${oppProject.anchorId}`)
      );
    });
  });
});
