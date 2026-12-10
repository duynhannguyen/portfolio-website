import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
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
    expect(screen.getByRole("link", { name: /cv\.pdf/i })).toHaveAttribute("href", "/cv.pdf");
    expect(screen.getByText("MD")).toBeInTheDocument();
    expect(screen.getByText(/open to frontend roles/i)).toBeInTheDocument();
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
