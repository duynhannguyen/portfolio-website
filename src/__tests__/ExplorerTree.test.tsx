import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ExplorerTree from "../components/folderStructure/ExplorerTree";
import MainSection from "../components/mainSection/MainSection";
import { fileList } from "../constants/constants";

const renderTree = (selectedKeys: string[] = []) => {
  const onActivateFile = vi.fn();
  const view = render(
    <ExplorerTree
      folders={fileList}
      selectedKeys={selectedKeys}
      onActivateFile={onActivateFile}
      ariaLabel="Explorer files"
    />
  );
  return { onActivateFile, ...view };
};

const folderRow = () => screen.getByRole("treeitem", { name: "bio" });
const fileRow = () => screen.getByRole("treeitem", { name: "about-me.md" });
const workExpRow = () => screen.getByRole("treeitem", { name: "work-experience.tsx" });

describe("ExplorerTree semantics", () => {
  it("exposes a labelled tree whose folder is open and whose file sits one level in", () => {
    renderTree();

    expect(screen.getByRole("tree", { name: "Explorer files" })).toBeInTheDocument();
    expect(folderRow()).toHaveAttribute("aria-expanded", "true");
    expect(folderRow()).toHaveAttribute("aria-level", "1");
    expect(folderRow()).not.toHaveAttribute("aria-selected");
    expect(fileRow()).toHaveAttribute("aria-level", "2");
    expect(fileRow()).toHaveAttribute("aria-setsize", "2");
    expect(fileRow()).toHaveAttribute("aria-posinset", "1");
    expect(fileRow()).not.toHaveAttribute("aria-expanded");
    expect(workExpRow()).toHaveAttribute("aria-level", "2");
    expect(workExpRow()).toHaveAttribute("aria-setsize", "2");
    expect(workExpRow()).toHaveAttribute("aria-posinset", "2");
    expect(workExpRow()).not.toHaveAttribute("aria-expanded");
  });

  it("marks only the file of the active tab as selected", () => {
    const { rerender, onActivateFile } = renderTree();
    expect(fileRow()).toHaveAttribute("aria-selected", "false");
    expect(workExpRow()).toHaveAttribute("aria-selected", "false");

    rerender(
      <ExplorerTree
        folders={fileList}
        selectedKeys={["about-me"]}
        onActivateFile={onActivateFile}
        ariaLabel="Explorer files"
      />
    );
    expect(fileRow()).toHaveAttribute("aria-selected", "true");
    expect(workExpRow()).toHaveAttribute("aria-selected", "false");
  });

  it("keeps a single tab stop: the first row, or the selected file once there is one", () => {
    const { unmount } = renderTree();
    expect(screen.getAllByRole("treeitem").filter((row) => row.tabIndex === 0)).toEqual([folderRow()]);
    unmount();

    renderTree(["about-me"]);
    expect(screen.getAllByRole("treeitem").filter((row) => row.tabIndex === 0)).toEqual([fileRow()]);
  });
});

describe("ExplorerTree keyboard and pointer", () => {
  it("moves with Up, Down, Home and End and keeps the tab stop on the focused row", async () => {
    const user = userEvent.setup();
    renderTree();

    await user.tab();
    expect(folderRow()).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(fileRow()).toHaveFocus();
    expect(fileRow()).toHaveAttribute("tabindex", "0");
    expect(folderRow()).toHaveAttribute("tabindex", "-1");

    await user.keyboard("{ArrowDown}");
    expect(workExpRow()).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(fileRow()).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(folderRow()).toHaveFocus();
    await user.keyboard("{End}");
    expect(workExpRow()).toHaveFocus();
    await user.keyboard("{Home}");
    expect(folderRow()).toHaveFocus();
  });

  it("collapses with Left, expands with Right, and moves into or out of the folder", async () => {
    const user = userEvent.setup();
    renderTree();

    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(folderRow()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("treeitem", { name: "about-me.md" })).not.toBeInTheDocument();

    await user.keyboard("{ArrowRight}");
    expect(folderRow()).toHaveAttribute("aria-expanded", "true");
    expect(folderRow()).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(fileRow()).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(folderRow()).toHaveFocus();
    expect(folderRow()).toHaveAttribute("aria-expanded", "true");
  });

  it("opens the file with Enter or Space and toggles the folder instead", async () => {
    const user = userEvent.setup();
    const { onActivateFile } = renderTree();

    await user.tab();
    await user.keyboard("{Enter}");
    expect(folderRow()).toHaveAttribute("aria-expanded", "false");
    await user.keyboard(" ");
    expect(folderRow()).toHaveAttribute("aria-expanded", "true");
    expect(onActivateFile).not.toHaveBeenCalled();

    await user.keyboard("{ArrowDown}{Enter}");
    expect(onActivateFile).toHaveBeenLastCalledWith("about-me");
    await user.keyboard(" ");
    expect(onActivateFile).toHaveBeenCalledTimes(2);
  });

  it("ignores keys it does not handle and shortcuts with modifiers", async () => {
    const user = userEvent.setup();
    renderTree();

    await user.tab();
    await user.keyboard("a");
    await user.keyboard("{Alt>}{ArrowLeft}{/Alt}");
    expect(folderRow()).toHaveAttribute("aria-expanded", "true");
  });

  it("opens the file on click and toggles the folder on click", async () => {
    const user = userEvent.setup();
    const { onActivateFile } = renderTree();

    await user.click(fileRow());
    expect(onActivateFile).toHaveBeenCalledWith("about-me");
    expect(fileRow()).toHaveFocus();

    await user.click(folderRow());
    expect(folderRow()).toHaveAttribute("aria-expanded", "false");
    expect(folderRow()).toHaveFocus();
  });
});

describe("Explorer in the workspace", () => {
  it("opens about-me.md from the keyboard after its tab was closed", async () => {
    const onActiveFileChange = vi.fn();
    const user = userEvent.setup();
    render(<MainSection onActiveFileChange={onActiveFileChange} />);

    await user.click(screen.getByRole("button", { name: /personal info/i }));
    await user.click(screen.getByRole("button", { name: /close about-me\.md/i }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("welcome");
    expect(fileRow()).toHaveAttribute("aria-selected", "false");

    fileRow().focus();
    await user.keyboard("{Enter}");
    expect(onActiveFileChange).toHaveBeenLastCalledWith("about-me");
    expect(screen.getByRole("tab", { name: "about-me.md", selected: true })).toBeInTheDocument();
    expect(fileRow()).toHaveAttribute("aria-selected", "true");
  });
});
