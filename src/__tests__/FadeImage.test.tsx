import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { projectList } from "../constants/constants";
import FadeImage from "../components/project/FadeImage";
import ProjectsSplit from "../components/project/ProjectsSplit";

/** React listens for the prefixed name when jsdom's style object only knows the prefixed property. */
const endAnimation = (element: Element) => {
  fireEvent.animationEnd(element);
  fireEvent(element, new Event("webkitAnimationEnd", { bubbles: true }));
};

const screens = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLImageElement>(".fade-image__img"));

/** jsdom never loads images; report a given `complete` state instead. */
const stubComplete = (complete: boolean) =>
  vi.spyOn(HTMLImageElement.prototype, "complete", "get").mockReturnValue(complete);

afterEach(() => {
  vi.restoreAllMocks();
});

describe("FadeImage", () => {
  it("waits transparent for the file, then fades in on load", () => {
    stubComplete(false);
    // The load arrives long after mounting: there was a placeholder to fade from.
    const now = vi.spyOn(performance, "now");
    now.mockReturnValue(0);
    const { container } = render(<FadeImage src="/a.webp" alt="A" />);
    const [img] = screens(container);
    expect(img).toHaveAttribute("data-phase", "pending");

    now.mockReturnValue(500);
    fireEvent.load(img);
    expect(img).toHaveAttribute("data-phase", "fade");
  });

  it("shows an image that is already complete at mount at once, with no fade", () => {
    stubComplete(true);
    const { container } = render(<FadeImage src="/a.webp" alt="A" />);
    expect(screens(container)[0]).toHaveAttribute("data-phase", "instant");
  });

  it("treats a first image that loads within a few frames as a cache hit", () => {
    stubComplete(false);
    const { container } = render(<FadeImage src="/a.webp" alt="A" />);
    fireEvent.load(screens(container)[0]);
    expect(screens(container)[0]).toHaveAttribute("data-phase", "instant");
  });

  it("never leaves a broken image transparent", () => {
    stubComplete(false);
    const { container } = render(<FadeImage src="/missing.webp" alt="Missing" />);
    fireEvent.error(screens(container)[0]);
    expect(screens(container)[0]).toHaveAttribute("data-phase", "instant");
  });

  it("passes loading through and always decodes asynchronously", () => {
    const { container } = render(<FadeImage src="/a.webp" alt="" loading="lazy" />);
    const [img] = screens(container);
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).toHaveAttribute("decoding", "async");
  });

  it("crossfades: the previous image stays underneath until the new one has faded in", () => {
    stubComplete(true);
    const { container, rerender } = render(<FadeImage src="/a.webp" alt="First" />);

    rerender(<FadeImage src="/b.webp" alt="Second" />);

    const [under, top] = screens(container);
    expect(under).toHaveAttribute("src", "/a.webp");
    expect(under).toHaveAttribute("alt", "");
    expect(top).toHaveAttribute("src", "/b.webp");
    expect(top).toHaveAttribute("alt", "Second");
    // A cached image still fades over the one beneath it.
    expect(top).toHaveAttribute("data-phase", "fade");
    expect(screen.getAllByRole("img")).toHaveLength(1);

    endAnimation(top);
    expect(screens(container)).toHaveLength(1);
    expect(screens(container)[0]).toHaveAttribute("src", "/b.webp");
  });

  it("keeps a half-faded image underneath when the source changes again mid-fade", () => {
    stubComplete(true);
    const { container, rerender } = render(<FadeImage src="/a.webp" alt="" />);
    rerender(<FadeImage src="/b.webp" alt="" />);
    rerender(<FadeImage src="/c.webp" alt="" />);

    expect(screens(container).map((img) => img.getAttribute("src"))).toEqual([
      "/a.webp",
      "/b.webp",
      "/c.webp",
    ]);

    endAnimation(screens(container)[2]);
    expect(screens(container).map((img) => img.getAttribute("src"))).toEqual(["/c.webp"]);
  });
});

describe("ProjectsSplit preview swap", () => {
  const screenImages = (container: HTMLElement) =>
    Array.from(container.querySelectorAll<HTMLImageElement>(".projects-split__screen img"));
  const swaps = (container: HTMLElement) =>
    Array.from(container.querySelectorAll<HTMLElement>(".projects-split__swap"));

  const Harness = () => {
    const [name, setName] = useState<string | null>(projectList[0].projectName);
    return <ProjectsSplit projects={projectList} selectedName={name} onSelect={setName} />;
  };

  it("fades the text in only after a different project is selected, and crossfades the screenshot", async () => {
    stubComplete(true);
    const user = userEvent.setup();
    const { container } = render(<Harness />);

    expect(swaps(container).length).toBeGreaterThan(0);
    swaps(container).forEach((node) => expect(node).toHaveAttribute("data-swapped", "false"));
    expect(screenImages(container)).toHaveLength(1);

    const weather = projectList.find((project) => project.slug === "weather-app")!;
    await user.click(screen.getByRole("button", { name: "weather-app.tsx" }));

    swaps(container).forEach((node) => expect(node).toHaveAttribute("data-swapped", "true"));
    const [under, top] = screenImages(container);
    expect(under).toHaveAttribute("src", projectList[0].projectImg.front);
    expect(top).toHaveAttribute("src", weather.projectImg.front);
    expect(screen.getByRole("heading", { level: 2, name: weather.projectName })).toBeInTheDocument();
  });

  it("crossfades between the front and back screenshot, with a single labelled image", async () => {
    stubComplete(true);
    const user = userEvent.setup();
    const { container } = render(<Harness />);

    await user.click(screen.getAllByRole("button", { pressed: false })[0]);

    const [under, top] = screenImages(container);
    expect(under).toHaveAttribute("src", projectList[0].projectImg.front);
    expect(top).toHaveAttribute("src", projectList[0].projectImg.back);
    expect(
      screen.getAllByRole("img", { name: new RegExp(projectList[0].projectName) })
    ).toHaveLength(1);
  });
});
