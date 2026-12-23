import { render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import AboutMe from "../components/aboutMe/AboutMe";
import ContactForm from "../components/contactForm/ContactForm";
import Project from "../components/project/Project";
import WorkExperience from "../components/workExperience/WorkExperience";
import { projectList } from "../constants/constants";
import { installContainerWidth } from "../test/containerWidth";

const views = [
  ["Projects", () => <Project myProjects={projectList} />, ".project-view"],
  ["About Me", () => <AboutMe />, ".about-me"],
  ["Work Experience", () => <WorkExperience />, ".work-experience"],
  ["Contact", () => <ContactForm />, ".contact-form"],
] as const;

let width: ReturnType<typeof installContainerWidth> | undefined;

afterEach(() => {
  width?.restore();
  width = undefined;
});

describe.each(views)("%s with an unmeasured container", (_name, renderView, rootSelector) => {
  const expectWide = () => {
    expect(() => render(renderView())).not.toThrow();
    expect(document.querySelector(rootSelector)).toHaveAttribute("data-layout", "wide");
  };

  it("renders the wide layout when no width is available", expectWide);

  it("renders the wide layout when the measured width is 0", () => {
    width = installContainerWidth(0);
    expectWide();
  });

  it("renders the wide layout when ResizeObserver does not exist", () => {
    const original = globalThis.ResizeObserver;
    try {
      // @ts-expect-error simulate an environment without ResizeObserver
      delete globalThis.ResizeObserver;
      expectWide();
    } finally {
      globalThis.ResizeObserver = original;
    }
  });
});
