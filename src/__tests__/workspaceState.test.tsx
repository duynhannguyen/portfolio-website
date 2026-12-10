import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import MainSection from "../components/mainSection/MainSection";
import { closeTab, openOrFocusTab } from "../components/mainSection/workspaceTabs";
import { fileList, type ChildrenType } from "../constants/constants";

describe("Workspace IDE navigation & immutable tab lifecycle", () => {
  it("opens tabs via Activity Bar, switches active language, and returns to welcome.tsx when closing the last tab", async () => {
    const onActiveFileChange = vi.fn();
    const user = userEvent.setup();
    render(<MainSection onActiveFileChange={onActiveFileChange} />);

    await user.click(screen.getByRole("button", { name: /projects/i }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("projects");

    await user.click(screen.getByRole("button", { name: /contact/i }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("contact");

    // Close active contact.ts tab -> falls back to remaining projects.tsx tab
    await user.click(screen.getByRole("button", { name: /close contact\.ts/i }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("projects");

    // Close final tab -> returns to WelcomePage ("welcome")
    await user.click(screen.getByRole("button", { name: /close projects\.tsx/i }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("welcome");
  });

  it("auto-expands bio/ in Explorer so about-me.md is immediately selectable without empty folders", async () => {
    const user = userEvent.setup();
    render(<MainSection />);
    await user.click(screen.getByRole("button", { name: /personal info/i }));
    expect(await screen.findByText("about-me.md")).toBeInTheDocument();
    expect(screen.queryByText("Interests")).not.toBeInTheDocument();
  });

  it("closing the active middle tab activates an adjacent tab and reports it", async () => {
    const onActiveFileChange = vi.fn();
    const user = userEvent.setup();
    render(<MainSection onActiveFileChange={onActiveFileChange} />);

    await user.click(screen.getByRole("button", { name: /projects/i }));
    await user.click(screen.getByRole("button", { name: /personal info/i }));
    await user.click(await screen.findByText("about-me.md"));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("about-me");
    await user.click(screen.getByRole("button", { name: /contact/i }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("contact");

    // Re-focus the middle tab, then close it while it is active.
    await user.click(screen.getByRole("tab", { name: "about-me.md" }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("about-me");
    await user.click(screen.getByRole("button", { name: /close about-me\.md/i }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("contact");
    expect(screen.getAllByRole("tab")).toHaveLength(2);
  });
});

describe("pure tab helpers", () => {
  const tab = (key: string, isActive = false): ChildrenType => ({
    key,
    title: `${key}.tsx`,
    isActive,
  });

  it("openOrFocusTab appends a new active tab without mutating the input", () => {
    const tabs = Object.freeze([Object.freeze(tab("a", true))]) as ChildrenType[];
    const next = openOrFocusTab(tabs, tab("b"));
    expect(next.map((t) => [t.key, t.isActive])).toEqual([
      ["a", false],
      ["b", true],
    ]);
    expect(tabs[0].isActive).toBe(true);
  });

  it("openOrFocusTab focuses an existing tab instead of duplicating it", () => {
    const tabs = [tab("a", true), tab("b")];
    const next = openOrFocusTab(tabs, tab("b"));
    expect(next.map((t) => [t.key, t.isActive])).toEqual([
      ["a", false],
      ["b", true],
    ]);
  });

  it("closeTab activates the adjacent tab when the active tab is closed", () => {
    const tabs = [tab("a"), tab("b", true), tab("c")];
    expect(closeTab(tabs, "b").map((t) => [t.key, t.isActive])).toEqual([
      ["a", false],
      ["c", true],
    ]);
    const last = [tab("a"), tab("b"), tab("c", true)];
    expect(closeTab(last, "c").map((t) => [t.key, t.isActive])).toEqual([
      ["a", false],
      ["b", true],
    ]);
  });

  it("closeTab keeps the active tab when an inactive tab is closed", () => {
    const tabs = [tab("a", true), tab("b")];
    expect(closeTab(tabs, "b").map((t) => [t.key, t.isActive])).toEqual([
      ["a", true],
    ]);
  });

  it("closeTab handles the final tab and unknown keys safely", () => {
    expect(closeTab([tab("a", true)], "a")).toEqual([]);
    const tabs = [tab("a", true)];
    expect(closeTab(tabs, "missing")).toEqual(tabs);
    expect(closeTab([], "a")).toEqual([]);
  });

  it("never mutates the exported fileList", () => {
    const snapshot = JSON.stringify(
      fileList.map((f) => f.children.map((c) => [c.key, c.isActive]))
    );
    const source = fileList[0].children[0];
    const opened = openOrFocusTab([], { ...source, isActive: true });
    closeTab(opened, source.key);
    expect(
      JSON.stringify(fileList.map((f) => f.children.map((c) => [c.key, c.isActive])))
    ).toBe(snapshot);
    expect(source.isActive).toBe(false);
  });
});
