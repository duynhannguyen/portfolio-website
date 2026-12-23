# Work Experience Tab (`work-experience.tsx`) — Design Specification

**Date:** 2026-12-23
**Status:** Approved
**Target Workspace:** `D:\portfolio-website`

---

## 1. Intent & Why

Recruiters and engineering managers visiting Nguyen Duy Nhan's IDE portfolio already have one-click access to his one-page resume (`CV.pdf`). However, a single-page CV can only fit 4–5 high-level bullets per role and omits entire production systems he worked on at **UniqTech** (most notably **Spacetime** client & server, the **Rust + PostgreSQL 17** backend migration on **On Pitch Performance**, and deeper feature/reliability work across **Yuzunihon** and **3rb.io**).

Adding `work-experience.tsx` directly below `about-me.md` inside the `bio/` Explorer folder gives evaluators a calm, scannable second page covering the additional production features and systems Nhan built at UniqTech—written in plain, everyday, human English with zero repetition of bullets already on `CV.pdf`.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Place `work-experience.tsx` directly under `about-me.md` in `EXPLORER -> bio/` so it opens as a first-class IDE editor tab (`TabFileKey = "work-experience"`, language `"TSX"`, sidebar section `"Personal info"`).
- Add a secondary `"Work Experience"` action inside `about-me.md` (`AboutMe.tsx`) so visitors reading About Me can jump to `work-experience.tsx` in one click without hunting in the sidebar.
- Rewrite `ABOUT_ME_META` and `ABOUT_ME_SECTIONS` in `about-me.md` using plain, everyday, humanized English (`humanizer` rules) aligned with Nhan's current CV positioning (full-stack developer with nearly 2 years of experience, MindX Full-Stack Web Development Certificate `2023 - 2024`, and HUTECH Garment Technology `2017 - 2021` with GPA `3.02` and 1.5 years as a pattern designer, keeping `id: "hutech-education"` for the companion stitching Easter egg).
- Present all four UniqTech company projects across Nhan's two role periods (`Software Developer · Jun 2025 - Present` and `Full-Stack Developer Intern · Mar 2025 - Jun 2025`):
  1. **On Pitch Performance (OPP)** (Frontend, PostgreSQL, Android packaging, and Rust backend migration)
  2. **Spacetime** (Unity 6 / C# / Lua mobile RPG client & Java / Netty / MongoDB / Redis / Go + Vue server & admin tools)
  3. **Yuzunihon** (Next.js SSR/ISR + NestJS + MongoDB JLPT Japanese learning site)
  4. **3rb.io** (Browser multiplayer game & real-time moderation across Software Developer and Intern phases)
- Match the **Cousins Coastal IDE** design system (`DESIGN.md`) across both Light (*Morning*) and Dark (*Midnight*) themes, container-width responsiveness (`useContainerNarrow`, `720px`), keyboard/ARIA accessibility, and `prefers-reduced-motion`.

### Non-Goals
- Modifying the 10 personal projects or the stack filter behavior in `projects.tsx` (`UNSORTED_TECH_LIST` stays scoped strictly to `projectList` so filter checkboxes never produce 0-match dead ends).
- Embedding company screenshots or private repository links (company repositories are private/NDA).

### Anti-Goals (Failure Conditions Even If Code Works)
- **Repeating existing `CV.pdf` bullets:** None of the bullets already printed on `NGUYENDUYNHAN_FRONTEND_DEVELOPER_CV.pdf` may be repeated here.
- **Insider repo jargon or bragging metrics:** No commit counts, no line-of-code totals, no internal file/function/table identifiers (`sharedGet`, `CombatControl`, `PlayersGateway`, `nativeUpdateById`, `lumen-orm`, `utf8mb4`), and no dense niche jargon (`serialized`, `delta updates`, `live-ops`, `reward settlement`, `shader dissolve`, `atomic`, `AST`).
- **AI-sounding prose (`humanizer` violations):** No inflated buzzwords (`spearheaded`, `architected`, `leveraged`, `seamless`, `robust`, `comprehensive`, `pivotal`, `crucial`, `showcasing`, `ensuring`), no em dashes in prose, no curly quotes, no bold-header-colon bullets, and no trailing `-ing` filler clauses.

---

## 3. Constraints

1. **Centralized Constants Rule:** All UI copy, metadata, jump links, tech display names, and role/project records must live in `src/constants/portfolio.constant.ts` (and be re-exported via `src/constants/constants.tsx`). Components must not hardcode magic strings or data arrays inline.
2. **Design System Compliance (`DESIGN.md`):**
   - Surfaces: `--bg-canvas`, `--bg-sidebar`, `--bg-elevated`, `1px solid var(--border-subtle)`, zero drop shadows, zero neon glows.
   - Surface-vs-Ink Accent Rule: Never render raw `#85CED1` text on light surfaces; use `--accent-text` (`#236B70` Light / `#85CED1` Dark) for links, subtitles, role dates, and list markers, and pair `--accent-fill` (`#85CED1`) buttons with `--accent-on-fill`.
   - Font Split: `Figtree` (`--font-sans`) for headings, summaries, and bullet prose; `Fira Code` (`--font-mono`) strictly for IDE chrome, dates/eyebrows, and `.chip-list` technology chips.
   - Container-width responsive layout via `useContainerNarrow` (`CONTAINER_NARROW_MAX_WIDTH = 720`), exposing `data-layout="wide|narrow"` on `<article className="work-experience">` with no `@media` layout breakpoints.
   - All interactive controls must meet `44px` minimum target height on narrow panes (`36px–44px` TOC rows on wide desktop, `44px` card toggles and action buttons).

---

## 4. Approaches Considered

1. **Option 1 — IDE Master–Detail Split with Sub-Tabs:** File list on the left (`opp.tsx`, `spacetime.ts`, `yuzunihon.tsx`, `3rb-io.ts`) + tabbed detail view on the right. *Rejected:* Requires clicking through 4 files and sub-tabs to see the full work history, hiding 75% of projects on initial load.
2. **Option 2 — Sticky Career Rail + Vertical Project Timeline (Selected):** Two-column layout matching `AboutMe.tsx` (`minmax(240px, 300px) minmax(0, 1fr)`). Sticky left rail holds title, intro, `UniqTech` role progression card, `"Jump to project"` navigation, `Download CV.pdf` CTA, and `Companion`; right column renders a clean vertical timeline across both role chapters with collapsible cards in narrow mode. *Selected:* Matches `AboutMe.tsx` visually, lets recruiters read everything in one natural scroll, and still gives one-click jumps to any project.
3. **Option 3 — Compact Engineering Ledger:** Single-column expandable rows grouped by role with domain filters. *Rejected:* Hides non-expanded project details behind extra clicks and underuses wide desktop width.

---

## 5. Approved UI & Data Architecture

### 5.1 Workspace & Navigation Integration
- **`TabFileKey` (`src/constants/portfolio.constant.ts`):** `"welcome" | "about-me" | "work-experience" | "projects" | "contact"`.
- **`WORKSPACE_FILES["work-experience"]`:**
  - `key`: `"work-experience"`
  - `filename`: `"work-experience.tsx"`
  - `language`: `"TSX"`
  - `sidebarSection`: `"Personal info"`
- **`fileList` (`src/constants/constants.tsx`):**
  - Folder `bio` (`key: "bio"`) contains:
    1. `{ title: "about-me.md", key: "about-me", isActive: false }`
    2. `{ title: "work-experience.tsx", key: "work-experience", isActive: false }`
- **Activity Bar `Personal info` button:** Continues opening/focusing `"about-me"` by default so existing navigation expectations remain unchanged.
- **Quick Action inside `AboutMe.tsx`:** Optional `onOpenWorkExperience?: () => void` prop on `AboutMe`. When passed by `MainSection`, renders a secondary button (`"Work Experience"` + `FiArrowRight`) inside `.about-me-actions` next to `Download CV.pdf` that calls `openWorkspaceFile("work-experience")`.

### 5.2 Component Structure
- `src/components/workExperience/WorkExperience.tsx`:
  - Uses `useContainerNarrow<HTMLElement>()` for `data-layout="wide|narrow"` and `useInterest()` for waving `Companion` when hovering/focusing `Download CV.pdf`.
  - Manages `activeJumpId` (defaults to first project `"work-exp-opp"`) and narrow-mode `openCardIds` (`Set<string>`, defaulting to `new Set(["work-exp-opp"])` so the first project starts open in narrow mode while remaining cards stay compact until tapped or jumped to).
  - Clicking a `"Jump to project"` button sets `activeJumpId`, ensures that target card ID is added to `openCardIds` when `isNarrow` is true, and scrolls the card into view (`behavior: prefersReducedMotion ? "auto" : "smooth"`, `block: "start"`).
- `src/components/workExperience/WorkExperienceCard.tsx`:
  - Props: `project: WorkExperienceProject`, `collapsible: boolean`, `isOpen: boolean`, `onToggle: () => void`.
  - Distinct DOM `id={project.anchorId}` (`work-exp-opp`, `work-exp-spacetime`, `work-exp-yuzunihon`, `work-exp-3rb-dev`, `work-exp-3rb-intern`) so the two `3rb.io` cards never collide.
  - Wide mode (`collapsible === false`): static `<h3>` project title + subtitle (`"{subtitle} · Team size: {teamSize}"`), `.chip-list.chip-list--lead` tech stack chips, and `.work-exp-bullets` list—zero toggle buttons in wide mode.
  - Narrow mode (`collapsible === true`): `<h3>` wraps a `<button type="button" className="work-exp-card-toggle" aria-expanded={isOpen} aria-controls={isOpen ? bodyId : undefined}>` with `FiChevronRight` + title, subtitle below, and `<Collapse open={isOpen}>` wrapping the tech chips + bullet list.

### 5.3 Approved Plain-English Copy (`portfolio.constant.ts`)

- **Left Rail Header & Company Card:**
  - `title`: `"Work Experience"`
  - `intro`: `"Additional projects and features I worked on at UniqTech that didn't fit on my one-page CV."`
  - `company`: `"UniqTech"`
  - `location`: `"Ho Chi Minh City, Vietnam"`
  - `period`: `"Mar 2025 - Present"`
  - `roles`:
    1. `"Software Developer"` (`"Jun 2025 - Present"`, `isCurrent: true`)
    2. `"Full-Stack Developer Intern"` (`"Mar 2025 - Jun 2025"`, `isCurrent: false`)
  - `jumpNavLabel`: `"Jump to project"`
  - `cvButtonLabel`: `"Download CV.pdf"`

- **Timeline Chapter 1 — `Software Developer` (`Jun 2025 - Present`):**
  1. **On Pitch Performance (OPP)** (`anchorId: "work-exp-opp"`, `subtitle: "Platform for managing football clubs"`, `teamSize: 4`)
     - Stack: `Next.js 15`, `React 19`, `TypeScript`, `PostgreSQL 17`, `Supabase`, `Rust`, `Zustand`, `React Hook Form`, `Zod`, `Capacitor`, `Jest`, `Cypress`
     - Bullets:
       - `"Moved 40+ login, tactic board, and nutrition APIs from Supabase to a Rust backend on PostgreSQL 17. Kept the same response format, so the web app needed no changes."`
       - `"Built season and training planners with draft saving, conflict checks, and unsaved-change warnings so coaches don't overwrite each other's edits."`
       - `"Built the club calendar with day, week, month, and year views, invites, and RSVPs. Kept all dates in each club's own time zone."`
       - `"Built club network invites and drag-and-drop boards for moving players between clubs. Grouped physical test saves instead of sending 100+ requests one by one."`
       - `"Packaged the web app for Android with Capacitor, built a command-line tool to import users from Excel, and wrote a script to generate route and database docs from code."`

  2. **Spacetime** (`anchorId: "work-exp-spacetime"`, `subtitle: "Mobile turn-based RPG (client & server)"`, `teamSize: 4`)
     - Stack: `Unity 6`, `C#`, `Lua`, `Java`, `Netty`, `MongoDB`, `Redis`, `Protobuf`, `Go`, `Vue`, `Docker`
     - Bullets:
       - `"Reduced mobile game download files by 90% (704 MB to 70 MB) by removing duplicate effect images. Added a Python check in CI to catch new duplicates."`
       - `"Fixed battle bugs where the mobile app and Java server showed different winners. Synced skill timings and shared Lua battle rules across both sides."`
       - `"Built a cross-server reward system in Java, MongoDB, and Redis so players on different servers receive event prizes once without duplicates."`
       - `"Built an admin web tool in Go and Vue so staff can schedule and update in-game events live without restarting the game servers."`
       - `"Created custom summon animations in Unity 6 and wrote Python scripts with pre-push checks to automate adding new character skins."`

  3. **Yuzunihon** (`anchorId: "work-exp-yuzunihon"`, `subtitle: "JLPT Japanese learning site"`, `teamSize: 2`)
     - Stack: `NestJS`, `MongoDB`, `Next.js (SSR/ISR)`, `React 18`, `Redux Toolkit`, `Passport`, `CASL`, `next-i18next`, `Jest`, `Playwright`
     - Bullets:
       - `"Added quick Kanji and Vocabulary practice quizzes on lesson pages, an option for Vietnamese learners to hide English hints first, and search or filter controls saved in the URL."`
       - `"Redesigned News and Blog pages to share the same layout, table of contents, and related posts. Updated the Japanese text tool to detect grammar points inside English articles."`
       - `"Added rate limits on post and comment likes, signed out other devices after a password change, and cleaned special characters in search boxes. Fixed a MongoDB bug that updated the wrong lesson's rating."`
       - `"Improved keyboard navigation and screen-reader support across the site, translated legal and account pages into Vietnamese, and suggested local or international payment options (payOS or Paddle) based on location and time zone."`

  4. **3rb.io** (`anchorId: "work-exp-3rb-dev"`, `subtitle: "Browser multiplayer game"`, `teamSize: 2`)
     - Stack: `NestJS`, `TypeORM`, `MySQL`, `Socket.IO`, `Next.js 15`, `React 19`, `Zustand`, `React Hook Form`, `Zod`, `Tailwind CSS`
     - Bullets:
       - `"Queued rapid login, disconnect, and mode-change events per player on the Socket.IO server to prevent data conflicts. Sent only small updates to the admin panel instead of reloading the full list."`
       - `"Applied temporary and permanent chat mutes to both active players and spectators, removed their earlier chat messages, and added masked IP IDs so players can mute others locally."`
       - `"Added automatic token refresh, signed out old sessions when an account logs in elsewhere, and built an in-game moderation panel opened with a keyboard shortcut."`
       - `"Reset VIP skins back to default items automatically when a subscription ends or a user logs out. Updated MySQL text encoding so Arabic names save and display properly."`

- **Timeline Chapter 2 — `Full-Stack Developer Intern` (`Mar 2025 - Jun 2025`):**
  5. **3rb.io** (`anchorId: "work-exp-3rb-intern"`, `subtitle: "Browser multiplayer game"`, `teamSize: 2`, `isInternMilestone: true`)
     - Stack: `React`, `JavaScript`, `PHP`, `MySQL`, `Xsolla`
     - Bullets:
       - `"Tracked payment orders in MySQL from start to finish, added extra VIP time onto active subscriptions when users renewed early, and handled refunds or canceled checkouts."`
       - `"Synced VIP status across game servers for gold chat names and locked skin previews. Blocked active VIP members from paying twice by mistake."`


### 5.4 Approved Plain-English `AboutMe` Rewrite (`portfolio.constant.ts`)

- **`ABOUT_ME_META`:**
  - `title`: `"About Me"`
  - `intro`: `"I'm a full-stack developer in Ho Chi Minh City with nearly 2 years of experience building web apps with TypeScript, React, Next.js, NestJS, and PostgreSQL. I focus on clean interfaces, fast page loads, and using AI tools carefully to write reliable software instead of just rushing code out."`
  - `coreStackHeading`: `"Core Stack"`
  - `coreStack`: `[TECH_NAMES.react, TECH_NAMES.typescript, TECH_NAMES.nextjs, TECH_NAMES.javascript, TECH_NAMES.tailwind, TECH_NAMES.scss, TECH_NAMES.redux, TECH_NAMES.nestjs, TECH_NAMES.postgres, TECH_NAMES.mongodb, TECH_NAMES.mysql, TECH_NAMES.supabase]`
  - `cvButtonLabel`: `"Download CV.pdf"`
  - `workExperienceButtonLabel`: `"Work Experience"`

- **`ABOUT_ME_SECTIONS`:**
  1. `id: "full-stack-focus"`
     - `heading`: `"What I Do Day to Day"`
     - `period`: `"Nearly 2 Years Experience"`
     - `summary`: `"I work across the frontend and backend with React, Next.js, TypeScript, NestJS, and SQL or NoSQL databases. Most of my time goes into making pages feel quick, keeping forms and mobile screens easy to use, and digging into tricky API or database bugs on my own before asking teammates for help."`
     - `highlights`: `["React, Next.js & TypeScript", "NestJS & REST APIs", "PostgreSQL, MongoDB & MySQL", "UI Performance & Testing"]`
  2. `id: "career-transition"`
     - `heading`: `"Career Transition & MindX Certificate"`
     - `period`: `"2023 - 2024 · Full-Stack Web Development"`
     - `summary`: `"I got into programming after a friend asked me for help generating data. I enjoyed solving problems with code enough to switch careers, complete the Full-Stack Web Development certificate at MindX Technology & Startup School, and move into shipping real production apps."`
     - `highlights`: `["MindX Full-Stack Certificate", "Self-Driven Learning", "Independent Debugging"]`
  3. `id: "hutech-education"` *(preserves `GARMENT_SECTION_ID = "hutech-education"` in `AboutMe.tsx`)*
     - `heading`: `"Ho Chi Minh City University of Technology (HUTECH)"`
     - `period`: `"2017 - 2021 · 1.5 Years as a Pattern Designer"`
     - `summary`: `"Before software, I studied Garment Technology at HUTECH (GPA 3.02) and worked for a year and a half as a pattern designer. Making garment patterns taught me to measure carefully, check small details twice, and stay patient with complex layouts."`
     - `highlights`: `["Major: Garment Technology", "GPA: 3.02", "1.5 Years Pattern Designer"]`
