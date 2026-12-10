import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import MainSection from "../components/mainSection/MainSection";
import { PROJECTS_COPY, techList } from "../constants/constants";

describe("Projects grid, card tags & stack filter", () => {
  it("keeps project cards visible after window load and renders projectTag chips", async () => {
    const user = userEvent.setup();
    render(<MainSection />);
    await user.click(screen.getByRole("button", { name: /view projects/i }));

    fireEvent(window, new Event("load"));
    expect(screen.getByText(/Shopandgo|Shop & Go/i)).toBeInTheDocument();
    expect(screen.getAllByText("Stripe").length).toBeGreaterThan(0);
  });

  it("shows an empty state with Clear filters when disjoint stack tags yield 0 matches", async () => {
    const user = userEvent.setup();
    render(<MainSection />);
    await user.click(screen.getByRole("button", { name: /^projects$/i }));

    await user.click(screen.getByLabelText("MongoDB"));
    await user.click(screen.getByLabelText("PostgresSQL"));

    expect(screen.getByText(/no projects match/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /clear filters/i }));
    expect(screen.getAllByRole("link", { name: /live/i })).toHaveLength(10);
  });

  it("resets the sidebar checkboxes and grid from the sidebar Clear button", async () => {
    const user = userEvent.setup();
    render(<MainSection />);
    await user.click(screen.getByRole("button", { name: /^projects$/i }));

    await user.click(screen.getByLabelText("MongoDB"));
    expect(screen.getByLabelText("MongoDB")).toBeChecked();
    expect(screen.getAllByRole("link", { name: /live/i }).length).toBeLessThan(10);

    await user.click(screen.getByRole("button", { name: /^clear/i }));
    expect(screen.getByLabelText("MongoDB")).not.toBeChecked();
    expect(screen.getAllByRole("link", { name: /live/i })).toHaveLength(10);
    expect(screen.queryByRole("button", { name: /^clear/i })).not.toBeInTheDocument();
  });

  it("never sorts the shared techList in place while rendering the filter", async () => {
    const sortSpy = vi.spyOn(techList, "sort");
    const user = userEvent.setup();
    render(<MainSection />);
    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    await user.click(screen.getByLabelText("MongoDB"));

    expect(sortSpy).not.toHaveBeenCalled();
    sortSpy.mockRestore();
  });

  it("exposes card and empty-state accessible names from PROJECTS_COPY", async () => {
    const user = userEvent.setup();
    render(<MainSection />);
    await user.click(screen.getByRole("button", { name: /^projects$/i }));

    expect(screen.getByAltText("Shopandgo screenshot")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Shopandgo tech stack" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Live Demo: Shopandgo" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Source code: Shopandgo" })).toBeInTheDocument();
    expect(PROJECTS_COPY.sourceAriaLabel("X")).toBe("Source code: X");

    await user.click(screen.getByLabelText("MongoDB"));
    await user.click(screen.getByLabelText("PostgresSQL"));
    expect(screen.getByRole("list", { name: "Selected tags" })).toBeInTheDocument();
  });
});
