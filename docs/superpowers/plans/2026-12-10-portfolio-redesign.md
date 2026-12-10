# Cousins Coastal IDE Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign Nguyen Duy Nhan's single-viewport IDE portfolio into the dual-theme **Cousins Beach Morning (`Set 1`, Light default) + Midnight Swim (`Set 3`, Dark toggle)** workspace anchored on **PANTONE 14-4812 Aqua Splash (`#85CED1`)**, consolidating content to eliminate placeholders and fixing existing UI/state bugs.

**Architecture:** Native CSS custom properties in `src/styles/tokens.css` drive `:root` (Light) and `[data-theme="dark"]` (Dark) synchronously across custom CSS stylesheets, Ant Design `ConfigProvider`, and syntax-highlighted code blocks, retiring the uncompiled `.scss`/`.css.map` duplicates. All configuration values, storage keys, routes, limits, and structured profile copy live in `src/constants/`, while lifted workspace state in `App` / `MainSection` keeps the Titlebar, Explorer, Multi-tab Editor, Welcome Quick Actions, and Status Bar synchronized.

**Tech Stack:** React 18, TypeScript 5, Vite 5, native CSS Custom Properties, Ant Design 5 (`Tree` + `ConfigProvider`), `react-hook-form`, `react-highlight`, `react-icons`, Vitest + React Testing Library (`devDependencies`).

**Spec:** `docs/superpowers/specs/2026-12-10-portfolio-redesign-design.md`

## Global Constraints

- **Centralized Constants Rule:** Never hardcode configuration, storage keys (`"nhan-portfolio-theme"`), paths (`"/cv.pdf"`), timeouts (`20000`), limits (`350`), tab keys, or structured profile/status-bar copy inline in UI components; define them in `src/constants/portfolio.constant.ts` (re-exported via `src/constants/constants.tsx`) and import them.
- **Surface-vs-Ink Accent Rule:** Raw `#85CED1` is never used as text on light grounds (`#FAF7F0`, `#F5F1E7`, `#FFFFFF`); pair `#85CED1` fills with `#12262B` (Light) / `#0E1B1F` (Dark) ink, and use `--accent-text` (`#236B70` Light / `#85CED1` Dark) for accent text, `//` eyebrows, inline links, and `2px` `:focus-visible` outlines.
- **Chrome-vs-Canvas Typography Split:** Load `Figtree` (`400..700`) for headings, lead copy, biography prose, and card descriptions; restrict `Fira Code` (`400..600`) strictly to IDE chrome, filenames, `//` eyebrows, tech chips, and code blocks. Normalize root sizing to `1rem = 16px`.
- **Zero Legacy Slop or Placeholders:** Remove all legacy purple/indigo/neon values (`#100241`, `#00337c`, `#03c988`, `#b799ff`), `2px` glowing borders, `scale(0)` / `width` layout animations, empty folders (`Interests`, empty `Education`), and `"I will update soon"` components (`MyResume`, `Education`).
- **Impeccable Craft-Floor Rules:** Never place a kicker/eyebrow element *above* an `<h1>`/`<h2>` heading (`<h1>Nguyen Duy Nhan</h1>` leads first, with `Frontend Developer · 1+ yr exp` placed underneath it); never use emoji or Unicode glyphs (`☀️`, `🌙`, `&#10006;`, `→`, `↗`) in place of drawn SVG icons (`react-icons/fi`); declare elevation once at rest (`1px solid var(--border-subtle)` without resting drop-shadow); and theme browser surfaces (`::selection`, `caret-color`, custom scrollbars, `text-underline-offset`, `:focus-visible`).
- **Build & Lint Cleanliness:** Every task must keep `npm test`, `npm run lint` (`--max-warnings 0`), and `npm run build` (`tsc && vite build`) green.

## Review Focus

1. **`localStorage` blocked or containing an invalid theme value (e.g., `SecurityError` or `"cyberpunk"`):** Boot script and `useTheme` must fall back to `"light"` without throwing, and toggling still updates `document.documentElement.dataset.theme` in memory (pinned in Task 2).
2. **Closing the active tab among multiple open tabs vs. closing the last open tab:** Closing an active tab activates an adjacent remaining tab and updates the Status Bar file/language indicator; closing the final tab returns cleanly to `welcome.tsx` (`TSX`) without out-of-bounds or mutated-constant bugs (pinned in Task 3).
3. **Quick-action clicks (`View Projects →` or `About Me`) when that tab is already open in the background:** Must focus the existing tab instead of creating duplicate tabs in `TabBar` (pinned in Task 4).
4. **Multi-tag filter combination matching zero projects or mutating `techList` order:** Selecting disjoint tags (e.g., `MongoDB` + `PostgresSQL`) renders an empty-state message with a working `"Clear filters"` button rather than a blank screen, and `techList` is never mutated during render (pinned in Task 5).
5. **`MailAPI.sendEmail` network rejection on `ContactForm`:** Submission failure must cancel the 20s delayed-status timer, never set `"Success"`, show an accessible error alert, and preserve the user's typed `_name`, `_email`, and `_message` inputs (pinned in Task 6).

---

## File Map

- **Create:** `vitest.config.ts`, `src/test/setup.ts`, `src/constants/portfolio.constant.ts`, `src/styles/tokens.css`, `src/hooks/useTheme.ts`, `src/components/welcomePage/CodeProfileCard.tsx`, `src/__tests__/constants.test.ts`, `src/__tests__/useTheme.test.tsx`, `src/__tests__/workspaceState.test.tsx`, `src/__tests__/WelcomeAndAbout.test.tsx`, `src/__tests__/ProjectView.test.tsx`, `src/__tests__/ContactForm.test.tsx`
- **Modify:** `package.json`, `tsconfig.json`, `.gitignore`, `index.html`, `src/main.tsx`, `src/index.css`, `src/App.tsx`, `src/App.css`, `src/constants/constants.tsx`, `src/components/header/Header.tsx`, `src/components/header/Header.css`, `src/components/footer/Footer.tsx`, `src/components/footer/Footer.css`, `src/components/navigateSection/NavigateSection.tsx`, `src/components/navigateSection/NavigateSection.css`, `src/components/activityBar/ActivityBar.tsx`, `src/components/activityBar/ActivityBar.css`, `src/components/folderStructure/FolderStructure.tsx`, `src/components/folderStructure/FolderStructure.css`, `src/components/mainSection/MainSection.tsx`, `src/components/mainSection/MainSection.css`, `src/components/tabBar/TabBar.tsx`, `src/components/tabBar/TabBar.css`, `src/components/contentSection/ContentSection.tsx`, `src/components/contentSection/ContentSection.css`, `src/components/welcomePage/WelcomePage.tsx`, `src/components/welcomePage/WelcomePage.css`, `src/components/aboutMe/AboutMe.tsx`, `src/components/aboutMe/AboutMe.css`, `src/components/project/Project.tsx`, `src/components/project/Project.css`, `src/components/projectCard/ProjectCard.tsx`, `src/components/projectCard/ProjectCard.css`, `src/components/projectFillter/ProjectFillter.tsx`, `src/components/projectFillter/ProjectFillter.css`, `src/components/contactForm/ContactForm.tsx`, `src/components/contactForm/ContactForm.css`, `src/components/contactSection/ContactSection.tsx`, `src/components/contactSection/ContactSection.css`, `src/components/loading/Loading.css`
- **Delete:** `src/components/education/*`, `src/components/myResume/*`, `src/components/projectCard/ProjectCardSkeleton.tsx`, `src/components/ReactSkeleton.tsx`, `src/_variables.scss`, `src/_mixin.scss`, `src/index.scss`, `src/index.css.map`, `src/components/**/*.scss`, `src/components/**/*.css.map`

---

### Task 1: Test Harness, Repo Hygiene, Centralized Constants & Dual-Theme CSS Tokens

**Files:**
- Create: `vitest.config.ts`, `src/test/setup.ts`, `src/constants/portfolio.constant.ts`, `src/styles/tokens.css`, `src/__tests__/constants.test.ts`
- Modify: `package.json`, `tsconfig.json`, `.gitignore`, `index.html`, `src/main.tsx`, `src/index.css`, `src/constants/constants.tsx`
- Delete: `src/components/education/Education.tsx`, `src/components/education/Education.css`, `src/components/education/Education.scss`, `src/components/education/Education.css.map`, `src/components/myResume/MyResume.tsx`, `src/components/myResume/MyResume.css`, `src/components/myResume/MyResume.scss`, `src/components/myResume/MyResume.css.map`

**Interfaces:**
- Produces in `src/constants/portfolio.constant.ts` (and re-exported by `src/constants/constants.tsx`):
  - `export type ThemeMode = "light" | "dark";`
  - `export const THEME_STORAGE_KEY = "nhan-portfolio-theme" as const;`
  - `export const DEFAULT_THEME: ThemeMode = "light";`
  - `export const CV_PATH = "/cv.pdf" as const;`
  - `export const GITHUB_URL = "https://github.com/duynhannguyen" as const;`
  - `export const CONTACT_INFO = { email: "duynhannguyenn@gmail.com", phoneDisplay: "(+84) 905 862 741", phoneHref: "tel:+84905862741" } as const;`
  - `export const CONTACT_FORM_LIMITS = { messageMaxLength: 350, delayedNoticeMs: 20000 } as const;`
  - `export type TabFileKey = "welcome" | "about-me" | "projects" | "contact";`
  - `export type TabLanguage = "TSX" | "MD" | "TS";`
  - `export const WORKSPACE_FILES: Record<TabFileKey, { key: TabFileKey; filename: string; language: TabLanguage; sidebarSection: string }>` mapping `"welcome" -> "welcome.tsx" ("TSX")`, `"about-me" -> "about-me.md" ("MD")`, `"projects" -> "projects.tsx" ("TSX")`, `"contact" -> "contact.ts" ("TS")`
  - `export const IDE_CHROME_COPY`, `export const WELCOME_COPY`, `export const MY_LIFE_CODE_DATA`, `export const ABOUT_ME_SECTIONS`
- Produces in `src/constants/constants.tsx`:
  - `fileList` containing only populated folder `"bio"` (`key: "bio"`) with child `"about-me.md"` (`key: "about-me"`), zero empty folders, and pre-sorted immutable `techList`.

- [ ] **Step 1: Install Vitest & React Testing Library devDependencies and configure test runner**

Run: `npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event`
Add `"test": "vitest run"` to `package.json` scripts. Configure `vitest.config.ts` (`environment: "jsdom"`, `setupFiles: ["./src/test/setup.ts"]`) and exclude `src/__tests__` / `src/test` from `tsconfig.json` production build if needed (or add `"types": ["vitest/globals", "@testing-library/jest-dom"]` cleanly so `tsc && vite build` succeeds). Update `.gitignore` to ignore `.superpowers/`, `.impeccable/config.local.json`, `.impeccable/questions/`, `.impeccable/mocks/`, and `.impeccable/review/`.

- [ ] **Step 2: Write the failing constants & IA integrity test in `src/__tests__/constants.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import {
  CV_PATH,
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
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
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm test -- src/__tests__/constants.test.ts`
Expected: FAIL (missing exports and `fileList` still has empty `Interests` / `Education` folders).

- [ ] **Step 4: Implement `src/constants/portfolio.constant.ts`, update `src/constants/constants.tsx`, delete `src/components/education` & `src/components/myResume`, and author `src/styles/tokens.css`, `index.html`, `src/main.tsx`, and `src/index.css`**

Populate `src/constants/portfolio.constant.ts` with all constants/copy from Spec Sections 5.1–5.4. Update `src/constants/constants.tsx` to re-export `portfolio.constant.ts`, trim `fileList` to `bio -> about-me.md`, and sort `techList` once at definition time. Author `src/styles/tokens.css` with every token from the Spec Section 5.1 table (`:root` Set 1 + `[data-theme="dark"]` Set 3 + `color-scheme`). Update `index.html` with `Figtree` + `Fira Code` Google Fonts, title `"Nguyen Duy Nhan — Frontend Developer Portfolio"`, meta description, and the synchronous `<script>` setting `document.documentElement.dataset.theme` from `localStorage` (`"nhan-portfolio-theme"`), defaulting to `"light"`. Import `./styles/tokens.css` before `./index.css` in `src/main.tsx`, and update `src/index.css` to `1rem = 16px`, `font-family: var(--font-sans)`, `background: var(--bg-canvas)`, `color: var(--text-primary)`, themed browser surfaces (`::selection` using `var(--accent-wash)` + `var(--text-primary)`, `caret-color: var(--accent-text)`, custom scrollbar colors, `text-underline-offset: 3px`), `2px solid var(--accent-text)` `:focus-visible` outlines, and `prefers-reduced-motion: reduce`.

- [ ] **Step 5: Run tests, lint, and build**

Run: `npm test && npm run lint && npm run build`
Expected: PASS with 0 warnings and clean Vite bundle.

- [ ] **Step 6: Commit**

```bash
git add .gitignore package.json package-lock.json tsconfig.json vitest.config.ts index.html PRODUCT.md DESIGN.md .impeccable/config.json .impeccable/surfaces/ docs/superpowers/specs/ src/test/ src/constants/ src/styles/ src/main.tsx src/index.css src/components/education src/components/myResume src/__tests__/constants.test.ts
git commit -m "feat(foundation): add dual-theme coastal tokens, constants, and test harness"
```

---

### Task 2: Theme Hook (`useTheme`) & IDE Outer Chrome (`Header` Titlebar + `Footer` Status Bar)

**Files:**
- Create: `src/hooks/useTheme.ts`, `src/__tests__/useTheme.test.tsx`
- Modify: `src/components/header/Header.tsx`, `src/components/header/Header.css`, `src/components/footer/Footer.tsx`, `src/components/footer/Footer.css`, `src/App.tsx`, `src/App.css`

**Interfaces:**
- Consumes: `ThemeMode`, `THEME_STORAGE_KEY`, `DEFAULT_THEME`, `CV_PATH`, `GITHUB_URL`, `IDE_CHROME_COPY`, `TabFileKey`, `WORKSPACE_FILES` from `src/constants/constants`
- Produces:
  - `useTheme(): { theme: ThemeMode; toggleTheme: () => void; setTheme: (mode: ThemeMode) => void }` in `src/hooks/useTheme.ts`
  - `Header` props: `none` (reads `IDE_CHROME_COPY`, `CV_PATH`, `GITHUB_URL`)
  - `Footer` props: `{ activeFileKey: TabFileKey; theme: ThemeMode; onToggleTheme: () => void }`

- [ ] **Step 1: Write failing tests for `useTheme` (including blocked/corrupted `localStorage`), `Header`, and `Footer` in `src/__tests__/useTheme.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import { useTheme } from "../hooks/useTheme";

const ThemeProbe = () => {
  const { theme, toggleTheme } = useTheme();
  return <Footer activeFileKey="welcome" theme={theme} onToggleTheme={toggleTheme} />;
};

describe("useTheme + IDE Titlebar & Status Bar", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  it("defaults to Set 1 light mode, toggles to Set 3 dark mode, and persists to localStorage", async () => {
    const user = userEvent.setup();
    render(<ThemeProbe />);
    expect(document.documentElement.dataset.theme).toBe("light");
    const toggleBtn = screen.getByRole("button", { name: /switch to dark|theme/i });
    await user.click(toggleBtn);
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("nhan-portfolio-theme")).toBe("dark");
  });

  it("falls back safely to light mode when localStorage contains invalid data or throws", async () => {
    localStorage.setItem("nhan-portfolio-theme", "cyberpunk");
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
    const user = userEvent.setup();
    render(<ThemeProbe />);
    expect(document.documentElement.dataset.theme).toBe("light");
    await user.click(screen.getByRole("button", { name: /theme|dark/i }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    spy.mockRestore();
  });

  it("renders CV.pdf and GitHub links in Titlebar and active language in Status Bar", () => {
    render(
      <>
        <Header />
        <Footer activeFileKey="about-me" theme="light" onToggleTheme={() => {}} />
      </>
    );
    expect(screen.getByRole("link", { name: /cv\.pdf/i })).toHaveAttribute("href", "/cv.pdf");
    expect(screen.getByText("MD")).toBeInTheDocument();
    expect(screen.getByText(/open to frontend roles/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/__tests__/useTheme.test.tsx`
Expected: FAIL (`useTheme` missing and `Header`/`Footer` lack new structure).

- [ ] **Step 3: Implement `src/hooks/useTheme.ts`, `Header.tsx`/`Header.css`, `Footer.tsx`/`Footer.css`, and wire `App.tsx`/`App.css`**

Implement `useTheme` validating stored values against `"light" | "dark"` inside `try/catch`, syncing `document.documentElement.dataset.theme`. Build `Header` (`38px` Titlebar, 3 coastal dots, `nguyen-duy-nhan — cousins-ide`, `CV.pdf` + `FiArrowUpRight` SVG link to `CV_PATH`, GitHub link). Build `Footer` (`28px` Status Bar, `#85CED1` status dot + `Open to Frontend Roles`, `FiGitBranch` + `main`, `WORKSPACE_FILES[activeFileKey].filename` & `.language`, `UTF-8`, and `<button type="button">` theme toggle using `FiSun`/`FiMoon` SVG icons — no emoji — with `aria-pressed={theme === "dark"}` and clear `aria-label`). Pass `activeFileKey="welcome"` (held in `useState<TabFileKey>("welcome")` in `App.tsx`, which Task 3 connects to `MainSection`) alongside `theme` and `toggleTheme` from `App.tsx` to `Footer`.

- [ ] **Step 4: Run tests, lint, and build**

Run: `npm test && npm run lint && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useTheme.ts src/components/header/ src/components/footer/ src/App.tsx src/App.css src/__tests__/useTheme.test.tsx
git commit -m "feat(chrome): implement dual-theme hook, coastal titlebar, and IDE status bar"
```

---

### Task 3: Immutable Workspace Tab State, Activity Bar & Contextual Sidebar

**Files:**
- Create: `src/__tests__/workspaceState.test.tsx`
- Modify: `src/App.tsx`, `src/components/mainSection/MainSection.tsx`, `src/components/mainSection/MainSection.css`, `src/components/navigateSection/NavigateSection.tsx`, `src/components/navigateSection/NavigateSection.css`, `src/components/activityBar/ActivityBar.tsx`, `src/components/activityBar/ActivityBar.css`, `src/components/folderStructure/FolderStructure.tsx`, `src/components/folderStructure/FolderStructure.css`, `src/components/tabBar/TabBar.tsx`, `src/components/tabBar/TabBar.css`, `src/components/contentSection/ContentSection.tsx`, `src/components/contentSection/ContentSection.css`

**Interfaces:**
- Consumes: `WORKSPACE_FILES`, `TabFileKey`, `mainPage`, `fileList`, `iconList`, `projectList` from `src/constants/constants`
- Produces:
  - `MainSectionProps = { onActiveFileChange?: (fileKey: TabFileKey) => void }`
  - Pure tab helper `openOrFocusTab(tabs: ChildrenType[], target: ChildrenType): ChildrenType[]` and `closeTab(tabs: ChildrenType[], keyToClose: Key): ChildrenType[]` exported from `MainSection.tsx` (or a sibling helper) so closing any active/inactive tab never mutates `fileList` objects in place.
  - Callback `openWorkspaceFile(fileKey: Exclude<TabFileKey, "welcome">): void` passed down to `WelcomePage` in Task 4.

- [ ] **Step 1: Write failing tests for tab state transitions, keyboard-accessible Activity Bar, and Explorer sidebar in `src/__tests__/workspaceState.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import MainSection from "../components/mainSection/MainSection";

describe("Workspace IDE navigation & immutable tab lifecycle", () => {
  it("opens tabs via Activity Bar, switches active language, and returns to welcome.tsx when closing the last tab", async () => {
    const onActiveFileChange = vi.fn();
    const user = userEvent.setup();
    render(<MainSection onActiveFileChange={onActiveFileChange} />);

    await user.click(screen.getByRole("button", { name: /projects/i }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("projects");

    await user.click(screen.getByRole("button", { name: /contact/i }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("contact");

    // Close active contact.ts tab -> falls back to remaining projects.tsx tab
    await user.click(screen.getByRole("button", { name: /close contact\.ts/i }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("projects");

    // Close final tab -> returns to WelcomePage ("welcome")
    await user.click(screen.getByRole("button", { name: /close projects\.tsx/i }));
    expect(onActiveFileChange).toHaveBeenLastCalledWith("welcome");
  });

  it("auto-expands bio/ in Explorer so about-me.md is immediately selectable without empty folders", async () => {
    const user = userEvent.setup();
    render(<MainSection />);
    await user.click(screen.getByRole("button", { name: /personal info/i }));
    expect(await screen.findByText("about-me.md")).toBeInTheDocument();
    expect(screen.queryByText("Interests")).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/__tests__/workspaceState.test.tsx`
Expected: FAIL (Activity Bar items are `<div>`s without button roles, tabs use old titles without accessible close labels, and `bio` is collapsed by default).

- [ ] **Step 3: Refactor `ActivityBar`, `NavigateSection`, `FolderStructure`, `TabBar`, `ContentSection`, and `MainSection` + their `.css` files**

Replace click-only `<div>`s in `ActivityBar` with `<button type="button" aria-label={item.title} aria-pressed={folderTitle === item.title}>` styled with `2.5px` `#85CED1` active indicator. In `FolderStructure`, initialize `expandTree` with `["bio"]`, wrap Ant Design `<Tree>` in `<ConfigProvider theme={{ token: { colorPrimary: "#236B70", fontFamily: "var(--font-mono)" } }}>`, style selected rows with `var(--accent-wash)`, and add a mobile/tablet (`≤ 768px`) dismiss backdrop button when the sidebar drawer is open. Update `TabBar` to render `projects.tsx`, `about-me.md`, `contact.ts` with `2.5px solid var(--accent-fill)` top border on active tabs and `aria-label={`Close ${tabs.title}`}` on close buttons. Refactor `MainSection` so tab objects are cloned immutably (never mutating `fileList`), `ContentSection` renders `Project` directly from current `myProjects` prop when `tab.key === "projects"` (removing the `useEffect` tab-array mutation loop in `ContentSection.tsx`), and `onActiveFileChange` fires whenever the active tab changes (`"welcome"` when `showTabBar.length === 0`), passing `onActiveFileChange={setActiveFileKey}` from `App.tsx` to `MainSection`. Replace percentage width animations with clean CSS transitions honoring `prefers-reduced-motion`.

- [ ] **Step 4: Run tests, lint, and build**

Run: `npm test && npm run lint && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/components/mainSection/ src/components/navigateSection/ src/components/activityBar/ src/components/folderStructure/ src/components/tabBar/ src/components/contentSection/ src/__tests__/workspaceState.test.tsx
git commit -m "feat(workspace): refactor immutable IDE tabs, accessible activity bar, and themed explorer"
```

---

### Task 4: First-Viewport Welcome Canvas (`WelcomePage` + `CodeProfileCard`) & Consolidated `AboutMe`

**Files:**
- Create: `src/components/welcomePage/CodeProfileCard.tsx`, `src/__tests__/WelcomeAndAbout.test.tsx`
- Modify: `src/components/welcomePage/WelcomePage.tsx`, `src/components/welcomePage/WelcomePage.css`, `src/components/aboutMe/AboutMe.tsx`, `src/components/aboutMe/AboutMe.css`, `src/components/mainSection/MainSection.tsx`

**Interfaces:**
- Consumes: `WELCOME_COPY`, `MY_LIFE_CODE_DATA`, `ABOUT_ME_SECTIONS`, `CV_PATH`, `TabFileKey` from `src/constants/constants`
- Produces:
  - `WelcomePageProps = { onOpenFile: (target: "projects" | "about-me" | "contact") => void }`
  - `CodeProfileCard` component rendering `myLife.ts` using `--syntax-*` tokens and line numbers (zero raster `<img>`).

- [ ] **Step 1: Write failing tests for Welcome Quick Actions (including duplicate-tab prevention) and consolidated `AboutMe` in `src/__tests__/WelcomeAndAbout.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import MainSection from "../components/mainSection/MainSection";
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

  it("displays consolidated HUTECH education, career transition, and 1+ yr frontend summary in AboutMe", () => {
    render(<AboutMe />);
    expect(screen.getByText(/HUTECH/i)).toBeInTheDocument();
    expect(screen.getByText(/3\.02/)).toBeInTheDocument();
    expect(screen.queryByText(/myLife_dark\.png/i)).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/__tests__/WelcomeAndAbout.test.tsx`
Expected: FAIL (`WelcomePage` still shows static `"Going to fullstack"` + `<img src="/myLife_dark.png">` with no action buttons).

- [ ] **Step 3: Implement `CodeProfileCard.tsx`, `WelcomePage.tsx`/`WelcomePage.css`, `AboutMe.tsx`/`AboutMe.css`, and connect `onOpenFile` in `MainSection.tsx`**

Build `CodeProfileCard` as an accessible `<figure aria-label="Developer profile TypeScript snippet">` code card with `myLife.ts` header, numbered lines, and `--syntax-*` CSS variables. Build `WelcomePage` leading directly with `Figtree` `<h1>Nguyen Duy Nhan</h1>` (no eyebrow above `<h1>` per craft-floor), followed underneath by the `#85CED1` dot + `Frontend Developer · 1+ yr exp` subtitle, lead statement, `View Projects` + `FiArrowRight` (`--accent-fill` + `--accent-on-fill`), `About Me` (`--bg-elevated` + `--border-strong`), and `CV.pdf` + `FiArrowUpRight` (`href={CV_PATH}`). Wire `onOpenFile` in `MainSection` so clicking `View Projects →` or `About Me` opens/focuses `projects.tsx` or `about-me.md` (and syncs `folderTitle` / `selectedKey`) without ever duplicating an already-open tab. Rebuild `AboutMe` using `Figtree` prose (`max-width: 65ch`), structured Career & HUTECH Education cards from `ABOUT_ME_SECTIONS`, stack badges, and `CV.pdf ↗` button (removing `<img src="/myLife_dark.png">`).

- [ ] **Step 4: Run tests, lint, and build**

Run: `npm test && npm run lint && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/welcomePage/ src/components/aboutMe/ src/components/mainSection/MainSection.tsx src/__tests__/WelcomeAndAbout.test.tsx
git commit -m "feat(views): redesign welcome canvas with live code card and consolidate about-me"
```

---

### Task 5: Projects Grid, Non-Mutating Stack Filter & Card Polish

**Files:**
- Create: `src/__tests__/ProjectView.test.tsx`
- Modify: `src/components/project/Project.tsx`, `src/components/project/Project.css`, `src/components/projectCard/ProjectCard.tsx`, `src/components/projectCard/ProjectCard.css`, `src/components/projectFillter/ProjectFillter.tsx`, `src/components/projectFillter/ProjectFillter.css`, `src/components/mainSection/MainSection.tsx`, `src/components/folderStructure/FolderStructure.tsx`, `src/components/contentSection/ContentSection.tsx`
- Delete: `src/components/projectCard/ProjectCardSkeleton.tsx`, `src/components/ReactSkeleton.tsx`

**Interfaces:**
- Consumes: `projectList`, `techList` from `src/constants/constants`
- Produces:
  - `ProjectProps = { myProjects: typeof projectList; activeFilters?: string[]; onClearFilters?: () => void }`
  - `ProjectFillterProps = { fillterOptions: string[]; getFillter: (option: string) => void; onClearFilters?: () => void }`

- [ ] **Step 1: Write failing tests for `ProjectCard` rendering, tag badges, and empty-filter reset in `src/__tests__/ProjectView.test.tsx`**

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import MainSection from "../components/mainSection/MainSection";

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
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/__tests__/ProjectView.test.tsx`
Expected: FAIL (`window` `load` event flips `ProjectCard` into `ProjectCardSkeleton`, `Stripe` tag is not rendered, and disjoint filters render an empty blank grid with no reset button).

- [ ] **Step 3: Implement `ProjectCard`, `Project`, and `ProjectFillter` updates + `.css` styles**

In `ProjectCard.tsx`, remove the inverted `window.addEventListener("load", ...)` skeleton toggle; render the semantic card immediately with `16:10` `object-fit: cover; object-position: top center` front/back screenshots, `Figtree` title & description, `projectTag` chips (`Fira Code` `11px`, first chip `--accent-wash`, rest `--tag-neutral-bg`), and `Live Demo ↗` (`--accent-fill` + `--accent-on-fill`) + `Source` (`--bg-canvas` + `--border-strong`) links (`rel="noopener noreferrer"`). In `Project.tsx` + `Project.css`, use `grid-template-columns: repeat(auto-fill, minmax(300px, 1fr))` with natural row heights (`gap: 1.5rem; padding: 1.5rem 2rem`) and render the empty-filter card with `"Clear filters"` when `myProjects.length === 0`. In `ProjectFillter.tsx`, remove in-place `techList.sort(...)`, add accessible checkbox labels, active filter count badge, and `"Clear"` button wired to `clearFilters()` in `MainSection.tsx`.

- [ ] **Step 4: Run tests, lint, and build**

Run: `npm test && npm run lint && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/project/ src/components/projectCard/ src/components/ReactSkeleton.tsx src/components/projectFillter/ src/components/mainSection/MainSection.tsx src/components/folderStructure/FolderStructure.tsx src/components/contentSection/ContentSection.tsx src/__tests__/ProjectView.test.tsx
git commit -m "feat(projects): fix card skeleton bug, render tech chips, and add responsive filter grid"
```

---

### Task 6: Contact Form Error Handling, Theme-Reactive Code Preview, Legacy SCSS Cleanup & Impeccable Documentation

**Files:**
- Create: `src/__tests__/ContactForm.test.tsx`
- Modify: `src/components/contactForm/ContactForm.tsx`, `src/components/contactForm/ContactForm.css`, `src/components/contactSection/ContactSection.tsx`, `src/components/contactSection/ContactSection.css`, `src/components/loading/Loading.css`
- Delete: `src/_variables.scss`, `src/_mixin.scss`, `src/index.scss`, `src/index.css.map`, `src/components/**/*.scss`, `src/components/**/*.css.map`

**Interfaces:**
- Consumes: `CONTACT_INFO`, `CONTACT_FORM_LIMITS` from `src/constants/constants`, `MailAPI.sendEmail` from `src/services/mailAPI`
- Produces: Truthful `ContactForm` submission state (`"Idle" | "Delayed" | "Success" | "Error"`), preserving typed fields on error, and zero remaining `.scss` / `.css.map` / legacy neon-purple hex values across `src/`.

- [ ] **Step 1: Write failing tests for `ContactForm` error preservation and success path in `src/__tests__/ContactForm.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ContactForm from "../components/contactForm/ContactForm";
import MailAPI from "../services/mailAPI";

describe("ContactForm submission & live preview", () => {
  it("preserves user input and shows an error alert instead of Success when MailAPI rejects", async () => {
    vi.spyOn(MailAPI, "sendEmail").mockRejectedValueOnce(new Error("Network down"));
    const user = userEvent.setup();
    render(<ContactForm />);

    await user.type(screen.getByLabelText(/_name/i), "Recruiter");
    await user.type(screen.getByLabelText(/_email/i), "hr@company.com");
    await user.type(screen.getByLabelText(/_message/i), "Let's interview!");
    await user.click(screen.getByRole("button", { name: /send/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/unable to send|failed|error/i);
    expect(screen.queryByText(/thank you/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/_message/i)).toHaveValue("Let's interview!");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- src/__tests__/ContactForm.test.tsx`
Expected: FAIL (`finally` sets `"Success"` so `"Thank you!"` renders and unmounts the form even when `MailAPI.sendEmail` rejects, and inputs lack matching `id`/`htmlFor` associations).

- [ ] **Step 3: Fix `ContactForm.tsx`/`ContactForm.css`, theme live code preview, update `ContactSection` & `Loading`, and remove all orphaned `.scss` & `.css.map` files**

In `ContactForm.tsx`, remove `import "highlight.js/styles/base16/atelier-sulphurpool.css"` and `autoFocus` on `<textarea>`; bind explicit `id` attributes matching `<label htmlFor>` on `_name`, `_email`, and `_message`; use `CONTACT_FORM_LIMITS.messageMaxLength` and `CONTACT_FORM_LIMITS.delayedNoticeMs`; move `setSendMailStatus("Success")` inside `try` after `await MailAPI.sendEmail(data)`, clear `timeout` in `finally`, and in `catch` set an inline `role="alert"` error message while keeping the form and user values mounted. Style `.hljs-*` classes inside `ContactForm.css` using `var(--syntax-*)` tokens so the live preview adapts to `Set 1` and `Set 3`. Update `ContactSection` (`mailto:` + `tel:` links from `CONTACT_INFO`) and `Loading.css` (`var(--accent-on-fill)` spinner). Delete `src/_variables.scss`, `src/_mixin.scss`, `src/index.scss`, `src/index.css.map`, and all `src/components/**/*.scss` and `src/components/**/*.css.map` files.

- [ ] **Step 4: Run full verification suite and Impeccable mechanical detector**

Run:
- `npm test`
- `npm run lint`
- `npm run build`
- `& "C:\Users\Nhan\.agents\skills\impeccable\scripts\impeccable.cmd" detect --json src index.html`
Expected: All tests pass, 0 lint warnings, clean TypeScript + Vite build, and 0 unexplained detector findings (fix any contrast/slop hits if reported).

- [ ] **Step 5: Promote seed `DESIGN.md` to full scan tokens + `.impeccable/design.json` sidecar**

Follow `$impeccable document` (Scan mode) against the finished `src/styles/tokens.css` and component `.css` files to replace the `<!-- SEED -->` marker in `DESIGN.md` with normative YAML frontmatter tokens and generate `.impeccable/design.json`, then verify with `impeccable doctor --json`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(contact,design-system): fix contact error handling, remove legacy scss, and finalize DESIGN.md"
```
