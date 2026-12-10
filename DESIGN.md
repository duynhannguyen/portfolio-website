<!-- SEED: established with the user before implementation; re-run $impeccable document once there's code to capture the actual tokens and components. -->
---
name: Nguyen Duy Nhan — Cousins Coastal IDE Portfolio
description: Sunlit coastal calm meets precision multi-tab code workspace, anchored on PANTONE 14-4812 Aqua Splash.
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
- **Tidal Wash** (`rgba(133, 206, 209, 0.24)` / `rgba(133, 206, 209, 0.16)`): Selected Explorer row and primary chip fill.

### Neutral
- **Surfaces:** Canvas (`#FAF7F0` / `#152227`), Sidebar (`#F5F1E7` / `#121E23`), Chrome (`#F1ECE1` / `#101A1E`; Light Status Bar `#EDF6F6` + `#265358` ink), Elevated (`#FFFFFF` / `#1B2B31`).
- **Ink:** Primary (`#16272C` / `#F5F3EC`; `#12262B` / `#0E1B1F` on `#85CED1`, >8.7:1 AAA), Secondary (`#53666B` / `#99B0B5`), Muted (`#5C6E73` / `#7D969B`, ≥4.7:1).
- **Borders & States:** Hairline (`rgba(27, 45, 50, 0.11)` / `rgba(236, 243, 243, 0.09)`), Success (`#1F7A5C` / `#5CD1A7`), Warning (`#9A6316` / `#E6C98C`), Error (`#B83B2E` / `#F08A7B`).

### Named Rules
**The Surface-vs-Ink Accent Rule.** Never place `#85CED1` text on light grounds (1.67:1); pair `#85CED1` fills with `#12262B` ink and use `#236B70` for light-mode accent text.

## Typography

**Display & Body Font:** `Figtree` (`system-ui, sans-serif`)
**Label/Mono Font:** `Fira Code` (`ui-monospace, monospace`)

**Character:** `Figtree` brings warm editorial clarity to prose; `Fira Code` frames the IDE shell and syntax blocks.

### Hierarchy
- **Display** (`Figtree` 700, `clamp(2.25rem, 3.6vw, 3.25rem)`, 1.12), **Headline** (650, `clamp(1.35rem, 2vw, 1.75rem)`, 1.24), **Title** (600, `1.125rem`, 1.35), **Body** (400, `1rem`, 1.62, max `62ch`), **IDE & Code** (`Fira Code` 400–600, `0.75rem–0.875rem`, 1.5).

### Named Rules
**The Chrome-vs-Canvas Font Split Rule.** `Fira Code` is restricted to IDE chrome, filenames, syntax blocks, `//` eyebrows, and chips.

## Layout

Desktop (`> 768px`) `100dvh` shell: `38px` Titlebar + workspace (`48px` Activity Bar + `240px` collapsible Sidebar + `38px` Tab Bar + scrollable Canvas) + `28px` Status Bar. Projects use `repeat(auto-fill, minmax(300px, 1fr))` (`24px` gap). Tablet (`≤ 768px`) uses an overlay Sidebar drawer; mobile (`≤ 640px`) docks a `48px` Activity Bar and stacks split views.

## Elevation & Depth

Flat at rest with 1px hairlines; soft hover shadow (`0 10px 24px -6px rgba(22, 39, 44, 0.10)` Light / `0 12px 28px -6px rgba(6, 14, 17, 0.45)` Dark) + `translateY(-2px)` on cards.

### Named Rules
**The No-Neon-Glow Rule.** No accent glow shadows; reserve accent outlines for `2px` `:focus-visible` rings.

## Shapes

`0px` flush IDE panes; `6px–8px` controls and chips; `10px–12px` cards (`16:10` `object-fit: cover`); `2.5px` `#85CED1` active bars.

## Do's and Don'ts

### Do:
- **Do** pair `#85CED1` fills with `#12262B` / `#0E1B1F` ink and sync Ant Design `Tree` + syntax blocks to CSS variables.

### Don't:
- **Don't** place `#85CED1` text on light surfaces or retain legacy purple/neon tokens and `width` / `scale(0)` animations.
