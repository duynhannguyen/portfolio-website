import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import MainSection from "../components/mainSection/MainSection";
import WelcomePage from "../components/welcomePage/WelcomePage";
import AboutMe from "../components/aboutMe/AboutMe";

describe("WelcomePage first viewport & consolidated AboutMe", () => {
  it("renders 1+ yr positioning, theme-aware myLife.ts code card, and opens tabs without duplicating existing tabs", async () => {
    const user = userEvent.setup();
    render(<MainSection />);

    expect(screen.getByText(/frontend developer · 1\+ yr exp/i)).toBeInTheDocument();
    expect(screen.getByText(/myLife\.ts/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /cv\.pdf/i })).toHaveAttribute("href", "/cv.pdf");

    await user.click(screen.getByRole("button", { name: /view projects/i }));
    // Re-clicking Projects in Activity Bar twice must not duplicate projects.tsx tab
    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    expect(screen.getAllByRole("button", { name: /close projects\.tsx/i })).toHaveLength(1);
  });

  it("opens about-me.md from the About Me quick action and keeps a single tab per file", async () => {
    const user = userEvent.setup();
    render(<MainSection />);

    await user.click(screen.getByRole("button", { name: /^about me$/i }));
    expect(screen.getByRole("tab", { name: "about-me.md", selected: true })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /personal info/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    // Opening a second file and returning via the Explorer must not duplicate about-me.md
    await user.click(screen.getByRole("button", { name: /^projects$/i }));
    await user.click(await screen.findByRole("button", { name: /personal info/i }));
    await user.click(await screen.findByText("about-me.md", { selector: ".ant-tree-title" }));
    expect(screen.getAllByRole("tab", { name: "about-me.md" })).toHaveLength(1);
  });

  it("reports the clicked quick action target through onOpenFile", async () => {
    const user = userEvent.setup();
    const onOpenFile = vi.fn();
    render(<WelcomePage onOpenFile={onOpenFile} />);

    await user.click(screen.getByRole("button", { name: /view projects/i }));
    expect(onOpenFile).toHaveBeenLastCalledWith("projects");
    await user.click(screen.getByRole("button", { name: /^about me$/i }));
    expect(onOpenFile).toHaveBeenLastCalledWith("about-me");
  });

  it("renders the code card as text with no raster images", () => {
    render(<WelcomePage onOpenFile={vi.fn()} />);
    expect(screen.getByRole("figure", { name: /developer profile typescript snippet/i })).toBeInTheDocument();
    expect(document.querySelector("img")).toBeNull();
  });

  it("displays consolidated HUTECH education, career transition, and 1+ yr frontend summary in AboutMe", () => {
    render(<AboutMe />);
    expect(screen.getByRole("heading", { name: /HUTECH/i })).toBeInTheDocument();
    expect(screen.getByText("GPA: 3.02")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /career transition/i })).toBeInTheDocument();
    expect(screen.getByText(/1\+ year experience/i)).toBeInTheDocument();
    expect(screen.queryByText(/myLife_dark\.png/i)).not.toBeInTheDocument();
    expect(document.querySelector("img")).toBeNull();
    expect(screen.getByRole("link", { name: /download cv\.pdf/i })).toHaveAttribute("href", "/cv.pdf");
  });
});
