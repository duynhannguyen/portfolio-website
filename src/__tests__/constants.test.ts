import { describe, expect, it } from "vitest";
import indexHtml from "../../index.html?raw";
import { toFileName, toIdentifier } from "../components/project/projectDisplay";
import {
  ABOUT_ME_META,
  ABOUT_ME_SECTIONS,
  CONTACT_FORM_LIMITS,
  CONTACT_INFO,
  CV_PATH,
  DEFAULT_THEME,
  GITHUB_URL,
  IDE_CHROME_COPY,
  MY_LIFE_CODE_DATA,
  TECH_NAMES,
  THEME_STORAGE_KEY,
  WELCOME_COPY,
  WORKSPACE_FILES,
  WORK_EXPERIENCE_CHAPTERS,
  WORK_EXPERIENCE_JUMP_ITEMS,
  WORK_EXPERIENCE_META,
  fileList,
  projectList,
  techList,
} from "../constants/constants";

describe("portfolio constants & consolidated IA", () => {
  it("exposes theme defaults, CV path, and editor file metadata", () => {
    expect(THEME_STORAGE_KEY).toBe("nhan-portfolio-theme");
    expect(DEFAULT_THEME).toBe("light");
    expect(CV_PATH).toBe(
      "https://drive.google.com/file/d/18zP8Dwx9pDwtztewk6X0PlkY2IKCmImq/view?usp=sharing"
    );
    expect(WORKSPACE_FILES["about-me"].filename).toBe("about-me.md");
    expect(WORKSPACE_FILES.projects.language).toBe("TSX");
    expect(WORKSPACE_FILES.contact.language).toBe("TS");
  });

  it("removes empty Explorer folders and placeholder tabs while keeping all 12 projects", () => {
    expect(fileList.every((folder) => folder.children.length > 0)).toBe(true);
    const titles = fileList.flatMap((f) => f.children.map((c) => c.title));
    expect(titles).toEqual(["about-me.md", "work-experience.tsx"]);
    expect(projectList).toHaveLength(12);
    const names = techList.map((t) => t.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  it("gives every project one display title, with a stable slug behind its file name and identifier", () => {
    expect(projectList.map((p) => p.projectName)).toEqual([
      "Gấp Trang Bookshop",
      "Issue Tracker",
      "Code Flows",
      "Quick Notes",
      "Weather App",
      "Simple Calendar",
      "Password Generator",
      "Photo Community Template",
      "Social Editor Template",
      "Test Bank",
      "Todo List",
      "Beat Maker",
    ]);
    // The slugs are what visitors see as file names and snippet identifiers; they must not drift with titles.
    expect(projectList.map((p) => toFileName(p.slug))).toEqual([
      "gap-trang.tsx",
      "issue-tracker.tsx",
      "code-flows.tsx",
      "quick-notes.tsx",
      "weather-app.tsx",
      "simple-calendar.tsx",
      "password-generator.tsx",
      "photo-community-template.tsx",
      "social-editor-template.tsx",
      "test-bank.tsx",
      "todo-list.tsx",
      "beat-maker.tsx",
    ]);
    expect(projectList.map((p) => toIdentifier(p.slug))).toEqual([
      "gapTrang",
      "issueTracker",
      "codeFlows",
      "quickNotes",
      "weatherApp",
      "simpleCalendar",
      "passwordGenerator",
      "photoCommunityTemplate",
      "socialEditorTemplate",
      "testBank",
      "todoList",
      "beatMaker",
    ]);
    expect(new Set(projectList.map((p) => p.slug)).size).toBe(projectList.length);
  });

  it("spells each technology one way in the filter, the project tags, the Welcome card and About Me", () => {
    const known = new Set<string>(Object.values(TECH_NAMES));
    const projectTags = new Set(projectList.flatMap((p) => p.projectTag));
    for (const tag of projectTags) expect(known).toContain(tag);
    // Every filter option must match at least one project, or its checkbox would always show an empty list.
    for (const tech of techList) expect(projectTags).toContain(tech.name);
    for (const name of [...MY_LIFE_CODE_DATA.coreStack, ...ABOUT_ME_META.coreStack]) {
      expect(known).toContain(name);
    }
    expect(techList.map((t) => t.name)).toEqual([
      "CSS",
      "Express.js",
      "HTML",
      "JavaScript",
      "MongoDB",
      "Next.js",
      "PostgreSQL",
      "React",
      "Redux",
      "SCSS",
      "Tailwind CSS",
      "TypeScript",
    ]);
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
    expect(MY_LIFE_CODE_DATA.coreStack).toEqual(expect.arrayContaining(["NestJS", "PostgreSQL"]));
    expect(ABOUT_ME_SECTIONS.length).toBeGreaterThanOrEqual(3);
  });

  it("defines work-experience.tsx below about-me.md with unique anchors, known stack tags, and non-CV plain copy", () => {
    expect(WORKSPACE_FILES["work-experience"]).toEqual({
      key: "work-experience",
      filename: "work-experience.tsx",
      language: "TSX",
      sidebarSection: "Personal info",
    });
    expect(ABOUT_ME_META.workExperienceButtonLabel).toBe("Work Experience");
    expect(WORK_EXPERIENCE_META.company).toBe("UniqTech");

    const projects = WORK_EXPERIENCE_CHAPTERS.flatMap((chapter) => chapter.projects);
    expect(projects.map((p) => p.anchorId)).toEqual([
      "work-exp-opp",
      "work-exp-spacetime",
      "work-exp-yuzunihon",
      "work-exp-3rb-dev",
      "work-exp-3rb-intern",
    ]);
    expect(new Set(projects.map((p) => p.anchorId)).size).toBe(projects.length);

    const anchorSet = new Set(projects.map((p) => p.anchorId));
    for (const item of WORK_EXPERIENCE_JUMP_ITEMS) {
      expect(anchorSet.has(item.targetId)).toBe(true);
    }

    const knownTech = new Set<string>(Object.values(TECH_NAMES));
    for (const project of projects) {
      expect(project.bullets.length).toBeGreaterThanOrEqual(2);
      for (const tag of project.stack) expect(knownTech).toContain(tag);
      for (const bullet of project.bullets) {
        expect(bullet).not.toMatch(/[—\u201c\u201d]/);
        expect(bullet).not.toMatch(/SECURITY DEFINER|look-alike kanji|54 KB/i);
      }
    }
  });

  it("positions the Welcome card and page head the way About Me does", () => {
    expect(MY_LIFE_CODE_DATA.role).toBe("Junior Full-Stack Web Developer");
    expect(MY_LIFE_CODE_DATA.experience).toBe("nearly 2 years");
    for (const text of [WELCOME_COPY.roleSubtitle, WELCOME_COPY.lead, indexHtml]) {
      expect(text).not.toMatch(/1\+|growing into|Frontend →/i);
    }
    expect(indexHtml).toContain("Junior Full-Stack Web Developer with nearly 2 years of experience");
    expect(indexHtml).toContain("<title>Nguyen Duy Nhan — Junior Full-Stack Web Developer Portfolio</title>");
  });

  it("keeps work-experience bullets short, plain, and free of CV repeats", () => {
    const bullets = WORK_EXPERIENCE_CHAPTERS.flatMap((chapter) => chapter.projects).flatMap(
      (project) => project.bullets
    );
    for (const bullet of bullets) {
      expect(bullet.split(/\s+/).length).toBeLessThanOrEqual(30);
      expect(bullet).not.toMatch(
        /masked IP|special characters|wrong lesson|keyboard shortcut|moderation panel|Arabic|VIP skins|renewed early|chat mutes|token refresh|text encoding|pre-push|mode-change/i
      );
    }
  });
});

