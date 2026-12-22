import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Project from "../components/project/Project";
import HermitCrab from "../components/mascot/HermitCrab";
import { IDLE_ACTS } from "../components/mascot/useIdleAct";
import ProjectCrab from "../components/mascot/ProjectCrab";
import WelcomePage from "../components/welcomePage/WelcomePage";
import { MY_LIFE_CODE_DATA, PROJECTS_COPY, WELCOME_COPY, projectList } from "../constants/constants";

afterEach(() => vi.unstubAllGlobals());

/** The page greets once per load and remembers it in its module, so load it afresh. */
const loadWelcomePage = async () => {
  vi.resetModules();
  return (await import("../components/welcomePage/WelcomePage")).default;
};

describe("hermit crab and welcome tide", () => {
  it("floats one icon per core stack item, hidden from assistive technology", () => {
    const { container } = render(<WelcomePage onOpenFile={vi.fn()} />);
    const names = [...container.querySelectorAll("[data-tech]")].map((icon) =>
      icon.getAttribute("data-tech"),
    );
    expect(names).toEqual([...MY_LIFE_CODE_DATA.coreStack]);
    expect(container.querySelector(".stack-tide")).toHaveAttribute("aria-hidden", "true");
  });

  it("lets the crab stop the running tide and play it again", async () => {
    const user = userEvent.setup();
    const FreshWelcome = await loadWelcomePage();
    const { container } = render(<FreshWelcome onOpenFile={vi.fn()} />);
    const crab = container.querySelector(".hermit-crab");
    expect(crab).toHaveAttribute("data-mood", "watch");
    await user.click(screen.getByRole("button", { name: WELCOME_COPY.stopTideLabel }));
    expect(crab).toHaveAttribute("data-mood", "idle");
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

  it("starts still under reduced motion, and plays only when the crab is clicked", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce") }));
    render(<WelcomePage onOpenFile={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: WELCOME_COPY.playTideLabel }));
    expect(screen.getByRole("button", { name: WELCOME_COPY.stopTideLabel })).toBeInTheDocument();
  });

  it("goes through every idle act with a rest between, and drops it when the mood changes", () => {
    vi.useFakeTimers();
    try {
      const { container, rerender } = render(<HermitCrab />);
      const crab = container.querySelector(".hermit-crab")!;
      const seen: string[] = [];
      let previous: string | null = null;
      for (let ms = 0; ms < 45_000; ms += 500) {
        act(() => void vi.advanceTimersByTime(500));
        const current = crab.getAttribute("data-act");
        if (current && current !== previous) {
          expect(previous).toBeNull();
          seen.push(current);
        }
        previous = current;
      }
      expect(seen.slice(0, 4)).toEqual(IDLE_ACTS.map(({ name }) => name));

      rerender(<HermitCrab mood="watch" />);
      expect(crab).not.toHaveAttribute("data-act");
    } finally {
      vi.useRealTimers();
    }
  });

  it("ducks for a new project, glances at a new screenshot, then goes back to idling", () => {
    vi.useFakeTimers();
    try {
      const view = (name: string, shot: string) => (
        <ProjectCrab projectName={name} shot={shot} away={false} />
      );
      const { container, rerender } = render(view("A", "front"));
      const mood = () => container.querySelector(".hermit-crab")?.getAttribute("data-mood");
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
      expect(container.querySelector(".project-crab")).toHaveAttribute(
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

  it("hides in its shell when no project matches", () => {
    const { container } = render(<Project myProjects={[]} activeFilters={["React"]} />);
    expect(container.querySelector(".hermit-crab")).toHaveAttribute("data-mood", "hide");
  });
});
