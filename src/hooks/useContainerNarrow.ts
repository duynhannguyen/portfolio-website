import { useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { CONTAINER_NARROW_MAX_WIDTH } from "../constants/constants";

/**
 * Tracks whether the referenced element is narrow, by its own measured width
 * rather than the window width. An unmeasured element (width 0, no
 * ResizeObserver, jsdom) counts as wide.
 */
export const useContainerNarrow = <T extends HTMLElement = HTMLDivElement>(): {
  ref: RefObject<T>;
  isNarrow: boolean;
} => {
  const ref = useRef<T>(null);
  const [isNarrow, setIsNarrow] = useState(false);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === "undefined") return;

    const measure = () => {
      const width = element.getBoundingClientRect().width;
      setIsNarrow(width > 0 && width <= CONTAINER_NARROW_MAX_WIDTH);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, isNarrow };
};
