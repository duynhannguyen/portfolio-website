# Work Experience Tab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `work-experience.tsx` IDE tab under `EXPLORER -> bio/` (directly below `about-me.md`, with a quick-open action inside `AboutMe`) presenting Nguyen Duy Nhan's four UniqTech company projects in a sticky-rail + vertical-timeline layout, and rewrite `about-me.md` copy (`ABOUT_ME_META` & `ABOUT_ME_SECTIONS`) in the same plain, everyday, humanized English matching his current CV positioning.

**Architecture:** Extend centralized workspace & content constants (`portfolio.constant.ts` / `constants.tsx`) with `"work-experience"` tab metadata and structured role/project records, build `WorkExperience` and `WorkExperienceCard` mirroring `AboutMe`'s container-measured responsive design (`useContainerNarrow` at `720px` + `Collapse` on narrow panes + `Companion`), and wire tab creation and quick-open navigation in `MainSection.tsx` and `AboutMe.tsx`.

**Tech Stack:** React 18, TypeScript 5, Vite, plain CSS with Cousins Coastal custom properties (`tokens.css`, `chips.css`), `react-icons` (`fi`), Vitest + React Testing Library + `@testing-library/user-event`.

**Spec:** `docs/superpowers/specs/2026-12-23-work-experience-tab-design.md`

## Global Constraints

- Centralize all copy, labels, tech names, jump items, and role/project records in `src/constants/portfolio.constant.ts` (re-exported via `src/constants/constants.tsx`); do not hardcode configuration or prose strings inline inside UI components.
- Do not add company-only technologies to `UNSORTED_TECH_LIST` in `src/constants/constants.tsx`; `techList` drives `projects.tsx` filter checkboxes and every entry in `techList` must match at least one item in `projectList`.
- Obey `DESIGN.md` Surface-vs-Ink Accent Rule: never place raw `#85CED1` text on light surfaces; use `var(--accent-text)` for accent text/subtitles/markers and pair `var(--accent-fill)` buttons with `var(--accent-on-fill)`.
- Obey `DESIGN.md` Chrome-vs-Canvas Font Split: `var(--font-sans)` (`Figtree`) for headings, summaries, and bullet prose; `var(--font-mono)` (`Fira Code`) strictly for IDE chrome, role date eyebrows, and `.chip` technology tags.
- Switch wide/narrow layout strictly via `useContainerNarrow` (`0 < width <= 720` -> `data-layout="narrow"`, otherwise `data-layout="wide"`); do not use `@media` or `@container` width queries to switch view layout.
- Keep zero overlap with bullets printed on `CV.pdf`, zero commit/LOC counts, zero internal repo identifiers, and zero AI buzzwords/em-dashes/curly quotes (`humanizer` rules).

## Review Focus

1. **Unmeasured / zero-width / missing-`ResizeObserver` container:** Rendering `<WorkExperience />` when container width is unmeasured, `0`, or when `ResizeObserver` is absent must fall back to `data-layout="wide"`, render all project bullets open, and throw no errors (pinned in Task 2: `layoutFallback.test.tsx` and `WorkExperience.test.tsx`).
2. **Jumping to a collapsed project card on a narrow (`<= 720px`) pane + duplicate `"3rb.io"` titles:** Clicking a `"Jump to project"` button while `data-layout="narrow"` must automatically expand that card's `<Collapse>` body so the visitor does not scroll to a closed header, and the two `"3rb.io"` cards (Software Developer vs. Intern) must carry distinct DOM IDs (`work-exp-3rb-dev` vs. `work-exp-3rb-intern`) so ARIA relationships and jump targets never collide (pinned in Task 2: `WorkExperience.test.tsx`).
3. **`projects.tsx` stack-filter invariant (`techList` vs. `TECH_NAMES`):** Adding company stack names (`Rust`, `Unity 6`, `Go`, `Vue`, `TypeORM`, `MySQL`, `Xsolla`, etc.) to `TECH_NAMES` must not add 0-match checkboxes to `techList` (pinned in Task 1: `constants.test.ts`).
4. **Explorer WAI-ARIA tree counts & keyboard `End` navigation:** Adding `work-experience.tsx` as the second child of `bio/` changes `aria-setsize` from `"1"` to `"2"` and moves keyboard `{End}` focus to `work-experience.tsx` (pinned in Task 1: `ExplorerTree.test.tsx`).
5. **Standalone `<AboutMe />` compatibility & narrow drawer suppression on quick-open:** Standalone `<AboutMe />` (without `onOpenWorkExperience`) must keep rendering zero buttons in wide layout so existing tests stay green, while clicking `"Work Experience"` inside `MainSection` must focus/open a single `work-experience.tsx` tab without opening the overlay sidebar drawer on narrow viewports (`<= 768px`) (pinned in Task 3: `WelcomeAndAbout.test.tsx` and `workspaceState.test.tsx`).

---

### Task 1: Workspace Metadata, `AboutMe` Copy Rewrite & Work Experience Constants

**Files:**
- Modify: `src/constants/portfolio.constant.ts`
- Modify: `src/constants/constants.tsx`
- Modify: `src/components/mainSection/MainSection.tsx`
- Test: `src/__tests__/constants.test.ts`
- Test: `src/__tests__/ExplorerTree.test.tsx`
- Test: `src/__tests__/WelcomeAndAbout.test.tsx`

**Interfaces:**
- Consumes: existing `WORKSPACE_FILES`, `TECH_NAMES`, `ABOUT_ME_META`, `fileList`.
- Produces:
  - `TabFileKey`: `"welcome" | "about-me" | "work-experience" | "projects" | "contact"`
  - `WORKSPACE_FILES["work-experience"]`: `{ key: "work-experience", filename: "work-experience.tsx", language: "TSX", sidebarSection: "Personal info" }`
  - `fileList[0].children[1]`: `{ title: "work-experience.tsx", key: "work-experience", isActive: false }`
  - `ABOUT_ME_META.workExperienceButtonLabel`: `"Work Experience"`
  - Types: `WorkExperienceProject`, `WorkExperienceChapter`, `WorkExperienceJumpItem`
  - Constants: `WORK_EXPERIENCE_META`, `WORK_EXPERIENCE_JUMP_ITEMS`, `WORK_EXPERIENCE_CHAPTERS` (defined in `portfolio.constant.ts`, re-exported from `constants.tsx`)

- [ ] **Step 1: Update and add failing tests in `src/__tests__/constants.test.ts` and `src/__tests__/ExplorerTree.test.tsx`**

In `src/__tests__/constants.test.ts`, import `WORK_EXPERIENCE_CHAPTERS`, `WORK_EXPERIENCE_JUMP_ITEMS`, `WORK_EXPERIENCE_META` from `../constants/constants`, update the `fileList` titles assertion to `["about-me.md", "work-experience.tsx"]`, assert `WORKSPACE_FILES["work-experience"]`, and add a test block verifying the work-experience data invariants:

```ts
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
```

In `src/__tests__/ExplorerTree.test.tsx`, add `const workExpRow = () => screen.getByRole("treeitem", { name: "work-experience.tsx" });`, update `aria-setsize` on `fileRow()` (`about-me.md`) to `"2"`, assert `workExpRow()` has `aria-level="2"`, `aria-setsize="2"`, `aria-posinset="2"`, and update the keyboard `ArrowDown` / `End` expectations so `ArrowDown` from `about-me.md` and `End` focus `workExpRow()`.

In `src/__tests__/WelcomeAndAbout.test.tsx`, update the `AboutMe` copy test (`"displays consolidated HUTECH education..."`) to assert the rewritten humanized copy (`"Nearly 2 Years Experience"`, `/MindX/i`, `/HUTECH/i`, `"GPA: 3.02"`) instead of `/1\+ year experience/i`.

- [ ] **Step 2: Run Vitest on the three test files to verify failure**

Run: `npx vitest run src/__tests__/constants.test.ts src/__tests__/ExplorerTree.test.tsx src/__tests__/WelcomeAndAbout.test.tsx`
Expected: FAIL (`WORK_EXPERIENCE_CHAPTERS` undefined / `work-experience.tsx` missing from `fileList` / `Nearly 2 Years Experience` missing).

- [ ] **Step 3: Implement workspace metadata, `TECH_NAMES` additions, `AboutMe` copy rewrite, and work-experience constants in `src/constants/portfolio.constant.ts` and `src/constants/constants.tsx`**

In `src/constants/portfolio.constant.ts`:
1. Add `"work-experience"` to `TabFileKey` and `WORKSPACE_FILES`.
2. Rewrite `ABOUT_ME_META` (including `workExperienceButtonLabel: "Work Experience"`) and `ABOUT_ME_SECTIONS` using the exact approved plain-English copy in `docs/superpowers/specs/2026-12-23-work-experience-tab-design.md` Section 5.4 (keeping `id: "hutech-education"` on the HUTECH section).
3. Extend `TECH_NAMES` with exact vendor display names used by the four company projects (`nextjs15: "Next.js 15"`, `nextjsSsrIsr: "Next.js (SSR/ISR)"`, `react19: "React 19"`, `react18: "React 18"`, `postgres17: "PostgreSQL 17"`, `supabase: "Supabase"`, `rust: "Rust"`, `zustand: "Zustand"`, `reactHookForm: "React Hook Form"`, `zod: "Zod"`, `capacitor: "Capacitor"`, `jest: "Jest"`, `cypress: "Cypress"`, `playwright: "Playwright"`, `passport: "Passport"`, `casl: "CASL"`, `nextI18next: "next-i18next"`, `typeorm: "TypeORM"`, `mysql: "MySQL"`, `php: "PHP"`, `xsolla: "Xsolla"`, `unity6: "Unity 6"`, `csharp: "C#"`, `lua: "Lua"`, `java: "Java"`, `netty: "Netty"`, `redis: "Redis"`, `protobuf: "Protobuf"`, `go: "Go"`, `vue: "Vue"`, `docker: "Docker"`).
4. Define `WorkExperienceProject`, `WorkExperienceChapter`, `WorkExperienceJumpItem`, `WORK_EXPERIENCE_META`, `WORK_EXPERIENCE_JUMP_ITEMS`, and `WORK_EXPERIENCE_CHAPTERS` using the exact approved copy in `docs/superpowers/specs/2026-12-23-work-experience-tab-design.md` Section 5.3.

In `src/constants/constants.tsx`:
1. Re-export `WORK_EXPERIENCE_CHAPTERS`, `WORK_EXPERIENCE_JUMP_ITEMS`, `WORK_EXPERIENCE_META`, `WorkExperienceChapter`, `WorkExperienceJumpItem`, and `WorkExperienceProject` (do NOT modify `UNSORTED_TECH_LIST`).
2. Append `{ title: "work-experience.tsx", key: "work-experience", isActive: false }` to `fileList[0].children` right after `about-me.md`.

In `src/components/mainSection/MainSection.tsx`:
Add `case "work-experience": return { key: fileKey, title: filename, isActive: true };` to `createWorkspaceTab` so `OpenableFileKey` stays exhaustive under `tsc` until Task 3 wires `<WorkExperience />`.

- [ ] **Step 4: Run Vitest on the full suite to verify everything passes**

Run: `npm test`
Expected: PASS across all 20 test files.

- [ ] **Step 5: Commit Task 1**

```bash
git add src/constants/portfolio.constant.ts src/constants/constants.tsx src/components/mainSection/MainSection.tsx src/__tests__/constants.test.ts src/__tests__/ExplorerTree.test.tsx src/__tests__/WelcomeAndAbout.test.tsx
git commit -m "feat(constants): add work-experience data and rewrite about-me copy"
```

---

### Task 2: `WorkExperience` & `WorkExperienceCard` Components and Responsive Styles

**Files:**
- Create: `src/components/workExperience/WorkExperienceCard.tsx`
- Create: `src/components/workExperience/WorkExperience.tsx`
- Create: `src/components/workExperience/WorkExperience.css`
- Create: `src/__tests__/WorkExperience.test.tsx`
- Modify: `src/__tests__/layoutFallback.test.tsx`

**Interfaces:**
- Consumes (from Task 1): `CV_PATH`, `WORK_EXPERIENCE_CHAPTERS`, `WORK_EXPERIENCE_JUMP_ITEMS`, `WORK_EXPERIENCE_META`, `WorkExperienceProject` from `../../constants/constants`; `useContainerNarrow` from `../../hooks/useContainerNarrow`; `Collapse` from `../collapse/Collapse`; `Companion` from `../companion/Companion`; `useInterest` from `../companion/useInterest`.
- Produces:
  - `WorkExperienceCard` (`(props: WorkExperienceCardProps) => JSX.Element`) in `src/components/workExperience/WorkExperienceCard.tsx`
  - `WorkExperience` (`() => JSX.Element`, default export) in `src/components/workExperience/WorkExperience.tsx`

- [ ] **Step 1: Write failing tests in `src/__tests__/WorkExperience.test.tsx` and `src/__tests__/layoutFallback.test.tsx`**

In `src/__tests__/layoutFallback.test.tsx`, import `WorkExperience` from `../components/workExperience/WorkExperience` and add `["Work Experience", () => <WorkExperience />, ".work-experience"]` to `views`.

Create `src/__tests__/WorkExperience.test.tsx` covering:
1. **Wide layout (`1000px`):** `data-layout="wide"`, single `<h1>` (`"Work Experience"`), `UniqTech` company summary with both roles (`Software Developer` and `Full-Stack Developer Intern`), all 5 project cards (`work-exp-opp`, `work-exp-spacetime`, `work-exp-yuzunihon`, `work-exp-3rb-dev`, `work-exp-3rb-intern`) visible with their bullets and lead chips, zero `.work-exp-card-toggle` buttons, and `Download CV.pdf` link pointing to `CV_PATH`.
2. **Narrow layout (`500px`):** `data-layout="narrow"`, first card (`On Pitch Performance (OPP)`) starts open (`aria-expanded="true"`), remaining cards start collapsed (`aria-expanded="false"`, bullets absent from DOM); clicking a card toggle expands and collapses its body through `Collapse` (becoming `inert` and `aria-hidden="true"` while animating out, then leaving DOM).
3. **Narrow jump-to-project auto-expand (Review Focus #2):** At `500px` width, `Spacetime` bullets are initially not in the DOM; clicking the `"Spacetime"` button inside `<nav aria-label="Jump to project">` expands `work-exp-spacetime` (`aria-expanded="true"`), renders its bullets, marks `"Spacetime"` active (`aria-current="location"` or `data-active="true"`), and invokes `scrollIntoView` if defined on the target element.
4. **Distinct `"3rb.io"` card IDs (Review Focus #2):** Both `"3rb.io"` cards exist with distinct IDs `#work-exp-3rb-dev` and `#work-exp-3rb-intern`, and clicking `"3rb.io"` in `"Jump to project"` targets `#work-exp-3rb-dev`.

- [ ] **Step 2: Run Vitest to verify failure**

Run: `npx vitest run src/__tests__/WorkExperience.test.tsx src/__tests__/layoutFallback.test.tsx`
Expected: FAIL (`Cannot find module '../components/workExperience/WorkExperience'`).

- [ ] **Step 3: Implement `WorkExperienceCard.tsx`, `WorkExperience.tsx`, and `WorkExperience.css`**

1. **`src/components/workExperience/WorkExperienceCard.tsx`:**
   - Render `<section id={project.anchorId} className={`work-exp-card${project.isInternMilestone ? " work-exp-card--intern" : ""}`} aria-labelledby={headingId} data-open={collapsible ? isOpen : undefined}>`.
   - `headingId = `${project.anchorId}-heading``, `bodyId = useId()`.
   - When `collapsible` is `true`, wrap `project.title` inside `<h3>` with `<button type="button" className="work-exp-card-toggle" aria-expanded={isOpen} aria-controls={isOpen ? bodyId : undefined} onClick={onToggle}><FiChevronRight className="work-exp-card-chevron" aria-hidden="true" /><span>{project.title}</span></button>`; otherwise render `project.title` directly inside `<h3>`.
   - Render `<p className="work-exp-card-subtitle">{project.subtitle} · {WORK_EXPERIENCE_META.teamSizeLabel(project.teamSize)}</p>`.
   - Build `body` (`id={bodyId}`, `className="work-exp-card-body"`) containing `<ul className="chip-list chip-list--lead" aria-label={WORK_EXPERIENCE_META.techStackAriaLabel(project.title)}>` and `<ul className="work-exp-bullets">`. Render `<Collapse open={isOpen}>{body}</Collapse>` when `collapsible`, else `{body}`.

2. **`src/components/workExperience/WorkExperience.tsx`:**
   - Measure root `<article ref={ref} className="work-experience" data-layout={isNarrow ? "narrow" : "wide"}>` with `useContainerNarrow<HTMLElement>()`.
   - Keep `activeTargetId` state (initial `WORK_EXPERIENCE_JUMP_ITEMS[0].targetId`) and `openIds` state (`ReadonlySet<string>`, initial `new Set([WORK_EXPERIENCE_JUMP_ITEMS[0].targetId])`).
   - `handleJump(targetId: string)`: updates `activeTargetId`, adds `targetId` to `openIds`, and calls `document.getElementById(targetId)?.scrollIntoView?.({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" })`.
   - Render `.work-exp-rail` (sticky on wide layout: header, `.work-exp-company` card with role progression dots from `WORK_EXPERIENCE_CHAPTERS`, `<nav aria-label={WORK_EXPERIENCE_META.jumpNavLabel}>` with `.work-exp-jump-btn` buttons carrying `data-active={activeTargetId === item.targetId}`, and `.work-exp-actions` with `Download CV.pdf` link + `<Companion className="work-exp-companion" mood={isCvInterest ? "wave" : "idle"} />`).
   - Render `.work-exp-timeline` (`aria-label={WORK_EXPERIENCE_META.timelineAriaLabel}`) iterating `WORK_EXPERIENCE_CHAPTERS` (`<h2>` chapter eyebrow + `.work-exp-cards` list of `<WorkExperienceCard>`).

3. **`src/components/workExperience/WorkExperience.css`:**
   - Mirror `AboutMe.css` spacing and tokens (`grid-template-columns: minmax(240px, 300px) minmax(0, 1fr)`, `max-width: 1120px`, `padding: 40px` wide / `24px 16px` narrow, `.work-experience[data-layout="wide"] .work-exp-rail { position: sticky; top: 24px; }`).
   - Vertical `1px solid var(--border-strong)` timeline rail on `.work-exp-timeline` with `8px` circular chapter nodes (`--accent-fill` for current role, hollow `--accent-text` border for intern role) and `.work-exp-card--intern` using `--bg-sidebar` + `1px dashed var(--border-strong)`.
   - All interactive controls (`work-exp-card-toggle`, `work-exp-cv`, narrow `work-exp-jump-btn`) at `min-height: 44px` (`36px` on wide `work-exp-jump-btn`) with `2px solid var(--accent-text)` `:focus-visible` rings, zero drop shadows, and `@media (prefers-reduced-motion: no-preference)` guards on chevron rotation and button active scale.

- [ ] **Step 4: Run Vitest to verify tests pass**

Run: `npx vitest run src/__tests__/WorkExperience.test.tsx src/__tests__/layoutFallback.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit Task 2**

```bash
git add src/components/workExperience/WorkExperienceCard.tsx src/components/workExperience/WorkExperience.tsx src/components/workExperience/WorkExperience.css src/__tests__/WorkExperience.test.tsx src/__tests__/layoutFallback.test.tsx
git commit -m "feat(work-experience): build responsive WorkExperience timeline view"
```

---

### Task 3: Wire `work-experience.tsx` into `MainSection` & Quick Action in `AboutMe`

**Files:**
- Modify: `src/components/aboutMe/AboutMe.tsx`
- Modify: `src/components/aboutMe/AboutMe.css`
- Modify: `src/components/mainSection/MainSection.tsx`
- Test: `src/__tests__/WelcomeAndAbout.test.tsx`
- Test: `src/__tests__/workspaceState.test.tsx`

**Interfaces:**
- Consumes: `WorkExperience` from `../workExperience/WorkExperience` (Task 2); `ABOUT_ME_META.workExperienceButtonLabel` and `"work-experience"` in `OpenableFileKey` (Task 1).
- Produces:
  - `AboutMeProps`: `{ onOpenWorkExperience?: () => void }` on `AboutMe`
  - Full end-to-end tab opening for `"work-experience"` from both `ExplorerTree` and `AboutMe` inside `MainSection`.

- [ ] **Step 1: Write failing integration tests in `src/__tests__/WelcomeAndAbout.test.tsx` and `src/__tests__/workspaceState.test.tsx`**

In `src/__tests__/WelcomeAndAbout.test.tsx`, add:
1. A test verifying `<AboutMe onOpenWorkExperience={fn} />` renders the `"Work Experience"` button and calls `fn` on click, while standalone `<AboutMe />` still renders zero buttons in wide mode.
2. A workspace test rendering `<MainSection />`, opening `About Me`, clicking `"Work Experience"`, verifying the `"work-experience.tsx"` tab opens and becomes `selected: true` displaying `"Additional projects and features I worked on at UniqTech"`, and verifying re-clicking `"Work Experience"` from `about-me.md` focuses the existing tab instead of duplicating it.

In `src/__tests__/workspaceState.test.tsx`, add:
1. Explorer selection test: clicking `Personal info`, then clicking `treeitem` `"work-experience.tsx"` opens `"work-experience.tsx"` tab, reports `"work-experience"` via `onActiveFileChange`, and closes the overlay drawer when `window.matchMedia` reports a narrow viewport (`<= 768px`).
2. Narrow viewport quick-open test: on a narrow viewport, opening `about-me.md` from Welcome and clicking `"Work Experience"` inside `AboutMe` switches to `work-experience.tsx` without opening the sidebar overlay drawer.

- [ ] **Step 2: Run Vitest to verify failure**

Run: `npx vitest run src/__tests__/WelcomeAndAbout.test.tsx src/__tests__/workspaceState.test.tsx`
Expected: FAIL (`Unable to find an accessible element with the role "button" and name /work experience/i` / empty tab panel for `work-experience`).

- [ ] **Step 3: Implement `AboutMe` quick-open button and `MainSection` tab wiring**

1. **`src/components/aboutMe/AboutMe.tsx` & `AboutMe.css`:**
   - Add `export type AboutMeProps = { onOpenWorkExperience?: () => void };` and accept `{ onOpenWorkExperience }: AboutMeProps`.
   - Inside `.about-me-actions` (before the `Download CV.pdf` link or beside it, wrapped cleanly with `flex-wrap: wrap`), render when `onOpenWorkExperience` is defined:
     ```tsx
     {onOpenWorkExperience && (
       <button
         type="button"
         className="about-me-work-exp"
         onClick={onOpenWorkExperience}
       >
         {ABOUT_ME_META.workExperienceButtonLabel}
         <FiArrowRight aria-hidden="true" />
       </button>
     )}
     ```
   - Style `.about-me-work-exp` in `AboutMe.css` following `DESIGN.md` Secondary Button (`display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 20px; border-radius: 8px; border: 1px solid var(--border-strong); background-color: var(--bg-elevated); color: var(--text-primary); font-family: var(--font-sans); font-size: 0.9375rem; font-weight: 600; cursor: pointer;`, hover `background-color: var(--bg-hover)`, `:focus-visible` `2px solid var(--accent-text)` at `2px` offset, active `scale: 0.97` under `prefers-reduced-motion: no-preference`).

2. **`src/components/mainSection/MainSection.tsx`:**
   - Import `WorkExperience` from `../workExperience/WorkExperience`.
   - Pass `onOpenWorkExperience: () => void` into `createWorkspaceTab(fileKey, onOpenWorkExperience)`:
     - `case "about-me"`: `component: <AboutMe onOpenWorkExperience={onOpenWorkExperience} />`
     - `case "work-experience"`: `component: <WorkExperience />`
   - Wire `const handleOpenWorkExperience = () => openWorkspaceFile("work-experience");` so opening from `AboutMe` focuses/opens `work-experience.tsx` and keeps the drawer closed on narrow viewports (`!isNarrowViewport()`).

- [ ] **Step 4: Run full verification suite (tests, linter, TypeScript + production build)**

Run: `npm test && npm run lint && npm run build`
Expected: All test files PASS, ESLint exits 0 with 0 warnings, `tsc && vite build` succeeds cleanly.

- [ ] **Step 5: Commit Task 3**

```bash
git add src/components/aboutMe/AboutMe.tsx src/components/aboutMe/AboutMe.css src/components/mainSection/MainSection.tsx src/__tests__/WelcomeAndAbout.test.tsx src/__tests__/workspaceState.test.tsx
git commit -m "feat(workspace): wire work-experience.tsx tab in Explorer and AboutMe"
```
