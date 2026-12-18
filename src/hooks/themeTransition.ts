type ViewTransitionLike = {
  ready?: Promise<unknown>;
  finished: Promise<unknown>;
  skipTransition: () => void;
};

type DocumentWithViewTransitions = Document & {
  startViewTransition?: (update: () => void) => ViewTransitionLike;
};

/** Set on the root while a theme transition runs; motion.css settles colour transitions under it. */
const TRANSITION_ATTRIBUTE = "data-theme-transition";

let running: ViewTransitionLike | null = null;

/**
 * Runs `apply` (the synchronous DOM update that switches the theme) inside a view
 * transition, so motion.css can reveal the new theme over the old one. `apply` runs
 * exactly once per call, as the transition's update callback, or immediately where
 * the View Transitions API is missing.
 *
 * Browsers ignore pointer input while a view transition runs, so a second click on
 * the toggle is simply dropped. A call that does arrive mid-transition (keyboard) finishes
 * the running one at once and starts a new one, so animations never stack; each `apply`
 * reads the latest requested theme, so the last request wins whatever order the
 * callbacks run in.
 */
export const runThemeTransition = (apply: () => void): void => {
  const doc = document as DocumentWithViewTransitions;
  if (typeof doc.startViewTransition !== "function") {
    apply();
    return;
  }

  running?.skipTransition();

  const root = document.documentElement;
  root.setAttribute(TRANSITION_ATTRIBUTE, "");

  let transition: ViewTransitionLike;
  try {
    transition = doc.startViewTransition(apply);
  } catch {
    root.removeAttribute(TRANSITION_ATTRIBUTE);
    apply();
    return;
  }

  running = transition;
  // A transition that is skipped (by the next click) rejects `ready`; that is expected.
  transition.ready?.catch(() => {});
  const settle = () => {
    // A newer transition owns the attribute now; only the latest one clears it.
    if (running !== transition) return;
    running = null;
    root.removeAttribute(TRANSITION_ATTRIBUTE);
  };
  transition.finished.then(settle, settle);
};
