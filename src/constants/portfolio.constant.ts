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

export type TabFileKey =
  | "welcome"
  | "about-me"
  | "work-experience"
  | "projects"
  | "contact";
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
  "work-experience": {
    key: "work-experience",
    filename: "work-experience.tsx",
    language: "TSX",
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
  marketplaceLabel: "VS Code Marketplace",
  featuresTitle: "Key features",
  featuresAriaLabel: (title: string) => `${title} key features`,
  sourceLabel: "Source",
  filterClearLabel: "Clear",
  filterCountLabel: (count: number) =>
    count === 1 ? "1 project" : `${count} projects`,
  emptyTitle: "No projects match all selected tags",
  emptyHint: "Projects must include every selected tag. Try removing one.",
  clearFiltersLabel: "Clear filters",
  selectedTagsAriaLabel: "Selected tags",
  liveAriaLabel: (title: string) => `Live Demo: ${title}`,
  marketplaceAriaLabel: (title: string) => `VS Code Marketplace: ${title}`,
  sourceAriaLabel: (title: string) => `Source code: ${title}`,
  screenshotAlt: (title: string) => `${title} screenshot`,
  tagsAriaLabel: (title: string) => `${title} tech stack`,
  listLabel: "Projects",
  listTitle: "projects/",
  breadcrumbRoot: "projects",
  enlargeLabel: (title: string) => `View ${title} screenshot full size`,
  closeImageLabel: "Close full size image",
  thumbnailAriaLabel: (title: string, view: number, caption?: string) =>
    `${title}, view ${view}${caption ? `: ${caption}` : ""}`,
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
  react19: "React 19",
  react18: "React 18",
  nextjs: "Next.js",
  nextjs15: "Next.js 15",
  nextjsSsrIsr: "Next.js (SSR/ISR)",
  typescript: "TypeScript",
  javascript: "JavaScript",
  html: "HTML",
  css: "CSS",
  scss: "SCSS",
  tailwind: "Tailwind CSS",
  antDesign: "Ant Design",
  redux: "Redux",
  reduxToolkit: "Redux Toolkit",
  zustand: "Zustand",
  reactHookForm: "React Hook Form",
  zod: "Zod",
  capacitor: "Capacitor",
  jest: "Jest",
  cypress: "Cypress",
  playwright: "Playwright",
  express: "Express.js",
  nestjs: "NestJS",
  passport: "Passport",
  casl: "CASL",
  nextI18next: "next-i18next",
  typeorm: "TypeORM",
  postgres: "PostgreSQL",
  postgres17: "PostgreSQL 17",
  supabase: "Supabase",
  mongodb: "MongoDB",
  mysql: "MySQL",
  socketio: "Socket.IO",
  stripe: "Stripe",
  rust: "Rust",
  php: "PHP",
  xsolla: "Xsolla",
  unity6: "Unity 6",
  csharp: "C#",
  lua: "Lua",
  java: "Java",
  netty: "Netty",
  redis: "Redis",
  protobuf: "Protobuf",
  go: "Go",
  vue: "Vue",
  docker: "Docker",
} as const;

export const WELCOME_COPY = {
  name: "Nguyen Duy Nhan",
  roleSubtitle: "Junior Full-Stack Web Developer · nearly 2 yrs exp",
  lead: "Building web apps with TypeScript, React, Next.js, NestJS & PostgreSQL, with a focus on clean interfaces and fast pages.",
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
  role: "Junior Full-Stack Web Developer",
  experience: "nearly 2 years",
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
    heading: "What I Do Day to Day",
    period: "Nearly 2 Years of Experience",
    summary:
      "I work on both the frontend and the backend: React, Next.js, TypeScript, NestJS, and SQL or NoSQL databases. Most days I'm speeding up a slow page, fixing a form that's awkward on a phone, or chasing an API or database bug. I dig into those on my own first, then ask teammates if I'm still stuck.",
    highlights: [
      "React, Next.js & TypeScript",
      "NestJS & REST APIs",
      "PostgreSQL, MongoDB & MySQL",
      "UI Performance & Testing",
    ],
  },
  {
    id: "career-transition",
    heading: "Career Transition & MindX Certificate",
    period: "2023 - 2024 · Full-Stack Web Development",
    summary:
      "A friend once asked me to help generate some data, and that's how I started programming. I liked solving it with code so much that I changed careers. I earned the Full-Stack Web Development certificate at MindX Technology & Startup School, and now I ship production apps.",
    highlights: [
      "MindX Full-Stack Certificate",
      "Self-Driven Learning",
      "Independent Debugging",
    ],
  },
  {
    id: "hutech-education",
    heading: "Ho Chi Minh City University of Technology (HUTECH)",
    period: "2017 - 2021 · 1.5 Years as a Pattern Designer",
    summary:
      "Before software, I studied Garment Technology at HUTECH (GPA 3.02) and spent a year and a half as a pattern designer. I still check small details twice, and a complicated layout doesn't scare me.",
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
    "I'm a full-stack web developer in Ho Chi Minh City. For nearly 2 years I've built web apps with TypeScript, React, Next.js, NestJS and PostgreSQL. I care about pages that load fast and screens that are easy to use. I use AI tools too, but I check what they write, because shipping quickly isn't much use if the code breaks.",
  coreStackHeading: "Core Stack",
  coreStack: [
    TECH_NAMES.react,
    TECH_NAMES.typescript,
    TECH_NAMES.nextjs,
    TECH_NAMES.javascript,
    TECH_NAMES.tailwind,
    TECH_NAMES.scss,
    TECH_NAMES.redux,
    TECH_NAMES.nestjs,
    TECH_NAMES.postgres,
    TECH_NAMES.mongodb,
    TECH_NAMES.mysql,
    TECH_NAMES.supabase,
  ],
  cvButtonLabel: "Download CV.pdf",
  workExperienceButtonLabel: "Work Experience",
} as const;

export type WorkExperienceProject = {
  readonly anchorId: string;
  readonly title: string;
  readonly subtitle: string;
  readonly teamSize: number;
  readonly isInternMilestone?: boolean;
  readonly stack: readonly string[];
  readonly bullets: readonly string[];
};

export type WorkExperienceChapter = {
  readonly id: string;
  readonly role: string;
  readonly period: string;
  readonly isCurrent: boolean;
  readonly projects: readonly WorkExperienceProject[];
};

export type WorkExperienceJumpItem = {
  readonly label: string;
  readonly targetId: string;
};

export const WORK_EXPERIENCE_META = {
  title: "Work Experience",
  intro:
    "Additional projects and features I worked on at UniqTech that didn't fit on my one-page CV.",
  company: "UniqTech",
  location: "Ho Chi Minh City, Vietnam",
  period: "Mar 2025 - Present",
  jumpNavLabel: "Jump to project",
  timelineAriaLabel: "Work history timeline",
  railAriaLabel: "Career summary and project navigation",
  teamSizeLabel: (size: number) => `Team size: ${size}`,
  techStackAriaLabel: (projectTitle: string) => `${projectTitle} tech stack`,
  cvButtonLabel: "Download CV.pdf",
} as const;

export const WORK_EXPERIENCE_JUMP_ITEMS: readonly WorkExperienceJumpItem[] = [
  { label: "On Pitch Performance", targetId: "work-exp-opp" },
  { label: "Spacetime", targetId: "work-exp-spacetime" },
  { label: "Yuzunihon", targetId: "work-exp-yuzunihon" },
  { label: "3rb.io", targetId: "work-exp-3rb-dev" },
] as const;

export const WORK_EXPERIENCE_CHAPTERS: readonly WorkExperienceChapter[] = [
  {
    id: "software-developer",
    role: "Software Developer",
    period: "Jun 2025 - Present",
    isCurrent: true,
    projects: [
      {
        anchorId: "work-exp-opp",
        title: "On Pitch Performance (OPP)",
        subtitle: "Platform for managing football clubs",
        teamSize: 4,
        stack: [
          TECH_NAMES.nextjs15,
          TECH_NAMES.react19,
          TECH_NAMES.typescript,
          TECH_NAMES.postgres17,
          TECH_NAMES.supabase,
          TECH_NAMES.rust,
          TECH_NAMES.zustand,
          TECH_NAMES.reactHookForm,
          TECH_NAMES.zod,
          TECH_NAMES.capacitor,
          TECH_NAMES.jest,
          TECH_NAMES.cypress,
        ],
        bullets: [
          "Moved 40+ login, tactic board, and nutrition APIs from Supabase to a Rust backend on PostgreSQL 17. Kept the same response format, so the web app needed no changes.",
          "Built season and training planners with draft saving, conflict checks, and unsaved-change warnings so coaches don't overwrite each other's edits.",
          "Built the club calendar with day, week, month, and year views, invites, and RSVPs. Kept all dates in each club's own time zone.",
          "Built club network invites and drag-and-drop boards for moving players between clubs. Grouped physical test saves instead of sending 100+ requests one by one.",
          "Packaged the web app for Android with Capacitor, built a command-line tool to import users from Excel, and wrote a script to generate route and database docs from code.",
        ],
      },
      {
        anchorId: "work-exp-spacetime",
        title: "Spacetime",
        subtitle: "Mobile turn-based RPG (client & server)",
        teamSize: 4,
        stack: [
          TECH_NAMES.unity6,
          TECH_NAMES.csharp,
          TECH_NAMES.lua,
          TECH_NAMES.java,
          TECH_NAMES.netty,
          TECH_NAMES.mongodb,
          TECH_NAMES.redis,
          TECH_NAMES.protobuf,
          TECH_NAMES.go,
          TECH_NAMES.vue,
          TECH_NAMES.docker,
        ],
        bullets: [
          "Reduced mobile game download files by 90% (704 MB to 70 MB) by removing duplicate effect images. Added a Python check in CI to catch new duplicates.",
          "Fixed battle bugs where the mobile app and Java server showed different winners. Synced skill timings and shared Lua battle rules across both sides.",
          "Built a cross-server reward system in Java, MongoDB, and Redis so players on different servers receive event prizes once without duplicates.",
          "Built an admin web tool in Go and Vue so staff can schedule and update in-game events live without restarting the game servers.",
          "Created custom summon animations in Unity 6 and wrote Python scripts that add new character skins and check them before code is shared.",
        ],
      },
      {
        anchorId: "work-exp-yuzunihon",
        title: "Yuzunihon",
        subtitle: "JLPT Japanese learning site",
        teamSize: 2,
        stack: [
          TECH_NAMES.nestjs,
          TECH_NAMES.mongodb,
          TECH_NAMES.nextjsSsrIsr,
          TECH_NAMES.react18,
          TECH_NAMES.reduxToolkit,
          TECH_NAMES.passport,
          TECH_NAMES.casl,
          TECH_NAMES.nextI18next,
          TECH_NAMES.jest,
          TECH_NAMES.playwright,
        ],
        bullets: [
          "Added quick Kanji and Vocabulary practice quizzes on lesson pages, an option for Vietnamese learners to hide English hints first, and search or filter controls saved in the URL.",
          "Redesigned News and Blog pages to share the same layout, table of contents, and related posts. Updated the Japanese text tool to detect grammar points inside English articles.",
          "Limited how fast people can like posts and comments. A password change now signs out other devices.",
          "Made the site easier to use with a keyboard or screen reader, and translated legal and account pages into Vietnamese.",
          "Suggested a local or international payment option (payOS or Paddle) based on where the visitor is.",
        ],
      },
      {
        anchorId: "work-exp-3rb-dev",
        title: "3rb.io",
        subtitle: "Browser multiplayer game",
        teamSize: 2,
        stack: [
          TECH_NAMES.nestjs,
          TECH_NAMES.typeorm,
          TECH_NAMES.mysql,
          TECH_NAMES.socketio,
          TECH_NAMES.nextjs15,
          TECH_NAMES.react19,
          TECH_NAMES.zustand,
          TECH_NAMES.reactHookForm,
          TECH_NAMES.zod,
          TECH_NAMES.tailwind,
        ],
        bullets: [
          "Handled each player's quick logins, disconnects, and game mode switches one at a time to avoid data mix-ups.",
          "Made the admin panel update only what changed instead of reloading the whole list.",
          "Let players mute others just for themselves. When a moderator mutes someone, their earlier messages are removed from chat.",
          "Kept players signed in without interruptions, and signed out the old session when an account logs in somewhere else.",
        ],
      },
    ],
  },
  {
    id: "full-stack-intern",
    role: "Full-Stack Developer Intern",
    period: "Mar 2025 - Jun 2025",
    isCurrent: false,
    projects: [
      {
        anchorId: "work-exp-3rb-intern",
        title: "3rb.io",
        subtitle: "Browser multiplayer game",
        teamSize: 2,
        isInternMilestone: true,
        stack: [
          TECH_NAMES.react,
          TECH_NAMES.javascript,
          TECH_NAMES.php,
          TECH_NAMES.mysql,
          TECH_NAMES.xsolla,
        ],
        bullets: [
          "Tracked each payment order in MySQL from start to finish, including refunds and canceled checkouts.",
          "Synced VIP status across game servers for gold chat names and locked skin previews. Checkout looks for an active plan first to avoid double payments.",
        ],
      },
    ],
  },
] as const;
