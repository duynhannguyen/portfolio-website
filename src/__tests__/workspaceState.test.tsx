import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import MainSection from "../components/mainSection/MainSection";
import { closeTab, openOrFocusTab } from "../components/mainSection/workspaceTabs";
import { fileList, type ChildrenType } from "../constants/constants";

describe("Workspace IDE navigation & immutable tab lifecycle", () => {
  it("opens tabs via Activity Bar, switches active language, and returns to welcome.tsx when closing the last tab", async () => {
    const onActiveFileChange = vi.fn();
    const user = userEvent.setup();
    render(<MainSection onActiveFileChange={onActiveFileChange} />);

    await user.click(screen.getByRole("button", { name: /^projects$/i }));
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
    expect(await screen.findByRole("treeitem", { name: "about-me.md" })).toBeInTheDocument();
    expect(screen.queryByText("Interests")).not.toBeInTheDocument();
  });

  it("opens and focuses the about-me.md tab from the Personal info Activity Bar button, like Projects and Contact", async () => {
    const onActiveFileChange = vi.fn();
    const user = userEvent.setup();
    render(<MainSection onActiveFileChange={onActiveFileChange} />);
    const personalInfo = () => screen.getByRole("button", { name: /personal info/i });

    await user.click(personalInfo());
    expect(screen.getByRole("tab", { name: "about-me.md", selected: true })).toBeInTheDocument();
    expect(onActiveFileChange).toHaveBeenLastCalledWith("about-me");
    expect(screen.getByRole("tree")).toBeInTheDocument();

    // Toggling the same button closes the sidebar and leaves the tab open.
    await user.click(personalInfo());
    expect(screen.queryByRole("tree")).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "about-me.md", selected: true })).toBeInTheDocument();

    // Coming back from another view re-focuses the same tab instead of duplicating it.
    await user.click(screen.getByRole("button", { name: /contact/i }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("contact");
    await user.click(personalInfo());
    expect(onActiveFileChange).toHaveBeenLastCalledWith("about-me");
    expect(screen.getAllByRole("tab")).toHaveLength(2);
    expect(screen.getByRole("tab", { name: "about-me.md", selected: true })).toBeInTheDocument();
  });

  it("closing the active middle tab activates an adjacent tab and reports it", async () => {
    const onActiveFileChange = vi.fn();
    const user = userEvent.setup();
    render(<MainSection onActiveFileChange={onActiveFileChange} />);

    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    await user.click(screen.getByRole("button", { name: /personal info/i }));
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

describe("visible project counts", () => {
  it("reports shown and total projects, and follows the stack filter", async () => {
    const onVisibleProjectsChange = vi.fn();
    const user = userEvent.setup();
    render(<MainSection onVisibleProjectsChange={onVisibleProjectsChange} />);

    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    expect(onVisibleProjectsChange).toHaveBeenLastCalledWith({ shown: 12, total: 12 });

    await user.click(screen.getByLabelText("MongoDB"));
    const { shown, total } = onVisibleProjectsChange.mock.lastCall![0];
    expect(total).toBe(12);
    expect(shown).toBeGreaterThan(0);
    expect(shown).toBeLessThan(12);

    await user.click(screen.getByLabelText("MongoDB"));
    expect(onVisibleProjectsChange).toHaveBeenLastCalledWith({ shown: 12, total: 12 });
  });
});

describe("status bar project count in App", () => {
  it("shows the count on projects.tsx, follows the filter, and hides on other tabs", async () => {
    const user = userEvent.setup();
    render(<App />);
    const footer = () => within(screen.getByRole("contentinfo"));

    expect(footer().queryByText(/ projects$/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    expect(footer().getByText("12 / 12 projects")).toBeInTheDocument();

    await user.click(screen.getByLabelText("MongoDB"));
    const label = footer().getByText(/^\d+ \/ 12 projects$/);
    expect(label).not.toHaveTextContent("12 / 12");

    await user.click(screen.getByRole("button", { name: /contact/i }));
    expect(footer().queryByText(/ projects$/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "projects.tsx" }));
    expect(footer().getByText(/^\d+ \/ 12 projects$/)).toBeInTheDocument();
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

describe("tablist keyboard and ARIA pattern", () => {
  // Opens projects.tsx, about-me.md, contact.ts (contact active, last).
  const openThreeTabs = async (onActiveFileChange = vi.fn()) => {
    const user = userEvent.setup();
    render(<MainSection onActiveFileChange={onActiveFileChange} />);
    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    await user.click(screen.getByRole("button", { name: /personal info/i }));
    await user.click(screen.getByRole("button", { name: /contact/i }));
    return { user, onActiveFileChange };
  };

  it("uses roving tabindex: only the active tab is a tab stop", async () => {
    await openThreeTabs();
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((t) => t.getAttribute("tabindex"))).toEqual(["-1", "-1", "0"]);
    const closeButtons = within(screen.getByRole("tablist")).getAllByRole("button");
    expect(closeButtons).toHaveLength(3);
    for (const closeButton of closeButtons) {
      expect(closeButton).toHaveAttribute("tabindex", "-1");
    }
  });

  it("links the tabpanel to the active tab and each tab to the panel", async () => {
    const { user } = await openThreeTabs();
    const panel = screen.getByRole("tabpanel");
    const active = screen.getByRole("tab", { selected: true });
    expect(active).toHaveAttribute("id");
    expect(panel).toHaveAttribute("aria-labelledby", active.id);
    for (const tab of screen.getAllByRole("tab")) {
      expect(tab).toHaveAttribute("aria-controls", panel.id);
    }

    await user.click(screen.getByRole("tab", { name: "projects.tsx" }));
    const projectsTab = screen.getByRole("tab", { name: "projects.tsx" });
    expect(screen.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", projectsTab.id);
  });

  it("ArrowLeft/ArrowRight move focus and activate the neighbour, wrapping around", async () => {
    const { user, onActiveFileChange } = await openThreeTabs();
    screen.getByRole("tab", { name: "contact.ts" }).focus();

    await user.keyboard("{ArrowRight}"); // wraps to first
    expect(onActiveFileChange).toHaveBeenLastCalledWith("projects");
    expect(screen.getByRole("tab", { name: "projects.tsx" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "projects.tsx" })).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowLeft}"); // wraps to last
    expect(onActiveFileChange).toHaveBeenLastCalledWith("contact");
    expect(screen.getByRole("tab", { name: "contact.ts" })).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(onActiveFileChange).toHaveBeenLastCalledWith("about-me");
    expect(screen.getByRole("tab", { name: "about-me.md" })).toHaveFocus();
  });

  it("Home and End jump to the first and last tab", async () => {
    const { user, onActiveFileChange } = await openThreeTabs();
    screen.getByRole("tab", { name: "contact.ts" }).focus();

    await user.keyboard("{Home}");
    expect(onActiveFileChange).toHaveBeenLastCalledWith("projects");
    expect(screen.getByRole("tab", { name: "projects.tsx" })).toHaveFocus();

    await user.keyboard("{End}");
    expect(onActiveFileChange).toHaveBeenLastCalledWith("contact");
    expect(screen.getByRole("tab", { name: "contact.ts" })).toHaveFocus();
  });

  it("Delete closes the focused tab, reports the new active file and keeps focus in the tablist", async () => {
    const { user, onActiveFileChange } = await openThreeTabs();
    screen.getByRole("tab", { name: "contact.ts" }).focus();

    await user.keyboard("{Delete}");
    expect(screen.queryByRole("tab", { name: "contact.ts" })).not.toBeInTheDocument();
    expect(onActiveFileChange).toHaveBeenLastCalledWith("about-me");
    expect(screen.getByRole("tab", { name: "about-me.md" })).toHaveFocus();

    await user.keyboard("{Delete}");
    await user.keyboard("{Delete}");
    expect(screen.queryAllByRole("tab")).toHaveLength(0);
    expect(onActiveFileChange).toHaveBeenLastCalledWith("welcome");
  });
});

describe("narrow viewport sidebar drawer", () => {
  const setViewport = (narrow: boolean) => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: narrow,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as unknown as typeof window.matchMedia;
  };
  const queryDrawer = () => screen.queryByRole("button", { name: "Close sidebar" });

  afterEach(() => {
    // jsdom does not implement matchMedia; restore that baseline.
    // @ts-expect-error removing the test-only mock
    delete window.matchMedia;
  });

  it("does not open the drawer from the Welcome 'View Projects' action on a narrow viewport", async () => {
    setViewport(true);
    const onActiveFileChange = vi.fn();
    const user = userEvent.setup();
    render(<MainSection onActiveFileChange={onActiveFileChange} />);

    await user.click(screen.getByRole("button", { name: /view projects/i }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("projects");
    expect(queryDrawer()).not.toBeInTheDocument();
  });

  it("does not open the drawer from the Welcome 'About Me' action on a narrow viewport", async () => {
    setViewport(true);
    const user = userEvent.setup();
    render(<MainSection />);

    await user.click(screen.getByRole("button", { name: /about me/i }));
    expect(screen.getByRole("tab", { name: "about-me.md" })).toBeInTheDocument();
    expect(queryDrawer()).not.toBeInTheDocument();
  });

  it("keeps opening the sidebar from Welcome actions on a wide viewport", async () => {
    setViewport(false);
    const user = userEvent.setup();
    render(<MainSection />);

    await user.click(screen.getByRole("button", { name: /view projects/i }));
    expect(queryDrawer()).toBeInTheDocument();
  });

  it("closes the open drawer after an Explorer file pick on a narrow viewport", async () => {
    setViewport(true);
    const onActiveFileChange = vi.fn();
    const user = userEvent.setup();
    render(<MainSection onActiveFileChange={onActiveFileChange} />);

    await user.click(screen.getByRole("button", { name: /personal info/i }));
    expect(queryDrawer()).toBeInTheDocument();
    await user.click(await screen.findByRole("treeitem", { name: "about-me.md" }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("about-me");
    expect(queryDrawer()).not.toBeInTheDocument();
  });

  it("keeps the sidebar open after an Explorer file pick on a wide viewport", async () => {
    setViewport(false);
    const user = userEvent.setup();
    render(<MainSection />);

    await user.click(screen.getByRole("button", { name: /personal info/i }));
    await user.click(await screen.findByRole("treeitem", { name: "about-me.md" }));
    expect(queryDrawer()).toBeInTheDocument();
  });

  it("opens work-experience.tsx from the Explorer and closes the drawer on a narrow viewport", async () => {
    setViewport(true);
    const onActiveFileChange = vi.fn();
    const user = userEvent.setup();
    render(<MainSection onActiveFileChange={onActiveFileChange} />);

    await user.click(screen.getByRole("button", { name: /personal info/i }));
    await user.click(await screen.findByRole("treeitem", { name: "work-experience.tsx" }));
    expect(screen.getByRole("tab", { name: "work-experience.tsx", selected: true })).toBeInTheDocument();
    expect(onActiveFileChange).toHaveBeenLastCalledWith("work-experience");
    expect(queryDrawer()).not.toBeInTheDocument();
  });

  it("does not open the drawer from the AboutMe 'Work Experience' button on a narrow viewport", async () => {
    setViewport(true);
    const onActiveFileChange = vi.fn();
    const user = userEvent.setup();
    render(<MainSection onActiveFileChange={onActiveFileChange} />);

    await user.click(screen.getByRole("button", { name: /about me/i }));
    await user.click(screen.getByRole("button", { name: "Work Experience" }));
    expect(screen.getByRole("tab", { name: "work-experience.tsx", selected: true })).toBeInTheDocument();
    expect(onActiveFileChange).toHaveBeenLastCalledWith("work-experience");
    expect(queryDrawer()).not.toBeInTheDocument();
  });

  it("leaves the Activity Bar toggle unchanged on a narrow viewport", async () => {
    setViewport(true);
    const user = userEvent.setup();
    render(<MainSection />);

    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    expect(queryDrawer()).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    expect(queryDrawer()).not.toBeInTheDocument();
  });
});

describe("tablist modifier keys", () => {
  it("ignores Alt+ArrowLeft so browser/OS shortcuts keep working", async () => {
    const onActiveFileChange = vi.fn();
    const user = userEvent.setup();
    render(<MainSection onActiveFileChange={onActiveFileChange} />);
    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    await user.click(screen.getByRole("button", { name: /contact/i }));

    const contactTab = screen.getByRole("tab", { name: "contact.ts" });
    contactTab.focus();
    onActiveFileChange.mockClear();

    const event = new KeyboardEvent("keydown", {
      key: "ArrowLeft",
      altKey: true,
      bubbles: true,
      cancelable: true,
    });
    contactTab.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
    expect(onActiveFileChange).not.toHaveBeenCalled();
    expect(screen.getByRole("tab", { name: "contact.ts" })).toHaveAttribute("aria-selected", "true");
  });
});

describe("view entrance and the Activity Bar marker", () => {
  const panel = () => screen.getByRole("tabpanel");
  const activityBar = () => within(screen.getByRole("navigation", { name: /activity bar/i }));
  const contentView = () => panel().querySelector(".content-view");

  it("wraps the active view in a wrapper keyed by tab, so only a newly selected tab fades in", async () => {
    const user = userEvent.setup();
    render(<MainSection />);
    await user.click(activityBar().getByRole("button", { name: "Projects" }));
    await user.click(activityBar().getByRole("button", { name: "Contact" }));

    const contact = contentView();
    expect(contact).toBeInTheDocument();
    expect(contact).toContainElement(screen.getByRole("form"));

    // Typing and opening or closing the sidebar change nothing about which view is active.
    await user.type(screen.getByLabelText(/_name/i), "Recruiter");
    await user.click(activityBar().getByRole("button", { name: "Contact" }));
    expect(contentView()).toBe(contact);
    expect(screen.getByLabelText(/_name/i)).toHaveValue("Recruiter");

    // Selecting another tab replaces the wrapper (and with it the view): that is what plays the entrance.
    await user.click(screen.getByRole("tab", { name: "projects.tsx" }));
    expect(contentView()).not.toBe(contact);
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
    expect(panel().querySelectorAll(".content-view")).toHaveLength(1);
  });

  it("still starts a view fresh when its tab is selected again, as before the entrance existed", async () => {
    const user = userEvent.setup();
    render(<MainSection />);
    await user.click(activityBar().getByRole("button", { name: "Projects" }));
    await user.click(activityBar().getByRole("button", { name: "Contact" }));
    await user.type(screen.getByLabelText(/_name/i), "Recruiter");

    await user.click(screen.getByRole("tab", { name: "projects.tsx" }));
    await user.click(screen.getByRole("tab", { name: "contact.ts" }));

    expect(screen.getByLabelText(/_name/i)).toHaveValue("");
  });

  it("slides one marker between the Activity Bar buttons and fades it out in place when the sidebar closes", async () => {
    const user = userEvent.setup();
    render(<MainSection />);
    const marker = () => document.querySelector(".activity-bar-marker") as HTMLElement;
    const index = () =>
      (document.querySelector(".activity-bar-track") as HTMLElement).style.getPropertyValue(
        "--marker-index"
      );
    const pressed = () =>
      activityBar()
        .getAllByRole("button")
        .map((button) => button.getAttribute("aria-pressed"));

    expect(document.querySelectorAll(".activity-bar-marker")).toHaveLength(1);
    expect(marker()).toHaveAttribute("data-visible", "false");
    expect(marker()).toHaveAttribute("aria-hidden", "true");
    expect(pressed()).toEqual(["false", "false", "false", "false"]);

    await user.click(activityBar().getByRole("button", { name: "Projects" }));
    expect(marker()).toHaveAttribute("data-visible", "true");
    expect(index()).toBe("1");
    expect(pressed()).toEqual(["false", "true", "false", "false"]);

    await user.click(activityBar().getByRole("button", { name: "Contact" }));
    expect(index()).toBe("2");
    expect(pressed()).toEqual(["false", "false", "true", "false"]);

    // Closing keeps the marker where it was, so it fades out there instead of sliding away.
    await user.click(activityBar().getByRole("button", { name: "Contact" }));
    expect(marker()).toHaveAttribute("data-visible", "false");
    expect(index()).toBe("2");
    expect(pressed()).toEqual(["false", "false", "false", "false"]);

    await user.click(activityBar().getByRole("button", { name: "Personal info" }));
    expect(marker()).toHaveAttribute("data-visible", "true");
    expect(index()).toBe("0");
  });
});

describe("switching views in the shared workspace panel", () => {
  it("starts a newly selected tab at the top of the panel", async () => {
    const user = userEvent.setup();
    render(<MainSection />);
    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    const panel = screen.getByRole("tabpanel");
    // jsdom does no scrolling, so give the panel a scrollTop that remembers writes.
    Object.defineProperty(panel, "scrollTop", { value: 0, writable: true });

    panel.scrollTop = 300;
    await user.click(screen.getByRole("button", { name: /contact/i }));
    expect(panel.scrollTop).toBe(0);

    panel.scrollTop = 120;
    await user.click(screen.getByRole("tab", { name: "projects.tsx" }));
    expect(panel.scrollTop).toBe(0);
  });

  it("moves focus to the new tab after the About Me 'Work Experience' button", async () => {
    const user = userEvent.setup();
    render(<MainSection />);
    await user.click(screen.getByRole("button", { name: /^about me$/i }));
    await user.click(screen.getByRole("button", { name: "Work Experience" }));
    expect(screen.getByRole("tab", { name: "work-experience.tsx" })).toHaveFocus();

    // A second visit, with the tab already open, does the same.
    await user.click(screen.getByRole("tab", { name: "about-me.md" }));
    await user.click(screen.getByRole("button", { name: "Work Experience" }));
    expect(screen.getByRole("tab", { name: "work-experience.tsx" })).toHaveFocus();
  });
});
