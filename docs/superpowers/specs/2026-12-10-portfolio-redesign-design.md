# Portfolio IDE Redesign ("Cousins Beach Morning & Midnight Swim") — Design Spec

## 1. Intent & Why

Nguyen Duy Nhan is a Frontend Developer with **1+ year of experience** applying for Frontend Developer roles. His existing portfolio (`d:\portfolio-website`) uses a single-viewport VS Code / IDE metaphor that gives the site strong structural personality, but its current execution undermines hiring confidence:
- **Visual fatigue & dated tropes:** Deep purple/navy (`#100241`, `#00337c`), low-contrast cyan body copy (`#1c82ad`), 2px neon emerald (`#03c988`) glowing card borders, and 100% `Fira Code` monospace typography across long paragraphs feel heavy and hard to scan.
- **First-viewport navigation friction:** `WelcomePage` offers zero clickable actions (visitors must guess small Activity Bar icons on the far left), `Footer` is an empty `3.8rem` bar, and the title/copy undersells his background (`"entry level"`, `"Going to fullstack"`, and static `myLife_*.png` images containing typos like `curentLevel: 'INITAL_LEVEL'` and illegible pastel-on-white contrast).
- **Credibility & functional bugs:** Two Explorer folders are empty (`Interests`, top-level `Education`), two tabs render `"I will update soon"` (`MyResume`, `Education`), `ProjectCard` has an inverted `!isLoaded` condition that swaps real cards *into* skeletons after window `load`, project screenshots distort via `object-fit: fill`, `projectTag` data is never rendered on cards, `Project.scss` hardcodes `grid-template-rows: repeat(3, 500px)` for 10 items, and `ContactForm` sets `setSendMailStatus("Success")` inside `finally` even when `MailAPI.sendEmail` fails.

This redesign preserves the **single-viewport IDE workspace** while transforming its visual world into **"The Sunlit Coastal Workspace"** — anchored on **PANTONE 14-4812 TCX Aqua Splash (`#85CED1`)** and the coastal palette of *The Summer I Turned Pretty* — shipping as a calm, WCAG AA/AAA dual-theme experience (**Set 1: Cousins Beach Morning** Light default + **Set 3: Midnight Swim at Cousins** Dark toggle).

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
1. **Dual-Theme Coastal Palette (`Set 1 + Set 3`):** Default to **Set 1 (`Cousins Beach Morning` — Light)** on first visit with an instant Status Bar toggle to **Set 3 (`Midnight Swim at Cousins` — Dark)**, persisted in `localStorage` without flash-of-incorrect-theme (FOUC) on reload.
2. **Clear 1+ Year Frontend Positioning & First-Viewport Actions:** Present Nhan as a `Frontend Developer · 1+ yr exp` on `welcome.tsx` with direct quick-action buttons (`View Projects →`, `About Me`, and `CV.pdf ↗` targeting `/cv.pdf`) plus a crisp, theme-reactive `myLife.ts` code window component (replacing the blurry, typo-ridden `/myLife_dark.png` & `/myLife_light.png` rasters).
3. **Zero Placeholders & Consolidated Information Architecture:** Merge HUTECH academic history (`2017–2021`, Garment Technology, GPA `3.02`, `1.5 years` Pattern Designer) and career-switch story into `about-me.md` (`AboutMe`); remove empty Explorer folders (`Interests`, empty top-level `Education`) and `"I will update soon"` placeholder tabs (`MyResume`, `Education`).
4. **Chrome-vs-Canvas Typography Split:** Pair **`Figtree`** (human headings, lead copy, biography prose, project descriptions) with **`Fira Code`** (IDE Titlebar, Activity Bar, Explorer tree, Tab Bar, Status Bar, `//` eyebrows, tech chips, and live code previews).
5. **Authentic IDE Chrome & Status Bar:** Upgrade `Header` into a clean IDE Titlebar (`3 coastal window dots`, workspace title `nguyen-duy-nhan — cousins-ide`, `CV.pdf ↗`, GitHub link) and turn `Footer` into a functional IDE Status Bar (`Open to Frontend Roles` with `#85CED1` pulse/dot, `git:(main)`, active tab file/type indicator, `UTF-8`, and the Light/Dark theme toggle button).
6. **Bug-Free Projects & Contact Flows:** Fix `ProjectCard` skeleton/loading state, render `projectTag` chips, fix image distortion (`16:10` `object-fit: cover`), allow natural responsive grid rows for all 10 projects, theme Ant Design `<Tree>` and `ContactForm` live code preview via shared CSS variables, and fix `ContactForm` submission error handling so failed requests report errors truthfully.

### Non-Goals
- Changing the backend email endpoint (`https://portfolio-be-deploy.onrender.com/mail`) or adding new backend routes.
- Migrating to a router-based multi-page architecture or replacing React/Vite with Next.js.
- Inventing work-history employer names, dates, or generating a synthetic `cv.pdf` file (the owner will place `public/cv.pdf` later).

### Anti-Goals (Failure Conditions Even If Functional)
- Retaining any purple, violet, lavender, or neon-emerald tokens (`#100241`, `#00337c`, `#03c988`, `#b799ff`) or neon outer `box-shadow` glows.
- Using raw `#85CED1` as foreground text on light backgrounds (`#FAF7F0`, `#F5F1E7`, `#FFFFFF`), where its 1.67:1 contrast fails legibility.
- Leaving any `"I will update soon"` screen, empty folder, or hardcoded magic constant inline inside UI components.
- Introducing layout-thrashing sidebar `width` keyframe animations or `scale(0)` zoom-in flashes.

---

## 3. Constraints

- **Code Organization & Constants Rule (Mandatory):** Do **not** hardcode configuration values, storage keys, timeouts, limits, file paths (`/cv.pdf`), navigation identifiers, profile metadata, or structured copy constants inline inside UI components. Centralize all constants in `src/constants/` (`src/constants/constants.tsx` and/or focused modules like `src/constants/theme.constant.ts` & `src/constants/portfolio.constant.ts` re-exported cleanly) and import them into components.
- **Accessibility:** WCAG 2.1 AA minimum contrast across both Light and Dark themes (≥4.5:1 for body & small monospace UI labels; ≥3:1 for large display headings, control borders, and focus rings); keyboard operability (`<button>` elements instead of click-only `<div>`s for tabs, Activity Bar items, and theme toggle); visible `2px` `:focus-visible` outlines; `prefers-reduced-motion: reduce` support.
- **Responsive Viewport Support:** Desktop (`> 768px`) maintains the locked `100dvh` IDE frame with internal editor canvas scrolling; tablet (`≤ 768px`) turns the Sidebar into a dismissible overlay drawer; mobile (`≤ 640px`) docks the Activity Bar with `≥ 44px` tap targets and stacks two-column views (`WelcomePage`, `AboutMe`, `ContactForm`) into single-column layouts with zero horizontal overflow down to `320px`.
- **Impeccable Finish Gate & Test Harness (Builder Call):** `package.json` currently has no test script or runner. Install `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, and `@testing-library/user-event` in `devDependencies` (zero production bundle impact), add `"test": "vitest run"`, and isolate test types/config so `"build": "tsc && vite build"` and `"lint"` pass cleanly. The finished build must pass `npm test`, `npm run lint` (`--max-warnings 0`), `npm run build`, and `impeccable detect --json src index.html`, followed by running `$impeccable document` to promote the seed `DESIGN.md` into full token frontmatter + `.impeccable/design.json`.

---

## 4. Approaches Considered

Currently, `package.json` does **not** have `sass` installed; every component directory contains both `.scss` and pre-compiled `.css` / `.css.map` files, and `.tsx` components import `./Component.css` directly. Furthermore, compile-time SCSS `$variables` cannot switch themes at runtime.

1. **Approach A (Selected — Builder Call): Native CSS Custom Properties + Direct `.css` Stylesheets (Retire Orphaned `.scss` / `.css.map` Triplets)**
   - Define the semantic token layer (`:root` for `Set 1` Light default and `[data-theme="dark"]` for `Set 3` Dark) in `src/styles/tokens.css`, imported once in `src/main.tsx`.
   - Author clean, scoped component `.css` files consuming `var(--...)` tokens (using Baseline Widely Available native CSS features) and delete the stale `.scss` and `.css.map` duplicates so there is a single source of truth that Vite bundles natively with zero extra build dependencies.
   - *Trade-off:* Removes unused SCSS mixins (`_mixin.scss`, `_variables.scss`), replacing them with cleaner CSS custom properties and utility classes. Fastest build, zero drift risk between `.scss` and `.css`.
2. **Approach B: Install `sass` and Migrate All Component Imports to `.scss` (Delete `.css` / `.css.map`)**
   - Install `sass` in `devDependencies`, switch all 18 component imports from `./X.css` to `./X.scss`, and still rewrite `_variables.scss` into CSS Custom Properties because runtime Light/Dark toggling requires `var(--...)`.
   - *Trade-off:* Adds a preprocessor dependency only to wrap CSS custom properties that native CSS already handles cleanly.
3. **Approach C: Migrate to Tailwind CSS**
   - Install Tailwind/PostCSS and rewrite all JSX markup into utility classes.
   - *Trade-off:* High churn across every component file and unnecessary dependency weight for a self-contained IDE shell with bespoke chrome tokens.

**Decision:** **Approach A** is selected because the user entrusted implementation mechanics to the builder ("code-first"), and native CSS custom properties give runtime dual-theme switching with zero new styling dependencies while eliminating the dangerous `.scss` vs. committed `.css` desync in `src/`.

---

## 5. Detailed Design Specification

### 5.1 Dual-Theme Token Architecture (`src/styles/tokens.css` & `index.html`)

- **Theme Attribute & Storage:**
  - `document.documentElement.dataset.theme` holds `"light"` or `"dark"`.
  - Storage key constant: `THEME_STORAGE_KEY = "nhan-portfolio-theme"`, default: `DEFAULT_THEME = "light"` (`Set 1 — Cousins Beach Morning`).
  - An inline synchronous boot `<script>` in `index.html` `<head>` reads `localStorage.getItem("nhan-portfolio-theme")`; if `"dark"`, sets `data-theme="dark"` on `<html>` before first paint, preventing FOUC. Otherwise sets `data-theme="light"`.
- **Exact Semantic Token Table:**

| Token | Set 1: Cousins Beach Morning (`:root` / `[data-theme="light"]`) | Set 3: Midnight Swim (`[data-theme="dark"]`) | Role & Contrast |
|---|---|---|---|
| `--bg-canvas` | `#FAF7F0` | `#152227` | Main editor canvas background |
| `--bg-chrome` | `#F1ECE1` | `#101A1E` | Titlebar, Activity Bar, Tab Bar strip (and Dark Status Bar) |
| `--bg-sidebar` | `#F5F1E7` | `#121E23` | Explorer, Project Filter, and Contact sidebar |
| `--bg-statusbar` | `#EDF6F6` | `#101A1E` | Bottom IDE Status Bar background |
| `--bg-elevated` | `#FFFFFF` | `#1B2B31` | Cards, code windows, inputs, secondary buttons |
| `--bg-hover` | `rgba(27, 45, 50, 0.05)` | `rgba(236, 243, 243, 0.06)` | Subtle row/tab hover state |
| `--text-primary` | `#16272C` | `#F5F3EC` | Display headings & primary ink (14.42:1 Light / 14.66:1 Dark) |
| `--text-secondary` | `#53666B` | `#99B0B5` | Body copy & card summaries (5.64:1 Light / 7.16:1 Dark) |
| `--text-muted` | `#5C6E73` | `#7D969B` | Inactive tabs, inactive icons, line numbers (≥4.7:1 AA) |
| `--text-statusbar` | `#265358` | `#89A1A6` | Status bar items (7.77:1 Light / 6.49:1 Dark) |
| `--accent-fill` | `#85CED1` | `#85CED1` | PANTONE 14-4812 Aqua Splash primary CTA fill, `2.5px` active bars, status dot |
| `--accent-fill-hover` | `#6EC0C4` | `#9AD8DB` | Primary CTA hover fill |
| `--accent-on-fill` | `#12262B` | `#0E1B1F` | Text/icon on `--accent-fill` (8.78:1 Light / 9.83:1 Dark — AAA) |
| `--accent-text` | `#236B70` | `#85CED1` | Text links, `//` eyebrows, `:focus-visible` ring (5.72:1 Light / 9.11:1 Dark) |
| `--accent-wash` | `rgba(133, 206, 209, 0.24)` | `rgba(133, 206, 209, 0.16)` | Selected Explorer file pill & primary tech tag fill |
| `--accent-wash-text` | `#16464A` | `#A7DFE1` | Text inside `--accent-wash` chips |
| `--tag-neutral-bg` | `#F1ECE1` | `rgba(245, 243, 236, 0.08)` | Secondary tech tag fill |
| `--border-subtle` | `rgba(27, 45, 50, 0.11)` | `rgba(236, 243, 243, 0.09)` | 1px pane/card/tab hairline dividers |
| `--border-strong` | `rgba(27, 45, 50, 0.20)` | `rgba(236, 243, 243, 0.18)` | Input borders & secondary button borders |
| `--shadow-card-hover` | `0 10px 24px -6px rgba(22, 39, 44, 0.10)` | `0 12px 28px -6px rgba(6, 14, 17, 0.45)` | Soft card lift on hover |
| `--status-success` | `#1F7A5C` | `#5CD1A7` | Form sent confirmation |
| `--status-warning` | `#9A6316` | `#E6C98C` | Delayed server cold-start notice |
| `--status-error` | `#B83B2E` | `#F08A7B` | Validation & failed send feedback |
| `--syntax-keyword` | `#236B70` | `#85CED1` | `const`, `function`, `return` in code previews |
| `--syntax-string` | `#9C5233` | `#E2A48E` | Coastal warm terracotta string literals |
| `--syntax-property` | `#16272C` | `#DCE7E8` | Object keys & identifiers |
| `--syntax-number` | `#7A5618` | `#E6C98C` | Numbers & booleans |
| `--syntax-comment` | `#687B80` | `#6F878C` | Code comments |

### 5.2 Typography & Font Loading (`index.html` & `src/index.css`)

- Load Google Fonts `Figtree:wght@400..700` alongside `Fira+Code:wght@400..600` in `index.html` with `display=swap`.
- Move off the legacy `html { font-size: 62.5% }` hack or keep standard `16px` (`100%`) root sizing across refactored stylesheets so `1rem = 16px` aligns cleanly with Ant Design and standard web accessibility expectations (builder call: normalize all refactored component stylesheets to `1rem = 16px`).
- `--font-sans: "Figtree", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;`
- `--font-mono: "Fira Code", ui-monospace, SFMono-Regular, Consolas, monospace;`

### 5.3 Information Architecture & Navigation State (`MainSection` + `constants`)

- **Workspace State Lift:** Lift active tab/navigation actions (or expose clean handler props from `App.tsx` / `MainSection.tsx`) so:
  1. Clicking **`View Projects →`** on `WelcomePage` opens/activates the `projects.tsx` tab and selects the Projects Activity Bar view.
  2. Clicking **`About Me`** on `WelcomePage` opens/activates the `about-me.md` tab and expands the Explorer (`Personal info`) view with `about-me.md` selected.
  3. **`Footer` (Status Bar)** knows the currently active tab filename (e.g., `welcome.tsx` when no tab is open, or `about-me.md`, `projects.tsx`, `contact.ts`) and renders its matching language mode (`TSX`, `MD`, `TS`).
  4. Clicking a tab's close button (`×`) when all tabs close returns cleanly to `WelcomePage` (`welcome.tsx`).
- **Explorer File Tree (`fileList` in `src/constants/`):**
  - Remove empty folders `Interests` and top-level empty `Education`.
  - Remove placeholder children `My resume` (`MyResume.tsx`) and `Education` (`Education.tsx`).
  - Keep Explorer clean and authentic with editor-style filenames:
    - Folder `bio/` (expanded by default when Explorer opens) containing **`about-me.md`** (`AboutMe`), plus quick virtual file shortcuts **`projects.tsx`** and **`contact.ts`** (or keeping Activity Bar's 3 clear sections: **Explorer (`about-me.md`)**, **Projects (`ProjectFillter` + `projects.tsx` tab)**, **Contact (`ContactSection` + `contact.ts` tab)** — builder call: keep the 3 Activity Bar icons, auto-expand `bio/` so `about-me.md` is immediately visible without an extra click, and label tab titles as `about-me.md`, `projects.tsx`, `contact.ts` to match the mockup!).

### 5.4 Surface-by-Surface Breakdown

1. **Titlebar (`Header.tsx`):**
   - `38px` height, `--bg-chrome`, `1px` bottom `--border-subtle`, `--font-mono` `12px`.
   - Left: three subtle coastal window dots (`#E8B4A0`, `#E8CE8E`, `#85CED1` decorative `aria-hidden="true"`).
   - Center: `nguyen-duy-nhan — cousins-ide`.
   - Right: **`CV.pdf ↗`** (`<a href={CV_PATH} target="_blank" rel="noopener noreferrer">` styled in `--accent-text` bold) + **GitHub** icon/label link (`https://github.com/duynhannguyen`) with `aria-label`.

2. **Activity Bar (`ActivityBar.tsx`) & Contextual Sidebar (`FolderStructure.tsx`, `ProjectFillter.tsx`, `ContactSection.tsx`):**
   - Activity Bar: `48px` wide on desktop, accessible `<button type="button" aria-label={...} aria-pressed={...}>` buttons instead of `<div>`s, `2.5px` left `#85CED1` bar on active item, `--text-primary` when active, `--text-muted` when inactive.
   - Sidebar (`240px` wide on desktop; overlay drawer with backdrop click-to-close on `≤ 768px`):
     - Uppercase `11px` `--font-mono` section header (`EXPLORER`, `FILTER BY STACK`, `DIRECT CONTACT`).
     - Ant Design `<Tree>` wrapped in `<ConfigProvider>` (or targeted CSS variable overrides) so selected file row uses `--accent-wash` background, `--text-primary` `font-weight: 600`, `6px` border-radius, and zero default Ant Design `#1677ff` blue.
     - `ProjectFillter`: clean `13px` `--font-mono` stack list (do **not** mutate `techList.sort(...)` in place during render — sort a copy or pre-sort in constants!), custom `16px` rounded checkboxes filled with `--accent-fill` and `--accent-on-fill` checkmark when checked, plus a `"Clear (N)"` reset button when filters are active.
     - `ContactSection`: clickable `mailto:duynhannguyenn@gmail.com` and `tel:+84905862741` rows with copy-friendly layout.

3. **Welcome Canvas (`WelcomePage.tsx`):**
   - Two-column balanced layout inside the editor canvas (`max-width: 1120px`, centered vertically and horizontally on desktop; single-column stack on `≤ 900px`):
     - **Left Column (Editorial Pitch — `craft-floor` compliant, no eyebrow above `<h1>`):**
       - `<h1>` leads first in `Figtree` Display (`Nguyen Duy Nhan`).
       - Underneath `<h1>`: monospace role line with `#85CED1` status dot + `Frontend Developer · 1+ yr exp` in `--accent-text`.
       - Lead paragraph in `Figtree` (`1.0625rem`, `--text-secondary`, `max-width: 60ch`): *"Building clean, responsive React & TypeScript interfaces with calm attention to detail."*
       - Action row (using crisp `react-icons/fi` SVG icons rather than raw Unicode arrows/emoji):
         - Primary button: **`View Projects`** + `FiArrowRight` (`background: var(--accent-fill)`, `color: var(--accent-on-fill)`, opens `projects.tsx`).
         - Secondary button: **`About Me`** (`background: var(--bg-elevated)`, `border: 1px solid var(--border-strong)`, opens `about-me.md`).
         - Ghost/link button: **`CV.pdf`** + `FiArrowUpRight` (`href="/cv.pdf"`, `target="_blank"`, `rel="noopener noreferrer"`).
     - **Right Column (`CodeProfileCard` — replaces `/myLife_dark.png` & `/myLife_light.png`):**
       - An accessible, crisp HTML/CSS IDE code snippet card (`myLife.ts`) rendered in `Fira Code` using `--bg-elevated`, `1px solid var(--border-subtle)`, line numbers (`1..16`), and `--syntax-*` tokens!
       - Fixes legacy typos (`currentRole: "Frontend Developer"`, `experience: "1+ year"`, `location: "Ho Chi Minh City"`, `stack: ["React", "TypeScript", "Next.js", "Tailwind CSS"]`, `status: "Open to opportunities"`). Zero blurry raster text, 100% WCAG AA contrast in both Light and Dark themes.

4. **About Me View (`AboutMe.tsx` — `about-me.md`):**
   - Clean editorial two-column (or structured card + timeline) layout in `Figtree` with `max-width: 65ch` prose measure:
     - **Summary & Frontend Focus:** Concise introduction drawn from Nhan's real React/TypeScript frontend focus and independent problem-solving approach (fixing grammar from the commented block in `AboutMe.tsx` without inventing any unconfirmed employer names).
     - **Career Journey & Education (Consolidated):**
       1. *Frontend Development (1+ Year Experience):* Building responsive web applications with React, TypeScript, Next.js, Tailwind CSS, Ant Design, and REST APIs.
       2. *Career Transition into Software Engineering:* Discovered passion for programming through data work with a friend, completed formal software engineering coursework, and transitioned full-time into web development.
       3. *Education & Early Craft — HUTECH (2017 – 2021):* B.Eng. / Major in Garment Technology at Ho Chi Minh City University of Technology (`GPA: 3.02`), followed by `1.5 years` as a Pattern Designer — bringing precision pattern-making discipline into UI component architecture.
     - **Core Stack Overview & CV Link:** Grouped stack pills + `Download CV.pdf ↗` (`/cv.pdf`).

5. **Projects Grid & Card (`Project.tsx`, `ProjectCard.tsx`):**
   - Fix `ProjectCard` loading bug: remove the broken `window.addEventListener("load", ...)` + inverted `!isLoaded` logic! Use per-image `onLoad` state (or native lazy loading with subtle surface background) so real project cards never revert to skeletons.
   - Grid layout: `grid-template-columns: repeat(auto-fill, minmax(300px, 1fr))` with `24px` gap and natural card height (removing `grid-template-rows: repeat(3, 500px)` so all 10 projects display cleanly). Add an empty-filter state (`"No projects match all selected tags"` + `"Clear filters"` button) when a multi-tag combination yields 0 matches!
   - Card anatomy:
     - Top `16:10` screenshot container (`overflow: hidden`, `border-bottom: 1px solid var(--border-subtle)`) with `object-fit: cover; object-position: top center` and smooth `0.3s ease` front-to-back crossfade on hover.
     - Body (`18px 20px` padding): clean project title in `Figtree` (`600` weight — formatting `_Shopandgo` cleanly or displaying the `// Project` mono kicker subtly), concise `Figtree` description (`--text-secondary`), **rendered `projectTag` chips** (`Fira Code` `11px`, first tag in `--accent-wash`, remaining tags in `--tag-neutral-bg`), and bottom action footer with **`Live Demo ↗`** (`--accent-fill` button) and **`Source`** (`--bg-canvas` / `--border-strong` secondary button).

6. **Contact View (`ContactForm.tsx` — `contact.ts`):**
   - Two-column split on desktop (`1fr 1fr`), single-column stack on `≤ 860px`.
   - Left: accessible form (`_name`, `_email`, `_message` labels in `Fira Code`, inputs in `Figtree` on `--bg-elevated` with `1px solid var(--border-strong)` and `2px` `--accent-text` focus ring, primary `#85CED1` `Send Message →` submit button).
   - **Bug Fix on Submission Flow:** Move `setSendMailStatus("Success")` into the `try` block *after* `await MailAPI.sendEmail(data)` resolves! In `catch`, call `clearTimeout(timeout)` and set `setSendMailStatus("Error")` (or keep the form mounted with an inline `--status-error` alert Banner so the user does NOT lose their typed message on network failure — builder call: preserve typed form values on error and show an inline error banner with retry, clearing/showing the success card only on actual 2xx completion!).
   - Right: live JavaScript code preview (`contact.ts`) styled with a custom theme-reactive CSS token sheet (`--syntax-*`) instead of hardcoded dark `atelier-sulphurpool.css`, so it matches both `Set 1` and `Set 3`.

7. **IDE Status Bar (`Footer.tsx`):**
   - `28px` height, `--bg-statusbar`, `--text-statusbar`, `1px` top border (`rgba(133, 206, 209, 0.40)` in Light / `var(--border-subtle)` in Dark), `--font-mono` `11.5px`.
   - Left cluster: `#85CED1` status dot + `Open to Frontend Roles` + `git:(main)`.
   - Right cluster: active file language (`TSX` / `MD` / `TS`), `UTF-8`, and the **Theme Toggle Button** (`FiSun` + `Morning` / `FiMoon` + `Midnight` SVG icons from `react-icons/fi`, `<button type="button" aria-label="Switch color theme">`) toggling between `Set 1` and `Set 3`. No emoji or Unicode glyph substitutes.

---

## 6. What Is Left to the Builder

- Exact SVG icon selection from `react-icons` (already installed) for the Status Bar theme toggle, branch icon, and quick actions.
- Exact copy polish on English grammar typos in `AboutMe` and `projectDescr` strings while keeping every factual claim identical.
- Removing orphaned legacy files (`MyResume/`, `Education/`, `_variables.scss`, `_mixin.scss`, and duplicate `.scss`/`.css.map` files) once references are updated and verified by `tsc && vite build`.
