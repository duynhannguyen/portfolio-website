import { describe, expect, it } from "vitest";
import {
  ABOUT_ME_SECTIONS,
  CONTACT_FORM_LIMITS,
  CONTACT_INFO,
  CV_PATH,
  DEFAULT_THEME,
  GITHUB_URL,
  IDE_CHROME_COPY,
  MY_LIFE_CODE_DATA,
  THEME_STORAGE_KEY,
  WELCOME_COPY,
  WORKSPACE_FILES,
  fileList,
  projectList,
  techList,
} from "../constants/constants";

describe("portfolio constants & consolidated IA", () => {
  it("exposes theme defaults, CV path, and editor file metadata", () => {
    expect(THEME_STORAGE_KEY).toBe("nhan-portfolio-theme");
    expect(DEFAULT_THEME).toBe("light");
    expect(CV_PATH).toBe("/cv.pdf");
    expect(WORKSPACE_FILES["about-me"].filename).toBe("about-me.md");
    expect(WORKSPACE_FILES.projects.language).toBe("TSX");
    expect(WORKSPACE_FILES.contact.language).toBe("TS");
  });

  it("removes empty Explorer folders and placeholder tabs while keeping all 10 projects", () => {
    expect(fileList.every((folder) => folder.children.length > 0)).toBe(true);
    const titles = fileList.flatMap((f) => f.children.map((c) => c.title));
    expect(titles).toEqual(["about-me.md"]);
    expect(projectList).toHaveLength(10);
    const names = techList.map((t) => t.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  it("centralizes contact info, limits, IDE chrome, welcome, and about-me copy", () => {
    expect(GITHUB_URL).toBe("https://github.com/duynhannguyen");
    expect(CONTACT_INFO.email).toBe("duynhannguyenn@gmail.com");
    expect(CONTACT_INFO.phoneHref).toBe("tel:+84905862741");
    expect(CONTACT_FORM_LIMITS).toEqual({
      messageMaxLength: 350,
      delayedNoticeMs: 20000,
    });
    expect(IDE_CHROME_COPY.workspaceTitle).toBe("nguyen-duy-nhan — cousins-ide");
    expect(IDE_CHROME_COPY.themeLabels).toEqual({
      light: "Morning",
      dark: "Midnight",
    });
    expect(WELCOME_COPY.name).toBe("Nguyen Duy Nhan");
    expect(MY_LIFE_CODE_DATA.coreStack).toContain("React");
    expect(ABOUT_ME_SECTIONS.length).toBeGreaterThanOrEqual(3);
  });
});
