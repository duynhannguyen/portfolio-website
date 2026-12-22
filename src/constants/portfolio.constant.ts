export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "nhan-portfolio-theme" as const;
export const DEFAULT_THEME: ThemeMode = "light";

export type CompanionId = "hermit-crab" | "cat" | "dog" | "octopus" | "penguin";

export const COMPANION_STORAGE_KEY = "nhan-portfolio-companion" as const;
export const DEFAULT_COMPANION: CompanionId = "hermit-crab";

/** The companions in the order of the picker; each needs a drawing in companion/figures/. */
export const COMPANION_LIST: readonly {
  readonly id: CompanionId;
  readonly name: string;
  readonly trait: string;
}[] = [
  { id: "hermit-crab", name: "Hermit crab", trait: "Changes shells as it grows" },
  { id: "cat", name: "Cat", trait: "Loves a warm keyboard" },
  { id: "dog", name: "Dog", trait: "Always happy to fetch" },
  { id: "octopus", name: "Octopus", trait: "Eight arms, full stack" },
  { id: "penguin", name: "Penguin", trait: "At home on Linux servers" },
];

export const COMPANION_COPY = {
  legend: "Choose a companion",
  hint: "Your companion joins you on every page.",
} as const;

export const CV_PATH =
  "https://drive.google.com/file/d/18zP8Dwx9pDwtztewk6X0PlkY2IKCmImq/view?usp=sharing" as const;
export const GITHUB_URL = "https://github.com/duynhannguyen" as const;

export const CONTACT_INFO = {
  email: "duynhannguyenn@gmail.com",
  phoneDisplay: "(+84) 905 862 741",
  phoneHref: "tel:+84905862741",
} as const;

export const CONTACT_FORM_LIMITS = {
  messageMaxLength: 350,
  delayedNoticeMs: 20000,
} as const;

/** Viewport width (px) at and below which the sidebar is an overlay drawer. */
export const NARROW_VIEWPORT_MAX_WIDTH = 768;

/** Content-pane width (px), not window width, at and below which views use their narrow layout. */
export const CONTAINER_NARROW_MAX_WIDTH = 720;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const CONTACT_FORM_ERROR_IDS = {
  name: "contact-name-error",
  email: "contact-email-error",
  message: "contact-message-error",
} as const;

export type ContactFormStatus = "Idle" | "Delayed" | "Success" | "Error";

export const CONTACT_FORM_COPY = {
  formAriaLabel: "Contact form",
  previewAriaLabel: "Live message preview",
  sidebarAriaLabel: "Direct contact",
  quickActionsAriaLabel: "Quick contact",
  previewFileName: "message.ts",
  fields: {
    name: "_name",
    email: "_email",
    message: "_message",
  },
  validation: {
    required: "This field is required.",
    invalidEmail: "Enter a valid email address.",
  },
  submitLabel: "Send message",
  submittingLabel: "Sending",
  delayedNotice:
    "This is taking longer than usual. The server may be waking up, so please keep this page open.",
  errorNotice:
    "Unable to send your message right now. Your text is still here, so please try again in a moment.",
  success: {
    title: "Message sent",
    body: "Thank you for reaching out. I will reply as soon as I can.",
    resetLabel: "Send another message",
  },
} as const;

export const CONTACT_PREVIEW_DATE_FORMAT = {
  locale: "en-US",
  options: { weekday: "short", day: "numeric", month: "short" },
} as const satisfies { locale: string; options: Intl.DateTimeFormatOptions };

export type TabFileKey = "welcome" | "about-me" | "projects" | "contact";
export type TabLanguage = "TSX" | "MD" | "TS";

export type WorkspaceFileMeta = {
  readonly key: TabFileKey;
  readonly filename: string;
  readonly language: TabLanguage;
  readonly sidebarSection: string;
};

export const WORKSPACE_FILES: Record<TabFileKey, WorkspaceFileMeta> = {
  welcome: {
    key: "welcome",
    filename: "welcome.tsx",
    language: "TSX",
    sidebarSection: "Personal info",
  },
  "about-me": {
    key: "about-me",
    filename: "about-me.md",
    language: "MD",
    sidebarSection: "Personal info",
  },
  projects: {
    key: "projects",
    filename: "projects.tsx",
    language: "TSX",
    sidebarSection: "Projects",
  },
  contact: {
    key: "contact",
    filename: "contact.ts",
    language: "TS",
    sidebarSection: "Contact",
  },
};

export type ProjectCounts = { shown: number; total: number };

/** Titlebar text, split so narrow screens can keep only the name. */
const WORKSPACE_NAME = "nguyen-duy-nhan";
const WORKSPACE_PROJECT = "cousins-ide";

export const IDE_CHROME_COPY = {
  workspaceName: WORKSPACE_NAME,
  workspaceProject: WORKSPACE_PROJECT,
  workspaceTitle: `${WORKSPACE_NAME} — ${WORKSPACE_PROJECT}`,
  statusAvailability: "Open to Full-Stack Roles",
  gitBranch: "main",
  encoding: "UTF-8",
  cvLabel: "CV.pdf",
  githubLabel: "GitHub",
  themeToggleLabel: "Switch color theme",
  activityBarLabel: "Activity bar",
  closeSidebarLabel: "Close sidebar",
  openFilesLabel: "Open files",
  explorerTreeLabel: "Explorer files",
  closeTabLabel: (title: string) => `Close ${title}`,
  projectCountLabel: (shown: number, total: number) =>
    `${shown} / ${total} projects`,
  themeLabels: {
    light: "Morning",
    dark: "Midnight",
  },
  sidebarHeaders: {
    explorer: "EXPLORER",
    projects: "FILTER BY STACK",
    contact: "DIRECT CONTACT",
    companion: "COMPANION",
  },
} as const;

export const PROJECTS_COPY = {
  liveDemoLabel: "Live Demo",
  sourceLabel: "Source",
  filterClearLabel: "Clear",
  filterCountLabel: (count: number) =>
    count === 1 ? "1 project" : `${count} projects`,
  emptyTitle: "No projects match all selected tags",
  emptyHint: "Projects must include every selected tag. Try removing one.",
  clearFiltersLabel: "Clear filters",
  selectedTagsAriaLabel: "Selected tags",
  liveAriaLabel: (title: string) => `Live Demo: ${title}`,
  sourceAriaLabel: (title: string) => `Source code: ${title}`,
  screenshotAlt: (title: string) => `${title} screenshot`,
  tagsAriaLabel: (title: string) => `${title} tech stack`,
  listLabel: "Projects",
  listTitle: "projects/",
  breadcrumbRoot: "projects",
  enlargeLabel: (title: string) => `View ${title} screenshot full size`,
  closeImageLabel: "Close full size image",
  thumbnailAriaLabel: (title: string, view: number) => `${title}, view ${view}`,
  peekRegionLabel: (title: string) => title,
  moreTagsLabel: (count: number) => `+${count}`,
  snippet: {
    declaration: "export const",
    stackKey: "stack",
    liveKey: "live",
  },
} as const;

/** Tags shown on a collapsed project row before the "+n" count. */
export const PROJECTS_PEEK_TAG_LIMIT = 3;

/**
 * Display names of every technology in the portfolio, in the vendor's official
 * casing. The Projects filter, the project tags, the Welcome card and About Me all
 * read these, because the filter matches a project by comparing the exact strings.
 */
export const TECH_NAMES = {
  react: "React",
  nextjs: "Next.js",
  typescript: "TypeScript",
  javascript: "JavaScript",
  html: "HTML",
  css: "CSS",
  scss: "SCSS",
  tailwind: "Tailwind CSS",
  antDesign: "Ant Design",
  redux: "Redux",
  reduxToolkit: "Redux Toolkit",
  express: "Express.js",
  nestjs: "NestJS",
  postgres: "PostgreSQL",
  mongodb: "MongoDB",
  socketio: "Socket.IO",
  stripe: "Stripe",
} as const;

export const WELCOME_COPY = {
  name: "Nguyen Duy Nhan",
  roleSubtitle: "Frontend → Full-Stack Developer · 1+ yr exp",
  lead: "Building clean, responsive React & TypeScript interfaces, and growing into full-stack with NestJS & PostgreSQL.",
  actions: {
    projects: "View Projects",
    about: "About Me",
    cv: "CV.pdf",
  },
  playTideLabel: "Play the wave",
  stopTideLabel: "Stop the wave",
  codeCardFilename: "myLife.ts",
  codeCardAriaLabel: "Developer profile TypeScript snippet",
} as const;

export const MY_LIFE_CODE_DATA = {
  name: "Nguyen Duy Nhan",
  role: "Frontend → Full-Stack Developer",
  experience: "1+ year",
  location: "Ho Chi Minh City",
  coreStack: [
    TECH_NAMES.react,
    TECH_NAMES.typescript,
    TECH_NAMES.nextjs,
    TECH_NAMES.tailwind,
    TECH_NAMES.nestjs,
    TECH_NAMES.postgres,
  ],
  status: "Open to Full-Stack Roles",
} as const;

export type AboutMeSection = {
  readonly id: string;
  readonly heading: string;
  readonly period: string;
  readonly summary: string;
  readonly highlights: readonly string[];
};

export const ABOUT_ME_SECTIONS: readonly AboutMeSection[] = [
  {
    id: "full-stack-focus",
    heading: "Frontend → Full-Stack Development",
    period: "1+ Year Experience",
    summary:
      "Focused on building clean, responsive web interfaces with React, TypeScript, Next.js, Tailwind CSS, Ant Design, and REST APIs, and now growing into full-stack work with NestJS and PostgreSQL. I take a proactive approach to writing reusable code, researching unfamiliar problems independently before asking for help, and collaborating with teammates to ship dependable products.",
    highlights: [
      "React & TypeScript",
      "Next.js & Tailwind CSS",
      "Reusable UI & REST APIs",
      "Growing into NestJS & PostgreSQL",
    ],
  },
  {
    id: "career-transition",
    heading: "Career Transition into Software Engineering",
    period: "Self-Driven Pivot",
    summary:
      "First encountered programming when a friend asked for help generating data. Discovering how much I enjoyed solving problems with code led me to research software engineering deeply, complete a formal programming course, and continue advancing from frontend toward full-stack development.",
    highlights: [
      "Programming Course Graduate",
      "Continuous Self-Learning",
      "Independent Debugging",
    ],
  },
  {
    id: "hutech-education",
    heading: "Ho Chi Minh City University of Technology (HUTECH)",
    period: "2017 – 2021 · 1.5 Years Pattern Design",
    summary:
      "Graduated in Garment Technology at Ho Chi Minh City University of Technology (HUTECH, 2017–2021) with a GPA of 3.02, then worked for 1.5 years as a Pattern Designer. That background trained structural precision, measurement discipline, and patience for detail that carry directly into frontend component architecture.",
    highlights: [
      "Major: Garment Technology",
      "GPA: 3.02",
      "1.5 Years Pattern Designer",
    ],
  },
] as const;

export const ABOUT_ME_META = {
  title: "About Me",
  intro:
    "Frontend Developer in Ho Chi Minh City moving into full-stack, bringing engineering precision and calm visual craft from React & TypeScript interfaces to NestJS & PostgreSQL backends.",
  coreStackHeading: "Core Stack",
  coreStack: [
    TECH_NAMES.react,
    TECH_NAMES.typescript,
    TECH_NAMES.nextjs,
    TECH_NAMES.javascript,
    TECH_NAMES.tailwind,
    TECH_NAMES.scss,
    TECH_NAMES.antDesign,
    TECH_NAMES.redux,
    TECH_NAMES.nestjs,
    TECH_NAMES.express,
    TECH_NAMES.postgres,
    TECH_NAMES.mongodb,
  ],
  cvButtonLabel: "Download CV.pdf",
} as const;
