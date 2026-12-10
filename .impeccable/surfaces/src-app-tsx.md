---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/components/mainSection/MainSection.tsx","src/components/welcomePage/WelcomePage.tsx","src/components/project/Project.tsx","src/components/aboutMe/AboutMe.tsx","src/components/contactForm/ContactForm.tsx"]
---

# Surface Brief: Portfolio IDE Workspace (`src/App.tsx`)

- **Visitor Mode:** Experience (with Persuade conversion goals for technical recruiters and engineering managers)
- **Scope:** Whole single-viewport IDE portfolio (`Header` Titlebar, `ActivityBar`, `FolderStructure` / `ProjectFillter` / `ContactSection` Sidebar, `WelcomePage`, `TabBar` + `ContentSection` views: `AboutMe`, `Project`, `ContactForm`, and `Footer` Status Bar)
- **Resolved Decisions:**
  - Consolidate HUTECH education & career transition into `AboutMe`; remove empty folders and `"I will update soon"` tabs (`MyResume`, `Education`, `Interests`).
  - Expose `CV.pdf` link targeting `/cv.pdf` (owner will place `public/cv.pdf` later).
  - Default theme is Light (`Set 1 — Cousins Beach Morning`), toggleable to Dark (`Set 3 — Midnight Swim at Cousins`) via Status Bar and persisted in `localStorage`.

## Direction contract

**THESIS:** Turn a single-viewport code editor portfolio into a sunlit coastal workspace ("Cousins Beach Morning" + "Midnight Swim") rather than the category-default dark-neon hacker terminal.

**OWN-WORLD:** Three-tier warm sand (`#FAF7F0` / `#F5F1E7` / `#F1ECE1`) and ocean-dusk (`#152227` / `#121E23` / `#101A1E`) tonal planes divided by 1px low-alpha hairlines, `Figtree` editorial prose paired with `Fira Code` IDE chrome, and PANTONE 14-4812 Aqua Splash (`#85CED1`) reserved strictly for primary CTAs, `2.5px` active tab/bar markers, and status beacons.

**STORY:** Hiring managers immediately see Nguyen Duy Nhan's 1+ year Frontend Developer positioning on `welcome.tsx`, jump in one click to 10 real React/Next.js/TypeScript projects with stack filtering or `about-me.md` / `CV.pdf`, and verify his UI craft through the workspace's own responsiveness, clean theme toggle, and live-preview contact form.

**FIRST VIEWPORT:** Full-height `100dvh` IDE frame: `38px` Titlebar (`nguyen-duy-nhan — cousins-ide` + `CV.pdf ↗` + GitHub), `48px` Activity Bar, collapsible `240px` Explorer, split Editor Canvas showing `// frontend developer · 1+ yr exp`, `Nguyen Duy Nhan` display heading, concise value proposition, primary `#85CED1` `View Projects →` CTA + `About Me` + `CV.pdf` quick actions beside a live theme-aware `myLife.ts` code window, anchored by a `28px` Status Bar with `Open to Frontend Roles` and the Day/Night theme toggle.

**FORM:** `seed: none (pinned)` — pinned by user across brainstorm and selection (`"giữ layout chính lấy cảm hứng từ ide"`, `"dùng màu Aqua Splash (mã PANTONE 14-4812)... giống intro phim the summer i turn pretty"`, `"tôi chọn set 1 + 3"`).

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
