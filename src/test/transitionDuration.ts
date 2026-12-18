import { vi } from "vitest";

/**
 * jsdom loads no CSS, so a Collapse always reads a zero transition-duration and leaves
 * the DOM at once. This gives `.collapse` elements the duration its stylesheet would,
 * so a test can watch the closing phase. Returns a function that undoes it.
 */
export const stubCollapseDuration = (value: string) => {
  const original = window.getComputedStyle.bind(window);
  const spy = vi
    .spyOn(window, "getComputedStyle")
    .mockImplementation((element: Element, pseudo?: string | null) => {
      const style = original(element, pseudo);
      if (!element.classList.contains("collapse")) return style;
      return new Proxy(style, {
        get: (target, property) =>
          property === "transitionDuration"
            ? value
            : (Reflect.get(target, property) as unknown),
      });
    });
  return () => spy.mockRestore();
};
