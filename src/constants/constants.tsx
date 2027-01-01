import { Key, ReactNode } from "react";
import { LuCat, LuFileCode2, LuMail, LuUser } from "react-icons/lu";
import {
  SiCss3,
  SiExpress,
  SiHtml5,
  SiJavascript,
  SiMongodb,
  SiNextdotjs,
  SiPostgresql,
  SiReact,
  SiRedux,
  SiSass,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";

import { TECH_NAMES } from "./portfolio.constant";
import type {
  AboutMeSection as PortfolioAboutMeSection,
  CompanionId as PortfolioCompanionId,
  ProjectCounts as PortfolioProjectCounts,
  TabFileKey as PortfolioTabFileKey,
  TabLanguage as PortfolioTabLanguage,
  ThemeMode as PortfolioThemeMode,
  WorkExperienceChapter as PortfolioWorkExperienceChapter,
  WorkExperienceJumpItem as PortfolioWorkExperienceJumpItem,
  WorkExperienceProject as PortfolioWorkExperienceProject,
  WorkspaceFileMeta as PortfolioWorkspaceFileMeta,
  ContactFormStatus as PortfolioContactFormStatus,
} from "./portfolio.constant";

export {
  ABOUT_ME_META,
  ABOUT_ME_SECTIONS,
  COMPANION_LIST,
  COMPANION_COPY,
  COMPANION_STORAGE_KEY,
  CONTACT_FORM_COPY,
  CONTACT_FORM_ERROR_IDS,
  CONTACT_FORM_LIMITS,
  CONTAINER_NARROW_MAX_WIDTH,
  CONTACT_INFO,
  CONTACT_PREVIEW_DATE_FORMAT,
  CV_PATH,
  DEFAULT_COMPANION,
  DEFAULT_THEME,
  EMAIL_PATTERN,
  GITHUB_URL,
  IDE_CHROME_COPY,
  MY_LIFE_CODE_DATA,
  NARROW_VIEWPORT_MAX_WIDTH,
  PROJECTS_COPY,
  PROJECTS_PEEK_TAG_LIMIT,
  TECH_NAMES,
  THEME_STORAGE_KEY,
  WELCOME_COPY,
  WORKSPACE_FILES,
  WORK_EXPERIENCE_CHAPTERS,
  WORK_EXPERIENCE_JUMP_ITEMS,
  WORK_EXPERIENCE_META,
} from "./portfolio.constant";

export type ContactFormStatus = PortfolioContactFormStatus;
export type AboutMeSection = PortfolioAboutMeSection;
export type CompanionId = PortfolioCompanionId;
export type ProjectCounts = PortfolioProjectCounts;
export type TabFileKey = PortfolioTabFileKey;
export type TabLanguage = PortfolioTabLanguage;
export type ThemeMode = PortfolioThemeMode;
export type WorkExperienceChapter = PortfolioWorkExperienceChapter;
export type WorkExperienceJumpItem = PortfolioWorkExperienceJumpItem;
export type WorkExperienceProject = PortfolioWorkExperienceProject;
export type WorkspaceFileMeta = PortfolioWorkspaceFileMeta;

type FileListType = {
  title: string;
  key: Key;
  children: ChildrenType[];
};

export type ChildrenType = {
  title: string;
  key: Key;
  isActive: boolean;
  component?: ReactNode;
};

export type TechItem = {
  readonly name: string;
  readonly icon: ReactNode;
};

export const mainPage = {
  personal: "Personal info",
  project: "Projects",
  contact: "Contact",
  companion: "Companion",
};

export const fileList: FileListType[] = [
  {
    title: "bio",
    key: "bio",
    children: [
      {
        title: "about-me.md",
        key: "about-me",
        isActive: false,
      },
      {
        title: "work-experience.tsx",
        key: "work-experience",
        isActive: false,
      },
    ],
  },
];

export const iconList = [
  {
    icon: <LuUser title={mainPage.personal} />,
    title: mainPage.personal,
  },
  {
    icon: <LuFileCode2 title={mainPage.project} />,
    title: mainPage.project,
  },
  {
    icon: <LuMail title={mainPage.contact} />,
    title: mainPage.contact,
  },
  {
    icon: <LuCat title={mainPage.companion} />,
    title: mainPage.companion,
  },
];

export type ProjectShot = {
  readonly src: string;
  /** What the screenshot shows. Give it to every screenshot of a project or to none. */
  readonly caption?: string;
};

export type ProjectData = {
  /** Display title. */
  readonly projectName: string;
  /** File stem behind `<slug>.tsx` and the snippet identifier; never derived from the title. */
  readonly slug: string;
  /** Screenshots in the order of the thumbnails; the first one is shown at start. */
  readonly projectShots: readonly [ProjectShot, ...ProjectShot[]];
  readonly projectDescr: string;
  /** Short statements of what the app does; only flagship projects have them. */
  readonly keyFeatures?: readonly string[];
  readonly projectLink: {
    readonly gitHub: string;
    readonly live?: string;
    /** Page of a VS Code extension on the Marketplace. */
    readonly marketplace?: string;
  };
  /** Spelled with TECH_NAMES, which the Projects filter matches against exactly. */
  readonly projectTag: readonly string[];
};

export const projectList: ProjectData[] = [
  {
    projectName: "Gấp Trang Bookshop",
    slug: "gap-trang",
    projectShots: [
      {
        src: "../gap-trang-img/storefront.webp",
        caption: "Storefront with category tiles and a banner that the owner can edit",
      },
      {
        src: "../gap-trang-img/search.webp",
        caption: "Search finds “Thói Quen” when the shopper types “thoi quen” without accents",
      },
      {
        src: "../gap-trang-img/cart.webp",
        caption: "Cart drawer that opens on any page",
      },
      {
        src: "../gap-trang-img/checkout.webp",
        caption: "Checkout with a coupon field, a delivery address and a Stripe card form",
      },
      {
        src: "../gap-trang-img/admin-orders.webp",
        caption: "Admin: filter the orders by status, start a delivery or cancel an order",
      },
      {
        src: "../gap-trang-img/admin-stock.webp",
        caption: "Admin: edit the stock of each product variant in the list",
      },
    ],
    projectDescr:
      "Online book and stationery shop for Vietnamese customers, built with Next.js and Stripe.",
    keyFeatures: [
      "The server prices every order from the database and rejects checkout if the total rose above what the shopper saw.",
      "Checkout holds stock for 30 minutes in one transaction, and stock never drops below zero.",
      "The Stripe webhook and the confirmation page can both settle an order, and it is marked paid only once.",
      "Vietnamese search ignores accents and tolerates typos, using Postgres alone.",
      "A role-protected admin area, where a stock edit never overwrites a newer count.",
      "Sign-in with email, Google or GitHub, with optional two-factor codes for password logins.",
      "A walkable 3D town built with React Three Fiber, tuned on integrated graphics from 33–39 to 55–65 frames per second.",
      "The town loads a product picture as the character walks up, and a loaded picture shows about 20 ms after the click.",
    ],
    projectLink: {
      gitHub: "https://github.com/duynhannguyen/Ecommerce-NextJS",
      live: "https://shopandgo-ecommerce.vercel.app/",
    },
    projectTag: [
      TECH_NAMES.nextjs,
      TECH_NAMES.tailwind,
      TECH_NAMES.stripe,
      TECH_NAMES.postgres,
      TECH_NAMES.typescript,
    ],
  },
  {
    projectName: "Issue Tracker",
    slug: "issue-tracker",
    projectShots: [
      {
        src: "../issue-tracker-img/board.webp",
        caption: "Kanban board with drag and drop",
      },
      {
        src: "../issue-tracker-img/list.webp",
        caption: "Issue list with search, filters and bulk actions",
      },
      {
        src: "../issue-tracker-img/activity.webp",
        caption: "Issue activity with replies, reactions and a history of every change",
      },
      {
        src: "../issue-tracker-img/members.webp",
        caption: "Group members with roles, and invitations by email",
      },
      {
        src: "../issue-tracker-img/badges.webp",
        caption: "50 achievement badges with progress",
      },
      {
        src: "../issue-tracker-img/cli.webp",
        caption: "Setup page of the terminal CLI, which is also an MCP server for AI agents",
      },
    ],
    projectDescr: "Manage and track project issues.",
    keyFeatures: [
      "Kanban board with drag and drop that moves the card before the server replies.",
      "Live updates through a separate Socket.IO server that receives only IDs, never issue text.",
      "Groups with owner and member roles, plus rate-limited email invitations.",
      "Row-locked issue edits that keep a history entry for every changed field.",
      "Search and filters kept in the URL, and bulk actions on up to 50 issues.",
      "A terminal CLI and MCP server that sign in with expiring, revocable API tokens.",
    ],
    projectLink: {
      gitHub: "https://github.com/duynhannguyen/issue-tracker",
      live: "https://issue-tracker-rose.vercel.app/",
    },
    projectTag: [
      TECH_NAMES.nextjs,
      TECH_NAMES.tailwind,
      TECH_NAMES.socketio,
      TECH_NAMES.postgres,
      TECH_NAMES.typescript,
    ],
  },
  {
    projectName: "Code Flows",
    slug: "code-flows",
    projectShots: [
      {
        src: "../code-flows-img/code-flows-front.webp",
        caption: "Step 1 of a checkout feature: the diagram, the tinted function and the marked calls",
      },
      {
        src: "../code-flows-img/code-flows-back.webp",
        caption: "Part 2 of the same feature: the job that sends the receipt",
      },
    ],
    projectDescr:
      "VS Code extension that walks you through a feature, function by function.",
    keyFeatures: [
      "Draws a feature as a diagram in the sidebar, from a JSON file that an AI agent writes.",
      "Tints every function of the feature in the editor and marks the call that leads to the next step.",
      "Splits a long feature into parts, with a button at the end of each part that opens the next one.",
      "Saves a hash of each function on first open, and warns when the code changes later.",
      "Keeps its files outside the repository, so it never adds anything to a project.",
      "Unit tests with Vitest, plus integration tests that run in a real VS Code window.",
    ],
    projectLink: {
      gitHub: "https://github.com/duynhannguyen/code-flows",
      marketplace:
        "https://marketplace.visualstudio.com/items?itemName=duynhannguyen.code-flows",
    },
    projectTag: [TECH_NAMES.typescript, TECH_NAMES.css],
  },
  {
    projectName: "Quick Notes",
    slug: "quick-notes",
    projectShots: [
      {
        src: "../quick-notes-img/quick-notes-front.webp",
        caption: "Notes pane above the prompt, with priority, tags and due dates",
      },
      {
        src: "../quick-notes-img/quick-notes-back.webp",
        caption: "Notes pane beside the chat, with the actions of one note open",
      },
    ],
    projectDescr:
      "Claude Code plugin with a to-do list that both you and Claude can edit.",
    keyFeatures: [
      "Adds a note from the prompt with /note, without calling the AI model.",
      "Reads priority, tags and due dates from the text, such as “! Fix login #bug @fri”.",
      "Gives Claude four tools to add, list, change and delete notes, and each one goes through the permission check.",
      "One list for every session and project, with a trash that keeps deleted notes for 30 days.",
    ],
    projectLink: {
      gitHub: "https://github.com/duynhannguyen/quick-notes",
    },
    projectTag: [TECH_NAMES.typescript],
  },
  {
    projectName: "Weather App",
    slug: "weather-app",
    projectShots: [
      { src: "../weather-app-img/weather-app-front.webp" },
      { src: "../weather-app-img/weather-app-back.webp" },
    ],
    projectDescr:
      "Search and monitor weather, UV index, and air pollution across cities worldwide.",
    projectLink: {
      gitHub: "https://github.com/duynhannguyen/weather-app",
      live: "https://weather-app-xi-sable.vercel.app/",
    },
    projectTag: [
      TECH_NAMES.typescript,
      TECH_NAMES.css,
      TECH_NAMES.scss,
      TECH_NAMES.javascript,
    ],
  },
  {
    projectName: "Simple Calendar",
    slug: "simple-calendar",
    projectShots: [
      { src: "../calendar-app-img/calendar-app-front.webp" },
      { src: "../calendar-app-img/calendar-app-back.webp" },
    ],
    projectDescr:
      "A simple calendar that allows adding events.",
    projectLink: {
      gitHub: "https://github.com/duynhannguyen/calendar-project",
      live: "https://calendar-project-kappa.vercel.app/",
    },
    projectTag: [TECH_NAMES.typescript, TECH_NAMES.css, TECH_NAMES.javascript],
  },
  {
    projectName: "Password Generator",
    slug: "password-generator",
    projectShots: [
      { src: "../password-generator-img/password-generator-front.webp" },
      { src: "../password-generator-img/password-generator-back.webp" },
    ],
    projectDescr:
      "Generate a password based on specific options.",
    projectLink: {
      gitHub: "https://github.com/duynhannguyen/password-generator",
      live: "https://password-generator-plum-beta.vercel.app/",
    },
    projectTag: [TECH_NAMES.typescript, TECH_NAMES.css, TECH_NAMES.javascript],
  },
  {
    projectName: "Photo Community Template",
    slug: "photo-community-template",
    projectShots: [
      { src: "../photo-community-img/photo-commu-front.webp" },
      { src: "../photo-community-img/photo-commu-back.webp" },
    ],
    projectDescr: "A landing page for a photo community.",
    projectLink: {
      gitHub: "https://github.com/duynhannguyen/photo-community-template",
      live: "https://photo-community-template.vercel.app/",
    },
    projectTag: [TECH_NAMES.html, TECH_NAMES.css],
  },
  {
    projectName: "Social Editor Template",
    slug: "social-editor-template",
    projectShots: [
      { src: "../social-editor-img/social-editor-front-img.webp" },
      { src: "../social-editor-img/social-editor-back-img.webp" },
    ],
    projectDescr: "A template of an image editor.",
    projectLink: {
      gitHub: "https://github.com/duynhannguyen/social-editor-template",
      live: "https://social-editor-template.vercel.app/",
    },
    projectTag: [TECH_NAMES.html, TECH_NAMES.css],
  },
  {
    projectName: "Test Bank",
    slug: "test-bank",
    projectShots: [
      { src: "../test-bank-img/test_bank_img_front.webp" },
      { src: "../test-bank-img/test_bank_img_back.webp" },
    ],
    projectDescr:
      "Website for creating exams, organizing exams, and more.",
    projectLink: {
      gitHub: "https://github.com/duynhannguyen/x19fp-client/",
      live: "https://x19fp-client-cx84.onrender.com/",
    },
    projectTag: [
      TECH_NAMES.react,
      TECH_NAMES.tailwind,
      TECH_NAMES.redux,
      TECH_NAMES.reduxToolkit,
      TECH_NAMES.antDesign,
      TECH_NAMES.express,
      TECH_NAMES.mongodb,
    ],
  },
  {
    projectName: "Todo List",
    slug: "todo-list",
    projectShots: [
      { src: "../todo-list-img/todo-list-front.webp" },
      { src: "../todo-list-img/todo-list-back.webp" },
    ],
    projectDescr: "A simple to-do list.",
    projectLink: {
      gitHub: "https://github.com/duynhannguyen/todo-list",
      live: "https://todo-list-ruddy-beta.vercel.app/",
    },
    projectTag: [TECH_NAMES.html, TECH_NAMES.css, TECH_NAMES.javascript],
  },
  {
    projectName: "Beat Maker",
    slug: "beat-maker",
    projectShots: [
      { src: "../beat-maker-img/beat-maker-front.webp" },
      { src: "../beat-maker-img/beat-maker-back.webp" },
    ],
    projectDescr:
      "Make beats from given sounds.",
    projectLink: {
      gitHub: "https://github.com/duynhannguyen/beat-maker",
      live: "https://beat-maker-psi.vercel.app/",
    },
    projectTag: [TECH_NAMES.html, TECH_NAMES.css, TECH_NAMES.javascript],
  },
];

const UNSORTED_TECH_LIST: TechItem[] = [
  { name: TECH_NAMES.react, icon: <SiReact aria-hidden="true" /> },
  { name: TECH_NAMES.nextjs, icon: <SiNextdotjs aria-hidden="true" /> },
  { name: TECH_NAMES.postgres, icon: <SiPostgresql aria-hidden="true" /> },
  { name: TECH_NAMES.typescript, icon: <SiTypescript aria-hidden="true" /> },
  { name: TECH_NAMES.html, icon: <SiHtml5 aria-hidden="true" /> },
  { name: TECH_NAMES.css, icon: <SiCss3 aria-hidden="true" /> },
  { name: TECH_NAMES.javascript, icon: <SiJavascript aria-hidden="true" /> },
  { name: TECH_NAMES.scss, icon: <SiSass aria-hidden="true" /> },
  { name: TECH_NAMES.tailwind, icon: <SiTailwindcss aria-hidden="true" /> },
  { name: TECH_NAMES.express, icon: <SiExpress aria-hidden="true" /> },
  { name: TECH_NAMES.mongodb, icon: <SiMongodb aria-hidden="true" /> },
  { name: TECH_NAMES.redux, icon: <SiRedux aria-hidden="true" /> },
];

export const techList: TechItem[] = [...UNSORTED_TECH_LIST].sort((a, b) =>
  a.name.localeCompare(b.name)
);
