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

export type ProjectData = {
  /** Display title. */
  readonly projectName: string;
  /** Stable file stem behind `<slug>.tsx` and the snippet identifier; never derived from the title. */
  readonly slug: string;
  readonly projectImg: { readonly front: string; readonly back: string };
  readonly projectDescr: string;
  /** Short statements of what the app does; only flagship projects have them. */
  readonly keyFeatures?: readonly string[];
  readonly projectLink: { readonly gitHub: string; readonly live?: string };
  /** Spelled with TECH_NAMES, which the Projects filter matches against exactly. */
  readonly projectTag: readonly string[];
};

export const projectList: ProjectData[] = [
  {
    projectName: "Shop & Go",
    slug: "shopandgo",
    projectImg: {
      front: "../ecommerce-nextjs-img/ecommerce-nextjs-front.webp",
      back: "../ecommerce-nextjs-img/ecommerce-nextjs-back.webp",
    },
    projectDescr:
      "E-commerce website built with Next.js and integrated with Stripe.",
    keyFeatures: [
      "The server prices every order from the database and rejects checkout if the total rose above what the shopper saw.",
      "Checkout holds stock for 30 minutes in one transaction, and stock never drops below zero.",
      "The Stripe webhook and the confirmation page can both settle an order, and it is marked paid only once.",
      "Vietnamese search ignores accents and tolerates typos, using Postgres alone.",
      "A role-protected admin area, where a stock edit never overwrites a newer count.",
      "Sign-in with email, Google or GitHub, with optional two-factor codes for password logins.",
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
    projectImg: {
      front: "../issue-tracker-img/issue-tracker-img-front.webp",
      back: "../issue-tracker-img/issue-tracker-img-back.webp",
    },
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
    projectName: "Weather App",
    slug: "weather-app",
    projectImg: {
      front: "../weather-app-img/weather-app-front.webp",
      back: "../weather-app-img/weather-app-back.webp",
    },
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
    projectImg: {
      front: "../calendar-app-img/calendar-app-front.webp",
      back: "../calendar-app-img/calendar-app-back.webp",
    },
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
    projectImg: {
      front: "../password-generator-img/password-generator-front.webp",
      back: "../password-generator-img/password-generator-back.webp",
    },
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
    projectImg: {
      front: "../photo-community-img/photo-commu-front.webp",
      back: "../photo-community-img/photo-commu-back.webp",
    },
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
    projectImg: {
      front: "../social-editor-img/social-editor-front-img.webp",
      back: "../social-editor-img/social-editor-back-img.webp",
    },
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
    projectImg: {
      front: "../test-bank-img/test_bank_img_front.webp",
      back: "../test-bank-img/test_bank_img_back.webp",
    },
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
    projectImg: {
      front: "../todo-list-img/todo-list-front.webp",
      back: "../todo-list-img/todo-list-back.webp",
    },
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
    projectImg: {
      front: "../beat-maker-img/beat-maker-front.webp",
      back: "../beat-maker-img/beat-maker-back.webp",
    },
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
