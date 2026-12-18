import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import MainSection from "../components/mainSection/MainSection";
import {
  IDE_CHROME_COPY,
  PROJECTS_COPY,
  projectList,
  techList,
} from "../constants/constants";

const openFilter = async (user: ReturnType<typeof userEvent.setup>) => {
  render(<MainSection />);
  await user.click(screen.getByRole("button", { name: /^projects$/i }));
};

/** Expected count, worked out from the data with the AND rule written out by hand. */
const visibleWith = (selected: string[], tag: string) =>
  projectList.filter(
    (project) =>
      selected.every((name) => project.projectTag.includes(name)) &&
      project.projectTag.includes(tag),
  ).length;

const checkbox = (name: string) => screen.getByRole("checkbox", { name });
const spoken = (count: number) => PROJECTS_COPY.filterCountLabel(count);

const headingRow = () =>
  screen.getByRole("heading", { name: IDE_CHROME_COPY.sidebarHeaders.projects })
    .parentElement as HTMLElement;

describe("Filter sidebar counts", () => {
  it("keeps the plain tech name as each checkbox's accessible name", async () => {
    const user = userEvent.setup();
    await openFilter(user);

    for (const { name } of techList) {
      expect(checkbox(name)).toBeInTheDocument();
    }
  });

  it("describes every checkbox with its project count before any filter is on", async () => {
    const user = userEvent.setup();
    await openFilter(user);

    for (const { name } of techList) {
      expect(checkbox(name)).toHaveAccessibleDescription(
        spoken(visibleWith([], name)),
      );
    }
    expect(checkbox("React")).toHaveAccessibleDescription(
      spoken(projectList.filter((p) => p.projectTag.includes("React")).length),
    );
  });

  it("shows the number beside each label, hidden from the accessibility tree", async () => {
    const user = userEvent.setup();
    await openFilter(user);

    const label = checkbox("MongoDB").closest("label") as HTMLElement;
    const row = label.parentElement as HTMLElement;
    const count = within(row).getByText(String(visibleWith([], "MongoDB")));
    expect(count).toHaveAttribute("aria-hidden", "true");
    expect(count).toHaveClass("fillter-option-count");
    // Not part of the label, so getByLabelText("MongoDB") and the name stay exact.
    expect(label).not.toContainElement(count);
    expect(label).toHaveTextContent(/^MongoDB$/);
  });

  it("updates every count live as filters are added and removed", async () => {
    const user = userEvent.setup();
    await openFilter(user);

    await user.click(checkbox("React"));
    for (const { name } of techList) {
      expect(checkbox(name)).toHaveAccessibleDescription(
        spoken(visibleWith(["React"], name)),
      );
    }
    // A checked tag's count is the number of visible projects.
    expect(checkbox("React")).toHaveAccessibleDescription(
      spoken(visibleWith([], "React")),
    );

    await user.click(checkbox("TypeScript"));
    for (const { name } of techList) {
      expect(checkbox(name)).toHaveAccessibleDescription(
        spoken(visibleWith(["React", "TypeScript"], name)),
      );
    }

    await user.click(checkbox("React"));
    for (const { name } of techList) {
      expect(checkbox(name)).toHaveAccessibleDescription(
        spoken(visibleWith(["TypeScript"], name)),
      );
    }
  });

  it("keeps a tag with no matching project enabled and flags it as empty", async () => {
    const user = userEvent.setup();
    await openFilter(user);

    await user.click(checkbox("MongoDB"));
    expect(visibleWith(["MongoDB"], "PostgreSQL")).toBe(0);

    const postgres = checkbox("PostgreSQL");
    expect(postgres).toBeEnabled();
    expect(postgres).toHaveAccessibleDescription(spoken(0));
    expect(postgres.closest("label")).toHaveClass("fillter-option--empty");
    expect(checkbox("MongoDB").closest("label")).not.toHaveClass(
      "fillter-option--empty",
    );

    // Still selectable: the list shows the empty state.
    await user.click(postgres);
    expect(screen.getByText(/no projects match/i)).toBeInTheDocument();
    expect(postgres).toBeChecked();
  });

  it("does not dim a checked tag even when its count could read zero", async () => {
    const user = userEvent.setup();
    await openFilter(user);

    await user.click(checkbox("MongoDB"));
    await user.click(checkbox("PostgreSQL"));
    expect(checkbox("PostgreSQL").closest("label")).not.toHaveClass(
      "fillter-option--empty",
    );
  });
});

describe("Filter sidebar heading row", () => {
  it("reserves no space under the heading while no filter is active", async () => {
    const user = userEvent.setup();
    await openFilter(user);

    expect(screen.queryByRole("button", { name: /^clear/i })).not.toBeInTheDocument();
    expect(document.querySelector(".fillter-toolbar")).toBeNull();

    const list = document.querySelector(".fillter-option-wrap") as HTMLElement;
    expect(
      within(list.firstElementChild as HTMLElement).getByRole("checkbox"),
    ).toBe(checkbox(techList[0].name));
    // Heading row holds the title only.
    expect(headingRow().children).toHaveLength(1);
  });

  it("puts Clear on the heading row, beside the title, and leaves the list untouched", async () => {
    const user = userEvent.setup();
    await openFilter(user);

    const list = document.querySelector(".fillter-option-wrap") as HTMLElement;
    const childCount = list.children.length;
    const optionsBefore = within(list).getAllByRole("checkbox").length;

    await user.click(checkbox("React"));
    const clear = screen.getByRole("button", { name: /^clear/i });

    expect(headingRow()).toContainElement(clear);
    expect(list).not.toContainElement(clear);
    expect(clear).toHaveTextContent(PROJECTS_COPY.filterClearLabel);
    expect(clear).toHaveTextContent("1");
    // Nothing is added to or removed from the list when Clear appears.
    expect(list.children).toHaveLength(childCount);
    expect(within(list).getAllByRole("checkbox")).toHaveLength(optionsBefore);
  });

  it("shows how many filters are active in the Clear button", async () => {
    const user = userEvent.setup();
    await openFilter(user);

    await user.click(checkbox("CSS"));
    await user.click(checkbox("JavaScript"));
    expect(screen.getByRole("button", { name: /^clear/i })).toHaveTextContent("2");
  });

  it("clears every filter, restores the counts and removes the button", async () => {
    const user = userEvent.setup();
    await openFilter(user);

    await user.click(checkbox("TypeScript"));
    await user.click(checkbox("CSS"));
    expect(checkbox("HTML")).toHaveAccessibleDescription(spoken(0));
    await user.click(screen.getByRole("button", { name: /^clear/i }));

    for (const { name } of techList) {
      expect(checkbox(name)).not.toBeChecked();
      expect(checkbox(name)).toHaveAccessibleDescription(
        spoken(visibleWith([], name)),
      );
    }
    expect(screen.queryByRole("button", { name: /^clear/i })).not.toBeInTheDocument();
    expect(headingRow().children).toHaveLength(1);
  });
});
