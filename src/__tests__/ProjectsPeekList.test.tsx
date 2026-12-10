import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { projectList } from "../constants/constants";
import ProjectsPeekList from "../components/project/ProjectsPeekList";

const Harness = () => {
  const [openName, setOpenName] = useState<string | null>(projectList[0].projectName);
  return (
    <div data-testid="scroller" style={{ overflowY: "auto" }}>
      <ProjectsPeekList projects={projectList} openName={openName} onToggle={setOpenName} />
    </div>
  );
};

const originalRect = HTMLElement.prototype.getBoundingClientRect;
const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;

const stubLayout = (rowTop: number) => {
  HTMLElement.prototype.getBoundingClientRect = function () {
    const top = this.classList.contains("projects-peek__row") ? rowTop : 0;
    return { top, bottom: top + 44, left: 0, right: 0, width: 0, height: 44, x: 0, y: top } as DOMRect;
  };
  const scrollIntoView = vi.fn();
  HTMLElement.prototype.scrollIntoView = scrollIntoView;
  return scrollIntoView;
};

afterEach(() => {
  HTMLElement.prototype.getBoundingClientRect = originalRect;
  HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
});

describe("ProjectsPeekList scroll correction after opening a row", () => {
  const secondRow = () => screen.getByRole("button", { name: /^weather-app\.tsx/ });

  it("scrolls the opened row into view when its top is above the scroll container", async () => {
    const scrollIntoView = stubLayout(-300);
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(secondRow());
    expect(secondRow()).toHaveAttribute("aria-expanded", "true");
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
  });

  it("does not scroll when the opened row is already visible, or when a row closes", async () => {
    const scrollIntoView = stubLayout(120);
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(secondRow());
    expect(secondRow()).toHaveAttribute("aria-expanded", "true");
    await user.click(secondRow());
    expect(secondRow()).toHaveAttribute("aria-expanded", "false");
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("does not throw where elements have no scrollIntoView", async () => {
    stubLayout(-300);
    // @ts-expect-error jsdom has no scrollIntoView; mimic that explicitly
    delete HTMLElement.prototype.scrollIntoView;
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(secondRow());
    expect(secondRow()).toHaveAttribute("aria-expanded", "true");
  });
});
