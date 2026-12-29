import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import MainSection from "../components/mainSection/MainSection";
import Project from "../components/project/Project";
import { PROJECTS_COPY, projectList, techList } from "../constants/constants";
import { installContainerWidth } from "../test/containerWidth";

const WIDE = 1000;
const NARROW = 500;

type Width = ReturnType<typeof installContainerWidth>;
let width: Width | undefined;

const openProjects = async (
  user: ReturnType<typeof userEvent.setup>,
  containerWidth: number,
) => {
  width = installContainerWidth(containerWidth);
  render(<MainSection />);
  await user.click(screen.getByRole("button", { name: /^projects$/i }));
};

/** Wide layout file buttons, scoped away from the tab-bar "Close …tsx" buttons. */
const fileButtons = () =>
  within(screen.getByRole("navigation", { name: PROJECTS_COPY.listLabel })).getAllByRole(
    "button",
    { name: /\.tsx$/ },
  );

afterEach(() => {
  width?.restore();
  width = undefined;
});

describe.each([
  ["wide", WIDE],
  ["narrow", NARROW],
])("Projects view, stack filter & copy (%s)", (_label, containerWidth) => {
  const projectCount = () =>
    containerWidth === WIDE
      ? fileButtons().length
      : screen.getAllByRole("button", { name: /\.tsx/ }).filter((button) => button.hasAttribute("aria-expanded")).length;

  it("keeps projects visible after window load and renders projectTag chips", async () => {
    const user = userEvent.setup();
    await openProjects(user, containerWidth);

    fireEvent(window, new Event("load"));
    expect(screen.getAllByText(/Shop & Go/).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Stripe").length).toBeGreaterThan(0);
  });

  it("shows an empty state with Clear filters when disjoint stack tags yield 0 matches", async () => {
    const user = userEvent.setup();
    await openProjects(user, containerWidth);

    await user.click(screen.getByLabelText("MongoDB"));
    await user.click(screen.getByLabelText("PostgreSQL"));

    expect(screen.getByText(/no projects match/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: PROJECTS_COPY.listLabel }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /clear filters/i }));
    expect(projectCount()).toBe(10);
  });

  it("resets the sidebar checkboxes and list from the sidebar Clear button", async () => {
    const user = userEvent.setup();
    await openProjects(user, containerWidth);

    await user.click(screen.getByLabelText("MongoDB"));
    expect(screen.getByLabelText("MongoDB")).toBeChecked();
    expect(projectCount()).toBeLessThan(10);

    await user.click(screen.getByRole("button", { name: /^clear/i }));
    expect(screen.getByLabelText("MongoDB")).not.toBeChecked();
    expect(projectCount()).toBe(10);
    expect(screen.queryByRole("button", { name: /^clear/i })).not.toBeInTheDocument();
  });

  it("never sorts the shared techList in place while rendering the filter", async () => {
    const sortSpy = vi.spyOn(techList, "sort");
    const user = userEvent.setup();
    await openProjects(user, containerWidth);
    await user.click(screen.getByLabelText("MongoDB"));

    expect(sortSpy).not.toHaveBeenCalled();
    sortSpy.mockRestore();
  });

  it("exposes project and empty-state accessible names from PROJECTS_COPY", async () => {
    const user = userEvent.setup();
    await openProjects(user, containerWidth);

    expect(screen.getByAltText("Shop & Go screenshot")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Shop & Go tech stack" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Live Demo: Shop & Go" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
    expect(screen.getByRole("link", { name: "Source code: Shop & Go" })).toBeInTheDocument();
    expect(PROJECTS_COPY.sourceAriaLabel("X")).toBe("Source code: X");

    await user.click(screen.getByLabelText("MongoDB"));
    await user.click(screen.getByLabelText("PostgreSQL"));
    expect(screen.getByRole("list", { name: "Selected tags" })).toBeInTheDocument();
  });
});

describe("Projects wide layout (split pane)", () => {
  it("lists 10 files, shows one detail, and switches the selection", async () => {
    const user = userEvent.setup();
    await openProjects(user, WIDE);

    expect(fileButtons()).toHaveLength(10);
    expect(screen.getByRole("button", { name: "shopandgo.tsx" })).toHaveAttribute(
      "aria-current",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "weather-app.tsx" }));
    expect(screen.getByRole("button", { name: "weather-app.tsx" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByRole("button", { name: "shopandgo.tsx" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getAllByRole("link", { name: /live demo/i })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 2, name: "Weather App" })).toBeInTheDocument();
  });

  it("shows the breadcrumb, the address bar host and the code snippet of the selection", async () => {
    const user = userEvent.setup();
    await openProjects(user, WIDE);

    expect(screen.getByText("shopandgo.tsx", { selector: "strong" })).toBeInTheDocument();
    expect(
      screen.getByText("shopandgo-ecommerce.vercel.app", { selector: ".projects-split__url" }),
    ).toBeInTheDocument();
    expect(screen.getByText("shopandgo", { selector: ".project-code__name" })).toBeInTheDocument();
    expect(screen.getByText(/live:/)).toBeInTheDocument();
  });

  it("switches the large screenshot with the two thumbnail buttons", async () => {
    const user = userEvent.setup();
    await openProjects(user, WIDE);

    const first = screen.getByRole("button", { name: PROJECTS_COPY.thumbnailAriaLabel("Shop & Go", 1) });
    const second = screen.getByRole("button", { name: PROJECTS_COPY.thumbnailAriaLabel("Shop & Go", 2) });
    expect(first).toHaveAttribute("aria-pressed", "true");
    expect(second).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByAltText("Shop & Go screenshot")).toHaveAttribute(
      "src",
      expect.stringContaining("front"),
    );

    await user.click(second);
    expect(second).toHaveAttribute("aria-pressed", "true");
    expect(first).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByAltText("Shop & Go screenshot")).toHaveAttribute(
      "src",
      expect.stringContaining("back"),
    );
  });

  it("loads the visible screenshot eagerly and defers the thumbnails", async () => {
    const user = userEvent.setup();
    await openProjects(user, WIDE);

    const main = screen.getByAltText("Shop & Go screenshot");
    expect(main).not.toHaveAttribute("loading");
    expect(main).toHaveAttribute("decoding", "async");
    const thumbs = screen
      .getAllByRole("button", { name: /Shop & Go, view/ })
      .map((button) => within(button).getByRole("presentation"));
    expect(thumbs).toHaveLength(2);
    thumbs.forEach((thumb) => {
      expect(thumb).toHaveAttribute("loading", "lazy");
      expect(thumb).toHaveAttribute("decoding", "async");
    });
  });

  it("falls back to the first remaining project when a filter removes the selected one", async () => {
    const user = userEvent.setup();
    await openProjects(user, WIDE);

    await user.click(screen.getByRole("button", { name: "weather-app.tsx" }));
    await user.click(screen.getByLabelText("HTML"));

    const files = fileButtons();
    expect(files.length).toBeGreaterThan(0);
    expect(files.length).toBeLessThan(10);
    expect(screen.queryByRole("button", { name: "weather-app.tsx" })).not.toBeInTheDocument();
    expect(files[0]).toHaveAttribute("aria-current", "true");
    expect(screen.getAllByRole("link", { name: /live demo/i })).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: /^clear/i }));
    expect(fileButtons()).toHaveLength(10);
    expect(screen.getAllByRole("button", { current: true })).toHaveLength(1);
  });
});

describe("Projects narrow layout (peek list)", () => {
  const rowByName = (name: string) =>
    screen.getByRole("button", { name: new RegExp(`^${name}`) });

  it("opens the first row at start; opening another closes it; the same row closes", async () => {
    const user = userEvent.setup();
    await openProjects(user, NARROW);

    const projectRows = () =>
      screen
        .queryAllByRole("button", { expanded: true })
        .filter((button) => /\.tsx/.test(button.textContent ?? ""));
    expect(projectRows()).toHaveLength(1);
    expect(rowByName("shopandgo.tsx")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("link", { name: /live demo/i })).toHaveLength(1);

    await user.click(rowByName("issue-tracker.tsx"));
    expect(rowByName("shopandgo.tsx")).toHaveAttribute("aria-expanded", "false");
    expect(rowByName("issue-tracker.tsx")).toHaveAttribute("aria-expanded", "true");
    expect(rowByName("issue-tracker.tsx")).toHaveFocus();
    expect(screen.getAllByRole("link", { name: /live demo/i })).toHaveLength(1);

    await user.click(rowByName("issue-tracker.tsx"));
    expect(rowByName("issue-tracker.tsx")).toHaveAttribute("aria-expanded", "false");
    expect(projectRows()).toHaveLength(0);
    expect(screen.queryAllByRole("link", { name: /live demo/i })).toHaveLength(0);
    expect(screen.queryAllByRole("region")).toHaveLength(0);
  });

  it("renders the open peek with the summary before the screenshot, linked by aria-controls", async () => {
    const user = userEvent.setup();
    await openProjects(user, NARROW);

    const row = rowByName("shopandgo.tsx");
    const peek = screen.getByRole("region", { name: "Shop & Go" });
    expect(row).toHaveAttribute("aria-controls", peek.id);
    expect(rowByName("issue-tracker.tsx")).not.toHaveAttribute("aria-controls");
    expect(within(peek).getByRole("heading", { level: 2, name: "Shop & Go" })).toBeInTheDocument();
    const heading = within(peek).getByRole("heading", { level: 2 });
    const shot = within(peek).getByRole("img", { name: "Shop & Go screenshot" });
    expect(
      heading.compareDocumentPosition(shot) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    // Two thumbnails, like the wide layout, instead of two full-size screenshots.
    expect(within(peek).getAllByRole("button", { name: /^Shop & Go, view \d$/ })).toHaveLength(2);
  });

  it("loads the preview of the open peek eagerly and defers the thumbnails", async () => {
    const user = userEvent.setup();
    await openProjects(user, NARROW);

    const peek = screen.getByRole("region", { name: "Shop & Go" });
    const preview = within(peek).getByRole("img", { name: "Shop & Go screenshot" });
    expect(preview).not.toHaveAttribute("loading");
    const thumbs = within(peek)
      .getAllByRole("button", { name: /^Shop & Go, view \d$/ })
      .map((button) => button.querySelector("img"));
    for (const thumb of thumbs) {
      expect(thumb).toHaveAttribute("loading", "lazy");
      expect(thumb).toHaveAttribute("decoding", "async");
    }
  });

  it("switches the preview with the thumbnails, then opens the shown image full size", async () => {
    const user = userEvent.setup();
    await openProjects(user, NARROW);

    const peek = screen.getByRole("region", { name: "Shop & Go" });
    const shopAndGo = projectList.find((project) => project.projectName === "Shop & Go")!;
    await user.click(within(peek).getByRole("button", { name: "Shop & Go, view 2" }));
    expect(within(peek).getByAltText("Shop & Go screenshot")).toHaveAttribute(
      "src",
      shopAndGo.projectImg.back,
    );

    const enlarge = within(peek).getByRole("button", {
      name: PROJECTS_COPY.enlargeLabel("Shop & Go"),
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(enlarge);

    const dialog = screen.getByRole("dialog", { name: "Shop & Go screenshot" });
    expect(within(dialog).getByRole("img")).toHaveAttribute("src", shopAndGo.projectImg.back);

    await user.click(within(dialog).getByRole("button", { name: PROJECTS_COPY.closeImageLabel }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows at most 3 tags on a row plus a +n count", async () => {
    const user = userEvent.setup();
    await openProjects(user, NARROW);

    // Shop & Go has 5 tags -> 3 shown, "+2"
    expect(within(rowByName("shopandgo.tsx")).getByText("+2")).toBeInTheDocument();
  });

  it("keeps the project selected in the wide layout open after resizing to narrow", async () => {
    const user = userEvent.setup();
    await openProjects(user, WIDE);

    await user.click(screen.getByRole("button", { name: "weather-app.tsx" }));
    width?.setWidth(NARROW);

    expect(rowByName("weather-app.tsx")).toHaveAttribute("aria-expanded", "true");
    expect(rowByName("shopandgo.tsx")).toHaveAttribute("aria-expanded", "false");

    width?.setWidth(WIDE);
    expect(screen.getByRole("button", { name: "weather-app.tsx" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });
});

describe("Projects effective selection is shared by both layouts", () => {
  const rowByName = (name: string) =>
    screen.getByRole("button", { name: new RegExp(`^${name}`) });
  const openRows = () =>
    screen
      .queryAllByRole("button", { expanded: true })
      .filter((button) => /\.tsx/.test(button.textContent ?? ""));

  it("wide fallback after filtering opens the same project when resized to narrow", async () => {
    const user = userEvent.setup();
    await openProjects(user, WIDE);

    await user.click(screen.getByRole("button", { name: "weather-app.tsx" }));
    await user.click(screen.getByLabelText("HTML"));
    const firstRemaining = fileButtons()[0];
    expect(firstRemaining).toHaveAttribute("aria-current", "true");
    const fileName = firstRemaining.textContent ?? "";

    width?.setWidth(NARROW);
    expect(openRows()).toHaveLength(1);
    expect(rowByName(fileName)).toHaveAttribute("aria-expanded", "true");
  });

  it("narrow: a filter that removes the open row opens the first remaining row, and clearing keeps it", async () => {
    const user = userEvent.setup();
    await openProjects(user, NARROW);

    await user.click(rowByName("weather-app.tsx"));
    await user.click(screen.getByLabelText("HTML"));
    expect(openRows()).toHaveLength(1);
    expect(rowByName("photo-community-template.tsx")).toHaveAttribute("aria-expanded", "true");

    await user.click(screen.getByRole("button", { name: /^clear/i }));
    expect(openRows()).toHaveLength(1);
    expect(rowByName("photo-community-template.tsx")).toHaveAttribute("aria-expanded", "true");
  });

  it("narrow: an explicitly closed list stays closed across filter changes; wide still shows one project", async () => {
    const user = userEvent.setup();
    await openProjects(user, NARROW);

    await user.click(rowByName("shopandgo.tsx"));
    expect(openRows()).toHaveLength(0);
    await user.click(screen.getByLabelText("HTML"));
    expect(openRows()).toHaveLength(0);

    width?.setWidth(WIDE);
    expect(fileButtons()[0]).toHaveAttribute("aria-current", "true");
    expect(screen.getAllByRole("link", { name: /live demo/i })).toHaveLength(1);
  });

  it("wide: the thumbnail choice resets when the selection changes through the filter fallback", async () => {
    const user = userEvent.setup();
    await openProjects(user, WIDE);

    const thumb = (view: number) =>
      screen.getByRole("button", { name: new RegExp(`view ${view}$`) });
    await user.click(thumb(2));
    expect(thumb(2)).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByLabelText("HTML"));
    expect(screen.queryByRole("button", { name: "shopandgo.tsx" })).not.toBeInTheDocument();
    expect(thumb(1)).toHaveAttribute("aria-pressed", "true");
    expect(thumb(2)).toHaveAttribute("aria-pressed", "false");
  });
});

describe("Projects mounted with a filter that matches nothing", () => {
  it("opens the first project in the narrow layout once the filter is cleared", () => {
    width = installContainerWidth(NARROW);
    const { rerender } = render(<Project myProjects={[]} />);
    expect(screen.getByText(/no projects match/i)).toBeInTheDocument();

    rerender(<Project myProjects={projectList} />);
    expect(screen.getByRole("button", { name: /^shopandgo\.tsx/ })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getAllByRole("link", { name: /live demo/i })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Source code: Shop & Go" })).toBeInTheDocument();
  });
});

describe("Projects empty state keeps a measurable root", () => {
  it("reacts to the container width after the empty state is cleared", async () => {
    const user = userEvent.setup();
    await openProjects(user, NARROW);

    await user.click(screen.getByLabelText("MongoDB"));
    await user.click(screen.getByLabelText("PostgreSQL"));
    expect(document.querySelector(".project-view")).toHaveAttribute("data-layout", "narrow");

    await user.click(screen.getByRole("button", { name: /clear filters/i }));
    expect(document.querySelector(".project-view")).toHaveAttribute("data-layout", "narrow");
    expect(screen.getAllByRole("button", { expanded: true }).length).toBeGreaterThan(0);
  });
});

describe("Project screenshots", () => {
  it("points every front and back image at a WebP file", () => {
    const paths = projectList.flatMap((project) => [project.projectImg.front, project.projectImg.back]);
    expect(paths).toHaveLength(20);
    paths.forEach((path) => expect(path).toMatch(/\.webp$/));
  });
});

describe.each([
  ["wide", WIDE],
  ["narrow", NARROW],
])("Project key features (%s layout)", (_layout, width) => {
  it("lists the key features of the flagship projects under their own name", async () => {
    await openProjects(userEvent.setup(), width);
    // Shop & Go is the first project, so it is already selected or open.
    const shopAndGo = projectList.find((project) => project.projectName === "Shop & Go")!;
    const list = screen.getByRole("list", {
      name: PROJECTS_COPY.featuresAriaLabel("Shop & Go"),
    });
    expect(within(list).getAllByRole("listitem").map((item) => item.textContent)).toEqual(
      shopAndGo.keyFeatures
    );
  });
});

describe("Project key features data", () => {
  it("covers Shop & Go and Issue Tracker, and draws no empty block for the others", () => {
    expect(
      projectList.filter((project) => project.keyFeatures).map((project) => project.projectName)
    ).toEqual(["Shop & Go", "Issue Tracker"]);
    render(<Project myProjects={projectList.filter((p) => p.projectName === "Todo List")} />);
    expect(screen.queryByText(PROJECTS_COPY.featuresTitle)).toBeNull();
  });
});
