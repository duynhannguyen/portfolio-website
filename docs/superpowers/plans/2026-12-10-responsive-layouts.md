# Responsive Layouts (Projects, About Me, Contact) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the "columns become one column" responsive behavior of Projects, About Me and Contact with split panes on a wide content pane and in-place "peek" rows on a narrow one.

**Architecture:** One hook, `useContainerNarrow`, measures the view's own root element and returns `isNarrow`; each view renders `data-layout="wide|narrow"` and picks its markup in JavaScript. Projects renders `ProjectsSplit` (wide) or `ProjectsPeekList` (narrow), both sharing `ProjectSummary`. About Me and Contact keep one component and change their structure by `isNarrow`.

**Tech Stack:** React 18, TypeScript 5, Vite 5, plain CSS custom properties (`src/styles/tokens.css`), `react-icons/fi`, `react-hook-form`, Vitest + React Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-10-responsive-layouts-design.md` (extends `2026-12-10-portfolio-redesign-design.md`). Reference prototype code: `git show 6035f2f:src/components/project/prototype/<file>` (`VariantP1.tsx`, `VariantP3.tsx`, `prototype.css`, `helpers.ts`). Lift markup and CSS from it, but rewrite to the rules below; the prototype has no tests and uses inline strings.

## Global Constraints

- **Constants rule:** no user-facing or aria string, tab key, limit or breakpoint inline in a component. Put copy in `src/constants/portfolio.constant.ts` (re-exported through `src/constants/constants.tsx` with explicit named exports, as already done) and import it.
- **Breakpoint rule:** `CONTAINER_NARROW_MAX_WIDTH = 720`. Narrow is `0 < width <= 720`. These three views switch layout only through `useContainerNarrow`; no `@media` or `@container` rule may switch them. `@media (prefers-reduced-motion)` is still required for motion.
- **Accent rule:** raw `#85CED1` is never text; fills use `--accent-fill` with `--accent-on-fill`; accent text uses `--accent-text`; focus rings are `2px solid var(--accent-text)`.
- **Typography:** `Figtree` (`var(--font-sans)`) for headings and prose; `Fira Code` (`var(--font-mono)`) only for file names, chips, breadcrumbs and code.
- **Craft floor:** no emoji or glyph icons (`react-icons/fi` only); elevation is `1px solid var(--border-subtle)` with no resting shadow; no legacy purple/neon; hover may change background only (no tilt, no scroll-linked motion, no carousel); every interactive target is at least 44px high on a narrow layout; every visual renders at 1440, 1024, 768, 390 and 320 px; no caption under a screenshot.
- **Tokens only:** no hex or rgb value in component CSS where a token exists.
- **Build:** every task keeps `npm test`, `npm run lint` (`--max-warnings 0`) and `npm run build` green. The only accepted test noise is the `react-highlight` "highlightBlock deprecated" message. `tsconfig.json` enforces `noUnusedLocals`.
- **Staging:** stage by explicit path; never `git add -A`; never commit `.superpowers/` or `.playwright-mcp/`.

## Review Focus

1. **Unmeasured container (width 0, no `ResizeObserver`, hidden ancestor):** every view renders the wide layout and does not throw (pinned in Task 1).
2. **Filter removes the selected project, or matches nothing:** Projects falls back to the first remaining project; zero matches shows the empty state with a working "Clear filters", never an empty split pane; clearing the filter keeps a valid selection (pinned in Task 2).
3. **Peek rows:** opening a row closes the open one; a row can close to leave none open; focus stays on the toggled button; the closed peek is not in the DOM (pinned in Tasks 2, 4 and 5).
4. **Resize from wide to narrow while the user types in Contact:** typed `_name`, `_email` and `_message` values survive because the `<form>` is not remounted (pinned in Task 5).
5. **Status Bar count:** `shown / total projects` appears only on the `projects.tsx` tab, follows the filter, and disappears on other tabs (pinned in Task 3).

---

## File Map

- **Create:** `src/hooks/useContainerNarrow.ts`, `src/test/containerWidth.ts`, `src/components/project/projectDisplay.ts`, `src/components/project/ProjectSummary.tsx`, `src/components/project/ProjectSummary.css`, `src/components/project/ProjectsSplit.tsx`, `src/components/project/ProjectsSplit.css`, `src/components/project/ProjectsPeekList.tsx`, `src/components/project/ProjectsPeekList.css`, `src/components/aboutMe/AboutMeCard.tsx`, `src/components/contactForm/ContactPreview.tsx`, `src/components/contactForm/ContactQuickActions.tsx`, `src/__tests__/useContainerNarrow.test.tsx`, `src/__tests__/projectDisplay.test.ts`
- **Modify:** `src/constants/portfolio.constant.ts`, `src/constants/constants.tsx`, `src/components/project/Project.tsx`, `src/components/project/Project.css`, `src/components/mainSection/MainSection.tsx`, `src/components/footer/Footer.tsx`, `src/App.tsx`, `src/components/aboutMe/AboutMe.tsx`, `src/components/aboutMe/AboutMe.css`, `src/components/contactForm/ContactForm.tsx`, `src/components/contactForm/ContactForm.css`, `DESIGN.md`, `src/__tests__/ProjectView.test.tsx`, `src/__tests__/workspaceState.test.tsx`, `src/__tests__/WelcomeAndAbout.test.tsx`, `src/__tests__/ContactForm.test.tsx`
- **Delete:** `src/components/projectCard/ProjectCard.tsx`, `src/components/projectCard/ProjectCard.css`

---

### Task 1: Container-width hook and test helper

**Files:**
- Create: `src/hooks/useContainerNarrow.ts`, `src/test/containerWidth.ts`, `src/__tests__/useContainerNarrow.test.tsx`
- Modify: `src/constants/portfolio.constant.ts`, `src/constants/constants.tsx`

**Interfaces:**
- Produces:
  - `export const CONTAINER_NARROW_MAX_WIDTH = 720;` in `portfolio.constant.ts`, re-exported by `constants.tsx`.
  - `useContainerNarrow<T extends HTMLElement = HTMLDivElement>(): { ref: RefObject<T>; isNarrow: boolean }`. It measures `ref.current.getBoundingClientRect().width` in a layout effect before paint, and again from a `ResizeObserver` callback. `isNarrow = width > 0 && width <= CONTAINER_NARROW_MAX_WIDTH`. It does nothing when `ResizeObserver` is undefined, and it disconnects on unmount.
  - `installContainerWidth(initialWidth?: number): { setWidth(width: number): void; restore(): void }` in `src/test/containerWidth.ts`. It replaces `HTMLElement.prototype.getBoundingClientRect` (returns `width` as set) and the global `ResizeObserver` (a fake that keeps its callbacks). `setWidth` stores the width and runs every fake callback inside `act`. `restore` puts the originals back. Default initial width is `0`.

- [ ] **Step 1: Write the failing tests in `src/__tests__/useContainerNarrow.test.tsx`**

A probe component renders `<div ref={ref} data-testid="probe" data-layout={isNarrow ? "narrow" : "wide"} />`. Tests:

```tsx
it("treats an unmeasured container (width 0) as wide", () => {
  const dom = installContainerWidth(0);
  render(<Probe />);
  expect(screen.getByTestId("probe")).toHaveAttribute("data-layout", "wide");
  dom.restore();
});
it.each([[500, "narrow"], [720, "narrow"], [721, "wide"], [1200, "wide"]])(
  "width %i is %s on mount", /* install width, render, assert data-layout */);
it("flips when the container is resized", () => {
  const dom = installContainerWidth(900);
  render(<Probe />);
  dom.setWidth(500);
  expect(screen.getByTestId("probe")).toHaveAttribute("data-layout", "narrow");
  dom.setWidth(900);
  expect(screen.getByTestId("probe")).toHaveAttribute("data-layout", "wide");
  dom.restore();
});
it("does not throw and stays wide when ResizeObserver is missing", () => { /* delete globalThis.ResizeObserver; render; wide */ });
it("disconnects the observer on unmount", () => { /* fake exposes disconnect spy; unmount; expect called */ });
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- src/__tests__/useContainerNarrow.test.tsx`
Expected: FAIL (modules do not exist).

- [ ] **Step 3: Implement the constant, the hook and the helper**

Add the constant next to `NARROW_VIEWPORT_MAX_WIDTH` with a one-line comment that this one is the content-pane width, not the window width. Add the re-export in `constants.tsx`. Write the hook and helper to the signatures above.

- [ ] **Step 4: Run tests, lint and build**

Run: `npm test && npm run lint && npm run build`
Expected: PASS; existing suites unchanged (width defaults to 0 in jsdom, so nothing flips yet).

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useContainerNarrow.ts src/test/containerWidth.ts src/__tests__/useContainerNarrow.test.tsx src/constants/portfolio.constant.ts src/constants/constants.tsx
git commit -m "feat(layout): add useContainerNarrow hook and container width test helper"
```

---

### Task 2: Projects — split pane (wide) and peek list (narrow)

**Files:**
- Create: `src/components/project/projectDisplay.ts`, `ProjectSummary.tsx`, `ProjectSummary.css`, `ProjectsSplit.tsx`, `ProjectsSplit.css`, `ProjectsPeekList.tsx`, `ProjectsPeekList.css`, `src/__tests__/projectDisplay.test.ts`
- Modify: `src/components/project/Project.tsx`, `Project.css`, `src/constants/portfolio.constant.ts`, `src/__tests__/ProjectView.test.tsx`
- Delete: `src/components/projectCard/ProjectCard.tsx`, `src/components/projectCard/ProjectCard.css`

**Interfaces:**
- Consumes: `useContainerNarrow` (Task 1), `projectList`, `PROJECTS_COPY` from `src/constants/constants`.
- Produces:
  - `projectDisplay.ts`: `toDisplayName(projectName: string): string` (drops one leading `_`), `toFileName(projectName: string): string` (`"_Password Generator"` → `"password-generator.tsx"`), `toIdentifier(projectName: string): string` (`"_Issue-tracker"` → `"issueTracker"`), `liveHost(url: string): string` (host of the URL, or the input when it does not parse).
  - `type ProjectItem = (typeof projectList)[number]`.
  - `ProjectSummary({ project: ProjectItem; headingLevel: 2 | 3 })`: heading, description, tag list (first tag `--accent-wash`), and the `Live Demo` / `Source` links with `rel="noopener noreferrer"` and the existing `PROJECTS_COPY` aria helpers.
  - `ProjectsSplit({ projects: ProjectItem[] })`: nav list of file-name buttons (`aria-current="true"` on the selected one) and a detail article: breadcrumb `projects / <file>`, browser frame (3 dots from `--dot-*` tokens, address bar showing `liveHost`, screenshot 16:9 with `max-height: 44vh`, `object-fit: cover; object-position: top center`), two thumbnail buttons (`aria-pressed`) that switch front/back, `ProjectSummary` (level 2), and the `export const <identifier> = { stack: [...], live: "<host>" };` snippet with line numbers and `--syntax-*` tokens. Selected project is held by name; if that name is not in `projects`, the first project is shown.
  - `ProjectsPeekList({ projects: ProjectItem[] })`: `<ul>` of rows. Each row is a `<button aria-expanded aria-controls>` with chevron, file name, one-line description and up to 3 tags plus `+n`. Only the open row renders its peek (`role="region"`, `aria-label` = display name): `ProjectSummary` (level 3) first, then both screenshots. The first project is open at start; clicking the open row closes it.
  - `Project.tsx` keeps `ProjectProps = { myProjects; activeFilters?; onClearFilters? }`. Its root is `<div ref={ref} className="project-view" data-layout={...}>` and it holds the existing empty state, `ProjectsSplit` when wide, and `ProjectsPeekList` when narrow.
  - New `PROJECTS_COPY` keys (names are yours; every string in the prototype that is user-facing or aria moves here), including the list label `"Projects"`, the list title `"projects/"`, the breadcrumb root `"projects"`, and helpers for the thumbnail label and the peek region.

- [ ] **Step 1: Write failing tests**

`projectDisplay.test.ts`: the four helpers with the examples above plus `liveHost("https://www.shopandgo.online/") === "www.shopandgo.online"` and `liveHost("not a url") === "not a url"`.

`ProjectView.test.tsx` (keep the intent of the existing five tests; update only what the new layout changes). Render `<MainSection />`, open Projects with the Welcome button. Add:

```tsx
it("wide: lists 10 files, shows one detail, and switches the selection", async () => {
  /* installContainerWidth(1000); open Projects */
  expect(screen.getAllByRole("button", { name: /\.tsx$/ })).toHaveLength(10);   // list items only
  await user.click(screen.getByRole("button", { name: "weather-app.tsx" }));
  expect(screen.getByRole("button", { name: "weather-app.tsx" })).toHaveAttribute("aria-current", "true");
  expect(screen.getAllByRole("link", { name: /live demo/i })).toHaveLength(1);
});
it("wide: a filter that removes the selected project falls back to the first remaining one", async () => { /* select weather-app, tick a tag it lacks, expect first remaining file aria-current */ });
it("narrow: first row is open; opening another closes it; the same row closes", async () => {
  /* installContainerWidth(500) */
  const rows = screen.getAllByRole("button", { expanded: true });  // exactly one
  /* click row 2 -> row 1 aria-expanded false, row 2 true; click row 2 -> none expanded */
  expect(screen.queryAllByRole("link", { name: /live demo/i })).toHaveLength(0);   // closed peek not in DOM
});
it("narrow: resizing from wide keeps the selected project open", async () => { /* select a project wide, setWidth(500), that row aria-expanded true */ });
```

The disjoint-tag test, the sidebar "Clear" test and the "techList is not mutated" test stay and must pass in both widths; the old "10 live links after Clear filters" assertion becomes "10 file buttons".

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- src/__tests__/projectDisplay.test.ts src/__tests__/ProjectView.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement the components, copy and CSS; delete `ProjectCard`**

Follow the signatures above. CSS: `ProjectsSplit` is a two-column grid (`minmax(200px, 260px) minmax(0, 1fr)`), the list pane and the detail pane scroll on their own; `ProjectsPeekList` follows the prototype (open row `--accent-wash`, peek `--bg-sidebar` with an inset 2px `--accent-fill` edge, text before screenshots, screenshots stack at `data-layout="narrow"`). Rows and list buttons are at least 44px high when `data-layout="narrow"`. The chevron rotation and the background change run only under `prefers-reduced-motion: no-preference`. `Project.css` keeps only `.project-view` (height 100%) and the empty-state rules.

- [ ] **Step 4: Run tests, lint and build**

Run: `npm test && npm run lint && npm run build`
Expected: PASS.

- [ ] **Step 5: Look at it in a browser**

Run `npm run dev -- --port 5181 --strictPort` in the background, open Projects at 1440x900 and 390x844 in light and dark, and with the sidebar open at 1024. Fix visible defects (crop, chip wrap, overflow at 320). Stop the server you started.

- [ ] **Step 6: Commit**

```bash
git add src/components/project/ src/constants/portfolio.constant.ts src/__tests__/projectDisplay.test.ts src/__tests__/ProjectView.test.tsx
git rm src/components/projectCard/ProjectCard.tsx src/components/projectCard/ProjectCard.css
git commit -m "feat(projects): split-pane preview on wide panes and peek list on narrow panes"
```

---

### Task 3: Status Bar project count

**Files:**
- Modify: `src/constants/portfolio.constant.ts`, `src/components/mainSection/MainSection.tsx`, `src/components/footer/Footer.tsx`, `src/App.tsx`, `src/__tests__/workspaceState.test.tsx`, `src/__tests__/useTheme.test.tsx`

**Interfaces:**
- Produces:
  - `export type ProjectCounts = { shown: number; total: number };` in `portfolio.constant.ts` (re-exported as a type).
  - `IDE_CHROME_COPY.projectCountLabel: (shown: number, total: number) => string` returning `` `${shown} / ${total} projects` ``.
  - `MainSectionProps.onVisibleProjectsChange?: (counts: ProjectCounts) => void`, called from an effect keyed on `myProjects.length` and the callback; `total` is `projectList.length`.
  - `Footer` prop `projectCounts?: ProjectCounts`. The label shows only when `activeFileKey === "projects"` and `projectCounts` is given.
  - `App` holds `useState<ProjectCounts>({ shown: projectList.length, total: projectList.length })` and passes the setter and the value.

- [ ] **Step 1: Write failing tests**

In `workspaceState.test.tsx`: render `<MainSection onVisibleProjectsChange={spy} />`, open Projects, expect the last call `{ shown: 10, total: 10 }`; tick `MongoDB` in the filter, expect `{ shown: <n>, total: 10 }` with `n < 10`. In `useTheme.test.tsx` (it already renders `Footer`): `projectCounts={{shown: 3, total: 10}}` with `activeFileKey="projects"` shows `3 / 10 projects`; with `activeFileKey="about-me"` it does not; without the prop it does not.

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- src/__tests__/workspaceState.test.tsx src/__tests__/useTheme.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement the prop, the label, the footer text and the `App` wiring**

The label sits in the left cluster after the git branch item, `Fira Code`, same style as the other status items.

- [ ] **Step 4: Run tests, lint and build**

Run: `npm test && npm run lint && npm run build`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/constants/portfolio.constant.ts src/components/mainSection/MainSection.tsx src/components/footer/Footer.tsx src/App.tsx src/__tests__/workspaceState.test.tsx src/__tests__/useTheme.test.tsx
git commit -m "feat(chrome): show visible project count in the status bar"
```

---

### Task 4: About Me — sticky identity column (wide) and peek cards (narrow)

**Files:**
- Create: `src/components/aboutMe/AboutMeCard.tsx`
- Modify: `src/components/aboutMe/AboutMe.tsx`, `src/components/aboutMe/AboutMe.css`, `src/__tests__/WelcomeAndAbout.test.tsx`

**Interfaces:**
- Consumes: `useContainerNarrow`, `ABOUT_ME_META`, `ABOUT_ME_SECTIONS`, `CV_PATH`.
- Produces: `AboutMeCard({ section: AboutMeSection; collapsible: boolean })`. Not collapsible: the current card (heading, period, summary, highlights). Collapsible: heading, period and summary always shown; the heading holds a `<button aria-expanded aria-controls>` named by the heading text (chevron icon `aria-hidden`); the highlights `<ul>` renders only when expanded; all closed at start.
- `AboutMe` root: `<article ref className="about-me" data-layout>`. Wide: grid `minmax(240px, 300px) minmax(0, 1fr)`, max width 1120, the identity block (`<h1>`, intro, "Core stack" section with badges, CV link) `position: sticky; top: 24px; align-self: start`, cards on the right. Narrow: one column, identity block first with the badges wrapping, then the collapsible cards. One `<h1>` in both layouts.

- [ ] **Step 1: Write failing tests** (add to `WelcomeAndAbout.test.tsx`; the existing two tests keep passing)

```tsx
it("narrow: highlights stay closed until the card button opens them", async () => {
  installContainerWidth(500);
  render(<AboutMe />);
  expect(screen.queryByText("GPA: 3.02")).not.toBeInTheDocument();
  const toggle = screen.getByRole("button", { name: /HUTECH/i });
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  await user.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("GPA: 3.02")).toBeInTheDocument();
  await user.click(toggle);
  expect(screen.queryByText("GPA: 3.02")).not.toBeInTheDocument();
});
it("wide: shows every highlight and has no card toggle buttons", () => { /* installContainerWidth(1000); GPA visible; queryAllByRole("button") length 0 */ });
it("both layouts keep one h1, the stack badges and the CV link", () => { /* it.each wide/narrow */ });
```

- [ ] **Step 2: Run to verify it fails** — `npm test -- src/__tests__/WelcomeAndAbout.test.tsx`; expected FAIL.
- [ ] **Step 3: Implement `AboutMeCard`, the `AboutMe` layout and the CSS** (keep existing tokens and entrance animation behind `prefers-reduced-motion: no-preference`; the CV link and toggle buttons are at least 44px high).
- [ ] **Step 4: Run** — `npm test && npm run lint && npm run build`; expected PASS.
- [ ] **Step 5: Look at it in a browser** at 1440x900, 1024 with the sidebar open, 390x844 and 320, light and dark; fix visible defects. Stop any server you started.
- [ ] **Step 6: Commit**

```bash
git add src/components/aboutMe/ src/__tests__/WelcomeAndAbout.test.tsx
git commit -m "feat(about): sticky identity column on wide panes and peek cards on narrow panes"
```

---

### Task 5: Contact — sticky preview (wide), quick actions and peek preview (narrow)

**Files:**
- Create: `src/components/contactForm/ContactPreview.tsx`, `src/components/contactForm/ContactQuickActions.tsx`
- Modify: `src/components/contactForm/ContactForm.tsx`, `ContactForm.css`, `src/constants/portfolio.constant.ts`, `src/__tests__/ContactForm.test.tsx`

**Interfaces:**
- Consumes: `useContainerNarrow`, `CONTACT_INFO`, `CONTACT_FORM_COPY`, `buildContactPreviewCode`.
- Produces:
  - New `CONTACT_FORM_COPY` keys: `previewFileName: "message.ts"`, `quickActionsAriaLabel: "Quick contact"`, and any aria string the new components need.
  - `ContactPreview({ code: string; collapsible: boolean })`: a header with `previewFileName` and the existing `Highlight` block. Not collapsible: the block always shows in full. Collapsible: the header is a `<button aria-expanded aria-controls>`; the region shows 3 lines (clamped, bottom fade with `--bg-elevated`) when closed and all lines when open; closed at start. The `Highlight` stays mounted in both states.
  - `ContactQuickActions()`: `<nav aria-label>` with two links at least 44px high, `mailto:${CONTACT_INFO.email}` (`FiMail`) and `CONTACT_INFO.phoneHref` (`FiPhone`), each showing the address or number.
  - `ContactForm` root: `<div ref className="contact-form" data-layout>`. Wide: two columns; the right column holds `<ContactPreview collapsible={false} />` with `position: sticky; top: 24px`. Narrow: one column with `<ContactQuickActions />` on top, then the form with `<ContactPreview collapsible />` placed just before the submit button. The `<form>` stays at the same place in the tree in both layouts (conditional siblings only), so it is never remounted. Status, error and success behavior stay as they are.

- [ ] **Step 1: Write failing tests** (add to `ContactForm.test.tsx`; existing tests pass unchanged)

```tsx
it("narrow: shows quick contact links and a collapsed preview that the toggle opens", async () => {
  installContainerWidth(500);
  render(<ContactForm />);
  expect(screen.getByRole("link", { name: /duynhannguyenn@gmail\.com/ })).toHaveAttribute("href", "mailto:duynhannguyenn@gmail.com");
  expect(screen.getByRole("link", { name: /905 862 741/ })).toHaveAttribute("href", "tel:+84905862741");
  const toggle = screen.getByRole("button", { name: /message\.ts/ });
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  await user.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
});
it("wide: has no quick links and no preview toggle; the preview shows message.ts", () => { /* installContainerWidth(1000) */ });
it("keeps typed values when the layout changes from wide to narrow", async () => {
  const dom = installContainerWidth(1000);
  render(<ContactForm />);
  await user.type(screen.getByLabelText(/_name/i), "Recruiter");
  await user.type(screen.getByLabelText(/_message/i), "Hello");
  dom.setWidth(500);
  expect(screen.getByLabelText(/_name/i)).toHaveValue("Recruiter");
  expect(screen.getByLabelText(/_message/i)).toHaveValue("Hello");
});
```

- [ ] **Step 2: Run to verify it fails** — `npm test -- src/__tests__/ContactForm.test.tsx`; expected FAIL.
- [ ] **Step 3: Implement the two components, the `ContactForm` structure, the copy and the CSS.** Remove the old `@media (max-width: 860px)` switch in `ContactForm.css`; the layout now follows `data-layout`.
- [ ] **Step 4: Run** — `npm test && npm run lint && npm run build`; expected PASS.
- [ ] **Step 5: Look at it in a browser** at 1440x900, 1024 with the sidebar open, 390x844 and 320, light and dark, including an error and a success send (stub the request in the browser if needed); fix visible defects. Stop any server you started.
- [ ] **Step 6: Commit**

```bash
git add src/components/contactForm/ src/constants/portfolio.constant.ts src/__tests__/ContactForm.test.tsx
git commit -m "feat(contact): sticky preview on wide panes and quick actions with peek preview on narrow panes"
```

---

### Task 6: Document the rule and run the full responsive pass

**Files:**
- Modify: `DESIGN.md`

- [ ] **Step 1: Add a "Responsive layout" paragraph to `DESIGN.md`** stating the container-width rule (`720`), the wide/narrow structure of the three views, and that the sidebar drawer keeps the separate `768` window breakpoint. Keep the frontmatter valid.
- [ ] **Step 2: Grep for leftovers.** Run: `rg "project-wrap|ProjectCard|max-width: 860px" src` — expected no match in application code.
- [ ] **Step 3: Run** `npm test && npm run lint && npm run build` — expected PASS.
- [ ] **Step 4: Browser pass.** For each of Projects, About Me and Contact at 1440x900, 1024x768 (sidebar open and closed), 820x1180, 390x844 and 320x640, in light and dark: no horizontal scroll, nothing overlapping, every target at least 44px high on narrow, no clipped focus ring. Record the result in the task report.
- [ ] **Step 5: Commit**

```bash
git add DESIGN.md
git commit -m "docs(design): document container-width responsive layout"
```
