import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COMPANION_LIST, COMPANION_STORAGE_KEY } from "../constants/constants";

/** The choice lives in a module and is read from storage once per load, so load it afresh. */
const renderApp = async () => {
  vi.resetModules();
  const { default: MainSection } = await import("../components/mainSection/MainSection");
  return render(<MainSection />);
};

const openView = (user: ReturnType<typeof userEvent.setup>, name: string) =>
  user.click(
    within(screen.getByRole("navigation", { name: /activity bar/i })).getByRole("button", { name }),
  );

/** The companions on the page itself, without the previews in the sidebar. */
const onPage = (container: HTMLElement) =>
  [...container.querySelectorAll(".companion")]
    .filter((figure) => !figure.closest("aside"))
    .map((figure) => figure.getAttribute("data-companion"));

describe("companion picker", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => window.localStorage.clear());

  it("offers every companion, with the hermit crab chosen first", async () => {
    const user = userEvent.setup();
    const { container } = await renderApp();
    expect(onPage(container)).toEqual(["hermit-crab"]);
    await openView(user, "Companion");
    expect(screen.getAllByRole("radio").map((radio) => radio.getAttribute("value"))).toEqual(
      COMPANION_LIST.map(({ id }) => id),
    );
    expect(screen.getByRole("radio", { name: "Hermit crab" })).toBeChecked();
    expect(screen.queryAllByRole("tab")).toHaveLength(0);
  });

  it("changes the companion on every page, waves once chosen, and remembers it", async () => {
    const user = userEvent.setup();
    const view = await renderApp();
    await openView(user, "Companion");
    await user.click(screen.getByRole("radio", { name: "Penguin" }));
    expect(onPage(view.container)).toEqual(["penguin"]);
    const waving = view.container.querySelectorAll('aside [data-mood="wave"]');
    expect([...waving].map((figure) => figure.getAttribute("data-companion"))).toEqual(["penguin"]);

    for (const page of ["Personal info", "Projects", "Contact"]) {
      await openView(user, page);
      expect(onPage(view.container)).toEqual(["penguin"]);
    }
    expect(window.localStorage.getItem(COMPANION_STORAGE_KEY)).toBe("penguin");

    view.unmount();
    expect(onPage((await renderApp()).container)).toEqual(["penguin"]);
  });

  it("introduces the companion just chosen: it waves, plays its first act, and sits still", async () => {
    const user = userEvent.setup();
    const { container } = await renderApp();
    await openView(user, "Companion");
    vi.useFakeTimers();
    try {
      fireEvent.click(screen.getByRole("radio", { name: "Dog" }));
      const preview = container.querySelector('aside [data-companion="dog"]');
      expect(preview).toHaveAttribute("data-mood", "wave");
      act(() => void vi.advanceTimersByTime(3500));
      expect(preview).toHaveAttribute("data-act", "fetch");
      act(() => void vi.advanceTimersByTime(6000));
      expect(preview).toHaveAttribute("data-mood", "still");
      expect(preview).not.toHaveAttribute("data-act");
    } finally {
      vi.useRealTimers();
    }
  });

  it("falls back to the hermit crab when the stored name is unknown", async () => {
    window.localStorage.setItem(COMPANION_STORAGE_KEY, "dragon");
    expect(onPage((await renderApp()).container)).toEqual(["hermit-crab"]);
  });

  it("stays open while the visitor goes through the open tabs", async () => {
    const user = userEvent.setup();
    await renderApp();
    await openView(user, "Projects");
    await openView(user, "Contact");
    await openView(user, "Companion");
    await user.click(screen.getByRole("tab", { name: "projects.tsx" }));
    expect(screen.getByRole("complementary", { name: "Companion" })).toBeInTheDocument();
  });
});
