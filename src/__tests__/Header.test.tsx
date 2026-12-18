import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Header from "../components/header/Header";
import { CV_PATH, GITHUB_URL, IDE_CHROME_COPY } from "../constants/constants";

describe("Titlebar", () => {
  it("keeps the full workspace title in the DOM and marks the part phones drop", () => {
    const { container } = render(<Header />);

    const title = container.querySelector(".header-title") as HTMLElement;
    expect(title).toHaveTextContent(IDE_CHROME_COPY.workspaceTitle);
    expect(title.firstChild?.textContent).toBe(IDE_CHROME_COPY.workspaceName);
    expect(title.querySelector(".header-title-project")).toHaveTextContent(
      `— ${IDE_CHROME_COPY.workspaceProject}`,
    );
  });

  it("composes the title from its name and project", () => {
    expect(IDE_CHROME_COPY.workspaceTitle).toBe(
      `${IDE_CHROME_COPY.workspaceName} — ${IDE_CHROME_COPY.workspaceProject}`,
    );
  });

  it("keeps the CV and GitHub links under stable accessible names", () => {
    render(<Header />);

    expect(screen.getByRole("link", { name: "CV.pdf" })).toHaveAttribute("href", CV_PATH);
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", GITHUB_URL);
  });
});
