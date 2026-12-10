# Responsive Layouts for Projects, About Me and Contact — Design

Extends `2026-12-10-portfolio-redesign-design.md`. Agreed with the owner in conversation on 2026-12-10 after a throwaway prototype (commit `6035f2f` on branch `proto/projects-layout`: `src/components/project/prototype/`).

## Problem

Projects, About Me and Contact only change from several columns to one column on narrow screens (`flex-direction` / one grid column). Narrow screens get a long stack of equal boxes. The breakpoints use the window width, but the content pane is narrower than the window whenever the sidebar is open, so layouts switch at the wrong time.

## Decisions

1. **One rule for all three views.** Wide content pane: split panes, like an editor split. Narrow content pane: one row per item, and a row opens a "peek" panel in place.
2. **The breakpoint is the content pane width, not the window width.** Narrow means the measured width of the view's root element is greater than 0 and at most `CONTAINER_NARROW_MAX_WIDTH = 720` px. An unmeasured width (0, no `ResizeObserver`, jsdom) counts as wide. One hook decides in JavaScript, and CSS reads `data-layout="wide|narrow"`. No CSS media or container query switches these layouts, so the number 720 lives in one place.
3. **Projects.** Wide: P1 — file list on the left (`shopandgo.tsx`), browser-style preview on the right (address bar, large screenshot, two thumbnails, title, description, tags, `Live Demo` and `Source`, and a `export const …` code snippet). Narrow: P3 — one row per project (file name, one-line description, up to 3 tags and a `+n` count), one row open at a time, the first row open at start, the peek shows text first and then the two screenshots. The card grid is removed. The stack filter in the sidebar keeps working. The Status Bar shows `shown / total projects` on the `projects.tsx` tab.
4. **About Me.** Wide: a left column that stays in view (name, intro, stack badges, CV button) and a right column of the three cards. Narrow: the identity block on top; each card shows heading, period and summary, and its highlights open in a peek (all closed at start).
5. **Contact.** Wide: form on the left; on the right the `message.ts` preview stays in view while the page scrolls. Narrow: a row of two large quick actions on top (`mailto:` and `tel:`, from `CONTACT_INFO`), the form, and the preview as a collapsible bar of 3 lines above the submit button (a toggle button with `aria-expanded` opens it fully). The form is never remounted when the layout changes, so typed values survive.
6. The sidebar drawer keeps its own window-width breakpoint (`NARROW_VIEWPORT_MAX_WIDTH = 768`). It is a different concern.

## Not in scope

A view-mode switch (grid/list/table), one tab per project, a stepper form, a `<h1>` on Projects and Contact, landmark changes, and the `constants.tsx` ↔ `AboutMe` circular import.
