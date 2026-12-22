import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import { CV_PATH } from "../constants/constants";
import { useTheme } from "../hooks/useTheme";

const ThemeProbe = () => {
  const { theme, toggleTheme } = useTheme();
  return <Footer activeFileKey="welcome" theme={theme} onToggleTheme={toggleTheme} />;
};

describe("useTheme + IDE Titlebar & Status Bar", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  it("defaults to Set 1 light mode, toggles to Set 3 dark mode, and persists to localStorage", async () => {
    const user = userEvent.setup();
    render(<ThemeProbe />);
    expect(document.documentElement.dataset.theme).toBe("light");
    const toggleBtn = screen.getByRole("button", { name: /switch to dark|theme/i });
    expect(toggleBtn).toHaveAttribute("aria-pressed", "false");
    await user.click(toggleBtn);
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(toggleBtn).toHaveAttribute("aria-pressed", "true");
    expect(localStorage.getItem("nhan-portfolio-theme")).toBe("dark");
  });

  it("falls back safely to light mode when localStorage contains invalid data or throws", async () => {
    localStorage.setItem("nhan-portfolio-theme", "cyberpunk");
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
    const user = userEvent.setup();
    render(<ThemeProbe />);
    expect(document.documentElement.dataset.theme).toBe("light");
    await user.click(screen.getByRole("button", { name: /theme|dark/i }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    spy.mockRestore();
  });

  it("renders CV.pdf and GitHub links in Titlebar and active language in Status Bar", () => {
    render(
      <>
        <Header />
        <Footer activeFileKey="about-me" theme="light" onToggleTheme={() => {}} />
      </>
    );
    expect(screen.getByRole("link", { name: /cv\.pdf/i })).toHaveAttribute("href", CV_PATH);
    expect(screen.getByText("MD")).toBeInTheDocument();
    expect(screen.getByText(/open to full-stack roles/i)).toBeInTheDocument();
  });

  it("shows the project count only on projects.tsx and only when counts are given", () => {
    const counts = { shown: 3, total: 10 };
    const { rerender } = render(
      <Footer activeFileKey="projects" theme="light" onToggleTheme={() => {}} projectCounts={counts} />
    );
    expect(screen.getByText("3 / 10 projects")).toBeInTheDocument();

    rerender(
      <Footer activeFileKey="about-me" theme="light" onToggleTheme={() => {}} projectCounts={counts} />
    );
    expect(screen.queryByText(/projects$/)).not.toBeInTheDocument();

    rerender(<Footer activeFileKey="projects" theme="light" onToggleTheme={() => {}} />);
    expect(screen.queryByText(/projects$/)).not.toBeInTheDocument();
  });
});

describe("theme switch as a view transition", () => {
  type Pending = {
    update: () => void;
    finish: () => void;
    skipTransition: ReturnType<typeof vi.fn>;
  };
  let pending: Pending[];
  let startViewTransition: ReturnType<typeof vi.fn>;

  const root = () => document.documentElement;
  const toggle = () => screen.getByRole("button", { name: /theme/i });

  beforeEach(() => {
    localStorage.clear();
    root().removeAttribute("data-theme");
    pending = [];
    // Like the browser, the mock calls the update back later, not inside the call.
    startViewTransition = vi.fn((update: () => void) => {
      let finish = () => {};
      const finished = new Promise<void>((resolve) => {
        finish = resolve;
      });
      const entry: Pending = { update, finish, skipTransition: vi.fn() };
      pending.push(entry);
      return { ready: Promise.resolve(), finished, skipTransition: entry.skipTransition };
    });
    Object.defineProperty(document, "startViewTransition", {
      configurable: true,
      value: startViewTransition,
    });
  });

  afterEach(() => {
    // @ts-expect-error removing the test-only mock restores jsdom's baseline (no API)
    delete document.startViewTransition;
  });

  it("falls back to an instant switch where the API is missing", async () => {
    // @ts-expect-error jsdom baseline: no View Transitions API
    delete document.startViewTransition;
    expect("startViewTransition" in document).toBe(false);
    const user = userEvent.setup();
    render(<ThemeProbe />);

    await user.click(toggle());

    expect(root().dataset.theme).toBe("dark");
    expect(toggle()).toHaveAttribute("aria-pressed", "true");
    expect(localStorage.getItem("nhan-portfolio-theme")).toBe("dark");
    expect(root()).not.toHaveAttribute("data-theme-transition");
  });

  it("applies the theme inside the transition's update callback, not before it", async () => {
    const user = userEvent.setup();
    render(<ThemeProbe />);
    expect(root().dataset.theme).toBe("light");

    await user.click(toggle());

    // The old page is being captured: nothing has changed yet, but the choice is saved.
    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(root().dataset.theme).toBe("light");
    expect(toggle()).toHaveAttribute("aria-pressed", "false");
    expect(root()).toHaveAttribute("data-theme-transition");
    expect(localStorage.getItem("nhan-portfolio-theme")).toBe("dark");

    // The browser calls back: the attribute and the React tree are both current on return.
    act(() => pending[0].update());
    expect(root().dataset.theme).toBe("dark");
    expect(toggle()).toHaveAttribute("aria-pressed", "true");

    // When the transition ends the marker attribute goes away.
    await act(async () => pending[0].finish());
    expect(root()).not.toHaveAttribute("data-theme-transition");
  });

  it("finishes a running transition when another toggle arrives, and the last toggle wins", async () => {
    const user = userEvent.setup();
    render(<ThemeProbe />);

    await user.click(toggle()); // light -> dark
    await user.click(toggle()); // dark -> light, before the first update has run

    expect(startViewTransition).toHaveBeenCalledTimes(2);
    expect(pending[0].skipTransition).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("nhan-portfolio-theme")).toBe("light");

    // However the browser orders the callbacks, the page ends on the latest request.
    act(() => {
      pending[1].update();
      pending[0].update();
    });
    expect(root().dataset.theme).toBe("light");
    expect(toggle()).toHaveAttribute("aria-pressed", "false");

    // The first transition ending late must not clear the marker of the newer one.
    await act(async () => pending[0].finish());
    expect(root()).toHaveAttribute("data-theme-transition");
    await act(async () => pending[1].finish());
    expect(root()).not.toHaveAttribute("data-theme-transition");
  });

  it("switches instantly when starting the transition throws", async () => {
    startViewTransition.mockImplementation(() => {
      throw new DOMException("Not allowed", "InvalidStateError");
    });
    const user = userEvent.setup();
    render(<ThemeProbe />);

    await user.click(toggle());

    expect(root().dataset.theme).toBe("dark");
    expect(localStorage.getItem("nhan-portfolio-theme")).toBe("dark");
    expect(root()).not.toHaveAttribute("data-theme-transition");
  });
});
