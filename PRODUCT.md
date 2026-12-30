# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Engineering Managers, Frontend Tech Leads, and Technical Recruiters** evaluating Frontend Developer candidates with 1+ year of experience. They scan portfolios quickly (often under 90 seconds on desktop, occasionally on mobile from a resume or LinkedIn link) to judge UI taste, React/TypeScript execution quality, real shipped applications, and direct ways to view a CV or make contact.

## Product Purpose

Personal developer portfolio for **Nguyen Duy Nhan** (`nguyen-duy-nhan`), presenting 12 projects (10 web apps and 2 developer tools), his career transition story and education, technical stack filtering, and a live-preview contact workflow inside a calm, single-viewport IDE workspace. Success means an evaluator immediately understands his Frontend Developer positioning (1+ year experience), explores real live/GitHub projects without friction, and reaches out or opens his CV in one click.

## Positioning

Frames a Frontend Developer's body of work inside an authentic, interactive single-screen IDE shell (Activity Bar, collapsible Explorer/Filter/Contact sidebar, multi-tab workspace, live JavaScript contact payload preview, and functional Status Bar) tempered by a sunlit, human coastal sensibility instead of dark-neon developer clichés.

## Operating Context

- **Runtime & Stack:** React 18, TypeScript, Vite, plain CSS + custom properties, a custom ARIA tree for the Explorer, `react-hook-form`, and Axios mail API integration, deployed on Vercel.
- **Evaluation Scene:** Reviewers arrive cold at the root URL (`WelcomePage`). They expect immediate role clarity, one-click navigation to flagship projects (`Gấp Trang Bookshop`, `Issue Tracker`, `Test Bank`), responsive mobile/tablet fallback when opening links on phones, and zero broken or placeholder tabs.

## Capabilities and Constraints

- **Preserved IDE Architecture:** Single-viewport (`100dvh` on desktop, fluid drawer/stack on mobile) IDE workspace comprising Titlebar (`Header`), Activity Bar (`NavigateSection`), collapsible contextual Sidebar (`FolderStructure`, `ProjectFillter`, `ContactSection`), Multi-tab Editor (`TabBar` + `ContentSection`), and IDE Status Bar (`Footer`).
- **Consolidated Navigation (Zero Placeholders):** Education background (Ho Chi Minh City University of Technology — HUTECH, Garment Technology 2017–2021, GPA 3.02, and 1.5 years as a Pattern Designer prior to software engineering) is consolidated into `about-me.md` (`AboutMe`). Empty folders (`Interests`, top-level empty `Education`) and `"I will update soon"` placeholder tabs (`My resume`, `Education`) are removed.
- **CV Handoff Slot:** Exposes a `CV.pdf` action linking to `/cv.pdf` so the owner can drop `public/cv.pdf` into place later without code changes.
- **Project & Contact Preservation:** Retains all 12 projects with two or more screenshots each (six with captions for `Gấp Trang Bookshop` and `Issue Tracker`), stack tag filtering, GitHub links and, for the web apps, Live Demo links, and the split contact form with real-time JavaScript code preview and honest submission/error states.

## Brand Commitments

- **Author Identity:** Nguyen Duy Nhan (`nguyen-duy-nhan`), Frontend Developer (1+ year experience), Ho Chi Minh City, Vietnam (`duynhannguyenn@gmail.com`, `(+84)905862741`, `https://github.com/duynhannguyen`).
- **Pinned Dual-Theme Palette:** Anchored on **PANTONE 14-4812 TCX Aqua Splash (`#85CED1`)** inspired by Cousins Beach (*The Summer I Turned Pretty*):
  - **Default Theme (Light):** *Cousins Beach Morning* (sunlit sand cream `#FAF7F0`, shell chrome `#F1ECE1` / `#F5F1E7`, deep coastal ink `#16272C`, Aqua Splash `#85CED1`).
  - **Alternate Theme (Dark):** *Midnight Swim at Cousins* (ocean dusk `#152227`, deep tide chrome `#101A1E` / `#121E23`, seafoam cream `#F5F3EC`, Aqua Splash `#85CED1`), switchable from the IDE Status Bar and persisted in `localStorage`.

## Evidence on Hand

- **Projects (`src/constants/constants.tsx` & `public/*-img/`):** 12 real projects (`Gấp Trang Bookshop`, `Issue Tracker`, `Code Flows`, `Quick Notes`, `Weather App`, `Simple Calendar`, `Password Generator`, `Photo Community Template`, `Social Editor Template`, `Test Bank`, `Todo List`, `Beat Maker`) with screenshots, stack tags, GitHub repositories, and live URLs (`Code Flows` and `Quick Notes` are developer tools and have none).
- **Biography (`src/components/aboutMe/AboutMe.tsx`):** Verified HUTECH academic record (2017–2021, GPA 3.02), 1.5 years Pattern Designer experience, career-switch origin story, and current 1+ year Frontend Developer positioning.
- **Deliberate Absences (Do Not Fabricate):** `public/cv.pdf` binary file (owner will supply later), specific employer names/dates for the 1+ year frontend work history (not provided; must not be invented), client testimonials, or commercial KPI claims.

## Product Principles

1. **First-Viewport Clarity Over Discovery Puzzles:** Never force visitors to guess icon-only sidebar controls before learning who Nhan is or how to open Projects, About Me, and `CV.pdf`.
2. **Every Visible Tab Must Earn Its Place:** Ship zero `"update soon"` screens or empty folders; if an artifact is not authored yet, omit its tab rather than exposing a dead end.
3. **The Interface Is the Portfolio Piece:** Smooth tab state management, truthful form error handling, crisp image aspect ratios, and clean theme switching directly prove Nhan's frontend engineering discipline.
4. **Calm Restraint Over Developer Tropes:** Let project screenshots and clean code typography breathe inside quiet, well-layered surfaces instead of competing with heavy borders or neon effects.

## Accessibility & Inclusion

- Meet **WCAG 2.1 AA** contrast minimums across both Light and Dark themes (4.5:1 for body and small monospace UI labels; 3:1 for large display type, active borders, and interactive controls).
- Ensure keyboard operability with visible `:focus-visible` rings across Activity Bar items, Explorer tree nodes, Editor tabs, close buttons, filter checkboxes, theme toggle, and form fields.
- Honor `prefers-reduced-motion: reduce` across sidebar expansion, tab transitions, and card hover states.
