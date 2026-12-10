import { act } from "@testing-library/react";

type ObserverCallback = () => void;

/**
 * Fakes element measurement for jsdom: every element reports `width` from
 * getBoundingClientRect, and ResizeObserver callbacks run when `setWidth`
 * is called (inside `act`, so React state updates flush).
 */
export const installContainerWidth = (initialWidth = 0) => {
  const originalRect = HTMLElement.prototype.getBoundingClientRect;
  const originalObserver = globalThis.ResizeObserver;
  const callbacks = new Set<ObserverCallback>();
  let width = initialWidth;

  HTMLElement.prototype.getBoundingClientRect = function () {
    return {
      width,
      height: 0,
      top: 0,
      left: 0,
      right: width,
      bottom: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect;
  };

  globalThis.ResizeObserver = class FakeResizeObserver {
    private readonly callback: ObserverCallback;

    constructor(callback: ObserverCallback) {
      this.callback = callback;
      callbacks.add(callback);
    }

    observe() {}
    unobserve() {}
    disconnect() {
      callbacks.delete(this.callback);
    }
  } as unknown as typeof ResizeObserver;

  return {
    setWidth(next: number) {
      width = next;
      act(() => {
        callbacks.forEach((callback) => callback());
      });
    },
    restore() {
      HTMLElement.prototype.getBoundingClientRect = originalRect;
      globalThis.ResizeObserver = originalObserver;
      callbacks.clear();
    },
  };
};
