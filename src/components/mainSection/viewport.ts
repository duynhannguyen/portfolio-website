import { NARROW_VIEWPORT_MAX_WIDTH } from "../../constants/constants";

/**
 * True when the sidebar is an overlay drawer (narrow viewport). Guarded because
 * `window.matchMedia` is undefined in jsdom.
 */
export const isNarrowViewport = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia(`(max-width: ${NARROW_VIEWPORT_MAX_WIDTH}px)`).matches;
