---
name: Nguyen Duy Nhan — Cousins Coastal IDE Portfolio
description: Sunlit coastal calm meets precision multi-tab code workspace, anchored on PANTONE 14-4812 Aqua Splash.
colors:
  aqua-splash: "#85CED1"
  aqua-splash-hover-light: "#6EC0C4"
  aqua-splash-hover-dark: "#9AD8DB"
  aqua-ink-light: "#12262B"
  aqua-ink-dark: "#0E1B1F"
  lagoon-text-light: "#236B70"
  lagoon-text-dark: "#85CED1"
  canvas-light: "#FAF7F0"
  sidebar-light: "#F5F1E7"
  chrome-light: "#F1ECE1"
  statusbar-light: "#EDF6F6"
  elevated-light: "#FFFFFF"
  ink-light: "#16272C"
  ink-secondary-light: "#53666B"
  ink-muted-light: "#5C6E73"
  canvas-dark: "#152227"
  sidebar-dark: "#121E23"
  chrome-dark: "#101A1E"
  elevated-dark: "#1B2B31"
  ink-dark: "#F5F3EC"
  ink-secondary-dark: "#99B0B5"
  ink-muted-dark: "#7D969B"
  success-light: "#1F7A5C"
  success-dark: "#5CD1A7"
  warning-light: "#9A6316"
  warning-dark: "#E6C98C"
  error-light: "#B83B2E"
  error-dark: "#F08A7B"
  syntax-keyword-light: "#236B70"
  syntax-string-light: "#9C5233"
  syntax-property-light: "#16272C"
  syntax-number-light: "#7A5618"
  syntax-comment-light: "#687B80"
  syntax-keyword-dark: "#85CED1"
  syntax-string-dark: "#E2A48E"
  syntax-property-dark: "#DCE7E8"
  syntax-number-dark: "#E6C98C"
  syntax-comment-dark: "#6F878C"
  accent-wash-text-light: "#16464A"
  accent-wash-text-dark: "#A7DFE1"
  border-subtle-light: "rgba(27, 45, 50, 0.11)"
  border-subtle-dark: "rgba(236, 243, 243, 0.09)"
  border-strong-light: "rgba(27, 45, 50, 0.20)"
  border-strong-dark: "rgba(236, 243, 243, 0.18)"
  border-control-light: "#75888D"
  border-control-dark: "#657E83"
typography:
  display:
    fontFamily: "Figtree, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "clamp(2.25rem, 4.6vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1.08
  title:
    fontFamily: "Figtree, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Figtree, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  button:
    fontFamily: "Figtree, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1
  label:
    fontFamily: "Fira Code, ui-monospace, SFMono-Regular, Consolas, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
  code:
    fontFamily: "Fira Code, ui-monospace, SFMono-Regular, Consolas, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.7
rounded:
  chip: "4px"
  control: "6px"
  button: "8px"
  card: "8px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "20px"
  lg: "32px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.aqua-splash}"
    textColor: "{colors.aqua-ink-light}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.aqua-splash-hover-light}"
  button-secondary:
    backgroundColor: "{colors.elevated-light}"
    textColor: "{colors.ink-light}"
    rounded: "{rounded.button}"
    padding: "0 20px"
    height: "44px"
  input-field:
    backgroundColor: "{colors.elevated-light}"
    textColor: "{colors.ink-light}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
    height: "44px"
  card:
    backgroundColor: "{colors.elevated-light}"
    textColor: "{colors.ink-secondary-light}"
    rounded: "{rounded.card}"
    padding: "20px"
  code-preview:
    backgroundColor: "{colors.elevated-light}"
    textColor: "{colors.ink-light}"
    typography: "{typography.code}"
    rounded: "{rounded.card}"
    padding: "20px"
---

# Design System: Nguyen Duy Nhan — Cousins Coastal IDE Portfolio

## Overview

**Creative North Star: "The Sunlit Coastal Workspace"**

Reimagines the single-viewport IDE portfolio as a sun-washed coastal studio inspired by Cousins Beach (*The Summer I Turned Pretty*), anchored on **PANTONE 14-4812 TCX Aqua Splash (`#85CED1`)**. Three-tier tonal planes and 1px hairlines occupy 90–95% of every screen across two themes: **Cousins Beach Morning** (Light, default) and **Midnight Swim at Cousins** (Dark, toggled on the Status Bar and saved in `localStorage`).

Rejections: no violet/purple/lavender, no neon glow shadows, no 2px saturated borders, and no wall-to-wall monospace prose.

**Key Characteristics:**
- Dual themes (`:root` Light + `[data-theme="dark"]` Dark) via CSS custom properties
- Single accent (**Aqua Splash `#85CED1`**) for primary CTAs, `2.5px` active bars, and status dots
- `Figtree` for headings and prose; `Fira Code` strictly for IDE chrome, filenames, code, and chips

## Colors

Coastal dual-theme palette centered on **Aqua Splash (`#85CED1`)**.

### Primary
- **Aqua Splash** (`#85CED1`): Primary CTA fill, `2.5px` active markers, status dot, dark-mode accent text (`#6EC0C4` / `#9AD8DB` hover).
- **Deep Lagoon Teal** (`#236B70` Light / `#85CED1` Dark): Text accent (`--accent-text`, ≥5.7:1) for links, `//` eyebrows, and `:focus-visible` rings.
- **Tidal Wash** (`rgba(133, 206, 209, 0.24)` / `rgba(133, 206, 209, 0.16)`): Selected Explorer row and the lead chip fill.

### Neutral
- **Surfaces:** Canvas (`#FAF7F0` / `#152227`), Sidebar (`#F5F1E7` / `#121E23`), Chrome (`#F1ECE1` / `#101A1E`; Light Status Bar `#EDF6F6` + `#265358` ink), Elevated (`#FFFFFF` / `#1B2B31`).
- **Ink:** Primary (`#16272C` / `#F5F3EC`; `#12262B` / `#0E1B1F` on `#85CED1`, >8.7:1 AAA), Secondary (`#53666B` / `#99B0B5`), Muted (`#5C6E73` / `#7D969B`, ≥4.7:1).
- **Borders & States:** Hairline `--border-subtle` (`rgba(27, 45, 50, 0.11)` / `rgba(236, 243, 243, 0.09)`), Strong `--border-strong` (`rgba(27, 45, 50, 0.20)` / `rgba(236, 243, 243, 0.18)`; secondary buttons, scrollbars), Control `--border-control` (`#75888D` / `#657E83`; checkbox and text input borders, at least 3:1 against every surface they sit on), Accent-wash ink `--accent-wash-text` (`#16464A` / `#A7DFE1`) for text on Tidal Wash, Success (`#1F7A5C` / `#5CD1A7`), Warning (`#9A6316` / `#E6C98C`), Error (`#B83B2E` / `#F08A7B`).

### Named Rules
**The Surface-vs-Ink Accent Rule.** Never place `#85CED1` text on light grounds (1.67:1); pair `#85CED1` fills with `#12262B` ink and use `#236B70` for light-mode accent text.

## Typography

**Display & Body Font:** `Figtree` (`system-ui, sans-serif`)
**Label/Mono Font:** `Fira Code` (`ui-monospace, monospace`)

**Character:** `Figtree` brings warm editorial clarity to prose; `Fira Code` frames the IDE shell and syntax blocks.

### Hierarchy
- **Display** (`Figtree` 700, `clamp(2.25rem, 4.6vw, 3.5rem)`, 1.08), **Headline** (650, `clamp(1.35rem, 2vw, 1.75rem)`, 1.24), **Title** (600, `1.125rem`, 1.35), **Body** (400, `1rem`, 1.62, max `62ch`), **IDE & Code** (`Fira Code` 400–600, `0.75rem–0.875rem`, 1.5).

### Named Rules
**The Chrome-vs-Canvas Font Split Rule.** `Fira Code` is restricted to IDE chrome, filenames, syntax blocks, `//` eyebrows, and chips.

## Layout

Desktop (`> 768px`) `100dvh` shell: `38px` Titlebar (`44px` on phones and touch devices) + workspace (`48px` Activity Bar + `240px` collapsible Sidebar + `40px` Tab Bar + scrollable Canvas) + `28px` Status Bar. Projects, About Me and Contact fill the Canvas and lay themselves out by their own width (see Responsive layout): Projects is a split pane or a peek list, not a card grid. Tablet (`≤ 768px`) uses an overlay Sidebar drawer; mobile (`≤ 640px`) docks a `48px` Activity Bar.

### Responsive layout
Projects, About Me and Contact switch layout on the width of their own content pane, not the window. A shared hook (`useContainerNarrow`) measures the view's root element and treats `0 < width ≤ 720px` as narrow; an unmeasured pane renders the wide layout. No `@media` or `@container` rule switches these views (only `prefers-reduced-motion`), and each root exposes `data-layout="wide|narrow"`.
- **Wide (`> 720px`):** Projects is a split pane (project list beside a preview). About Me keeps a sticky identity column beside the content. Contact keeps the form beside a sticky live code preview.
- **Narrow (`≤ 720px`):** one column. Projects becomes a peek list where one row opens in place to its summary. About Me shows peek cards that open in place. Contact shows quick actions with a collapsible peek preview, and the form is not remounted when the pane resizes, so typed values survive. Every interactive target is at least `44px` high.
- **Sidebar drawer:** the overlay drawer keeps its own window breakpoint (`768px`); it is a separate concern from the pane rule above.

## Elevation & Depth

Flat at rest with 1px hairlines and no drop shadows. Hover changes background only (`--bg-hover`); cards and rows do not move. Two small exceptions: the arrow icon in a Welcome button nudges `2–3px` on hover, and a pressed button scales to `0.97`. Reduced motion removes both.

### Named Rules
**The No-Neon-Glow Rule.** No accent glow shadows; reserve accent outlines for `2px` `:focus-visible` rings.

## Shapes

`0px` flush IDE panes; `4px` chips; `6px–8px` controls; `10px` peek list and split-pane browser frame, `8px` screenshots (`16:10` in the peek list, `16:9` in the split pane, `object-fit: cover`); `2.5px` `#85CED1` active bars.

## Components

### Buttons
- **Shape:** `8px` radius on Welcome and Project actions, `6px` on form controls; `44px` minimum height (touch target).
- **Primary:** Aqua Splash fill with `#12262B` ink (Light) / `#0E1B1F` (Dark), `Figtree` 600 at `1rem` (`0.9375rem` on the Welcome actions), `0 20px` padding. Hover shifts to the `--accent-fill-hover` step; no glow.
- **Secondary:** Elevated fill, `1px solid var(--border-strong)`, primary ink; hover uses the `--bg-hover` wash.
- **Text link:** the Welcome `CV.pdf` link is not a button: `Fira Code` `0.875rem`, accent text, no side padding and a `44px` tall box. When the action row wraps, its text lines up with the left edge of the buttons.
- **Focus:** `2px solid var(--accent-text)` outline at `2px` offset on every interactive element. Disabled and sending states keep the shape and dim to `0.8`.

### Chips
- **Style:** one shared chip (`src/styles/chips.css`): `Fira Code` `11px`, `4px` radius, `2px 8px` padding. Projects (summary, peek rows, empty-state filters), About Me highlights and the Core Stack all use it, with `--tag-neutral-bg` and `--text-secondary`.
- **Lead:** only a list marked `chip-list--lead` (the project summary and the About Me highlights) gives its first chip Tidal Wash with `--accent-wash-text`; peek rows, Core Stack and empty-state filters stay all neutral. The `+n` overflow count has no fill.

### Cards / Containers
- **Corner Style:** `8px` for About Me, success and code-preview cards; `12px` for the Projects empty-state card.
- **Background:** `--bg-elevated` on `--bg-canvas`, divided by `1px solid var(--border-subtle)`. No drop shadow at rest or on hover.

### Inputs / Fields
- **Style:** `--bg-elevated` fill, `1px solid var(--border-control)`, `6px` radius, `Figtree` `1rem` text, `44px` minimum height; labels are `Fira Code` code-style names (`_name`, `_email`, `_message`).
- **Focus:** `2px` `--accent-text` outline with an `--accent-text` border.
- **Error / Disabled:** `aria-invalid="true"` swaps the border to `--status-error` and shows the message below the field. A failed send shows a `role="alert"` banner with a `--status-error` border; a slow send shows a `role="status"` banner with a `--status-warning` border. Typed values are never cleared on failure.

### Navigation
- **Style:** `Fira Code` chrome. Activity Bar buttons use `Lucide` line icons (`22px`, `1.75` stroke) in `--text-muted` when idle and `--text-primary` when active, with a `2.5px` Aqua Splash marker. Tabs use the same marker. The Explorer is a custom WAI-ARIA tree with `36px` rows; Filter rows are `32px`. Rows have `6px` radius and a `--bg-hover` wash. At `768px` and below the Sidebar becomes an overlay drawer.
- **Titlebar:** window dots, the workspace title, and the `CV.pdf` and GitHub links. At `640px` and below the title shortens to `nguyen-duy-nhan` (the `cousins-ide` suffix would truncate beside the links), the GitHub label is icon-only, and the bar grows to `44px` so both links are full-size targets. Touch devices get the `44px` bar at any width. Wider screens with a mouse keep the full title at `38px`.

### Filter Sidebar
The Projects sidebar (`FILTER BY STACK`) lists one checkbox row per technology. Its heading row has a fixed `36px` height and holds the title on the left and, only while a filter is active, **Clear** on the right: accent text with a Tidal Wash count pill. The list below never moves when Clear appears, and no space is reserved for it. A `::after` extends its hit area to `44px` without growing the button.

Each row ends with a faceted count: the number of currently visible projects (the active filters are AND-ed) that carry the tag, which is also the result size if that tag is added next. It is `Fira Code` `11px`, `--text-muted`, right-aligned, with tabular numbers, and `aria-hidden`; the checkbox keeps its plain name and points `aria-describedby` at hidden text such as "6 projects". A tag with no visible match stays enabled and its label dims to `--text-muted` (never opacity, to keep AA contrast). On row hover the count steps up to `--text-secondary`.

### Live Code Preview
The Contact view mirrors the typed form values as a JavaScript snippet. Its tokens (`token-keyword`, `token-string`, `token-number`, `token-comment`, `token-property`) map to `--syntax-keyword`, `--syntax-string`, `--syntax-number`, `--syntax-comment` and `--syntax-property` (`#16272C` / `#DCE7E8`), so the block follows both themes with no highlighter library. The snippet is a fixed token model shared with the Welcome card: one row per source line, a decorative `aria-hidden` line number beside a code cell that wraps (`pre-wrap`, `overflow-wrap: anywhere`), and typed values escaped like JavaScript string literals (a typed line break shows as `\n`, never as a second row).

### Companion & Welcome Tide
- **Companion (`Companion`)**: the visitor chooses one of five in the Companion sidebar (`CompanionPicker`; the choice is kept in `localStorage`): hermit crab (default), cat, dog, octopus, penguin. All share one rig (`Companion.css`) and every mood; each has its own drawing, idle acts, greeting and hideout in `companion/figures/`, and wears some stitching. Acts: hermit crab walks sideways, blows bubbles, tries on another shell, tucks in; cat washes its face, plays with yarn, pushes a mug off the edge, hunts a laser dot; dog catches a ball, scratches its ear, digs up a bone, shakes itself dry; octopus juggles the stack, changes colour, jets up on ink, gets out of a jar; penguin waddles, catches a fish, slides on its belly, enjoys the snow. Hideouts: the shell, a box, its own paws, ink, a snow heap. Decorative, `aria-hidden`, same colours in both themes. Moods: `idle` (its own acts in turn, with a rest between them; asleep in the dark theme), `watch` (follows the tide, jumps at the impact), `wave` (message sent), `hide` (no matching project), `duck` and `glance` (project or screenshot changed). On Projects it stands on the browser frame (`ProjectCompanion`) and moves to the Live Demo button to wave while that link is hovered or focused. On Contact it stands on the message preview (`ContactCompanion`), taps a small keyboard (`type`) once for each key the visitor presses, one hand after the other, and hides while a send error shows. On About Me it stands beside the CV link, waves while that link is hovered or focused, and mends its stitching while the garment technology card is hovered. One companion per view, besides the picker, where only the one just chosen moves: it waves and plays its first act.
- **Tide (`StackTide`)**: one 9s run per visit, then still. A simulated wave (shallow water equations, `tide.ts`) enters on the left, grows, breaks on the right wall and washes back, carrying the core stack icons. It always passes behind the content; the companion stops or replays it. Reduced motion: still water until the visitor clicks the companion.

## Do's and Don'ts

### Do:
- **Do** pair `#85CED1` fills with `#12262B` / `#0E1B1F` ink and drive the Explorer tree (a custom WAI-ARIA tree) and syntax blocks from CSS variables.

### Don't:
- **Don't** place `#85CED1` text on light surfaces or retain legacy purple/neon tokens and `width` / `scale(0)` animations.
