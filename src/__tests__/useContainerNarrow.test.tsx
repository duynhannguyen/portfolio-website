import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useContainerNarrow } from "../hooks/useContainerNarrow";
import { installContainerWidth } from "../test/containerWidth";

const Probe = () => {
  const { ref, isNarrow } = useContainerNarrow();
  return (
    <div
      ref={ref}
      data-testid="probe"
      data-layout={isNarrow ? "narrow" : "wide"}
    />
  );
};

const layout = () => screen.getByTestId("probe").getAttribute("data-layout");

describe("useContainerNarrow", () => {
  let restore: (() => void) | undefined;

  afterEach(() => {
    restore?.();
    restore = undefined;
  });

  it("treats an unmeasured container (width 0) as wide", () => {
    const dom = installContainerWidth(0);
    restore = dom.restore;
    render(<Probe />);
    expect(layout()).toBe("wide");
  });

  it.each([
    [500, "narrow"],
    [720, "narrow"],
    [721, "wide"],
    [1200, "wide"],
  ])("width %i is %s on mount", (width, expected) => {
    const dom = installContainerWidth(width);
    restore = dom.restore;
    render(<Probe />);
    expect(layout()).toBe(expected);
  });

  it("flips when the container is resized", () => {
    const dom = installContainerWidth(900);
    restore = dom.restore;
    render(<Probe />);
    expect(layout()).toBe("wide");

    dom.setWidth(500);
    expect(layout()).toBe("narrow");

    dom.setWidth(900);
    expect(layout()).toBe("wide");
  });

  it("does not throw and stays wide when ResizeObserver is missing", () => {
    const original = globalThis.ResizeObserver;
    // @ts-expect-error simulate an environment without ResizeObserver
    delete globalThis.ResizeObserver;
    try {
      render(<Probe />);
      expect(layout()).toBe("wide");
    } finally {
      globalThis.ResizeObserver = original;
    }
  });

  it("disconnects the observer on unmount", () => {
    const dom = installContainerWidth(900);
    restore = dom.restore;
    const Fake = globalThis.ResizeObserver;
    const disconnect = vi.fn();
    globalThis.ResizeObserver = class extends Fake {
      disconnect() {
        disconnect();
        super.disconnect();
      }
    };
    const { unmount } = render(<Probe />);
    expect(disconnect).not.toHaveBeenCalled();
    unmount();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
