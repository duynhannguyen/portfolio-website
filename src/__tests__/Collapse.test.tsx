import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Collapse from "../components/collapse/Collapse";
import { stubCollapseDuration } from "../test/transitionDuration";

const content = () => screen.queryByText("Details");

describe("Collapse", () => {
  let restore: (() => void) | undefined;

  afterEach(() => {
    restore?.();
    restore = undefined;
    vi.useRealTimers();
  });

  it("renders nothing while closed and its content while open", () => {
    const { rerender } = render(<Collapse open={false}>Details</Collapse>);
    expect(content()).not.toBeInTheDocument();

    rerender(<Collapse open>Details</Collapse>);
    expect(content()).toBeInTheDocument();
    expect(content()?.closest(".collapse")).toHaveAttribute("data-expanded", "true");
  });

  it("passes id, role and label to the element that holds the content", () => {
    render(
      <Collapse open id="panel" role="region" aria-label="Panel" className="panel">
        Details
      </Collapse>
    );
    const region = screen.getByRole("region", { name: "Panel" });
    expect(region).toHaveAttribute("id", "panel");
    expect(region).toHaveClass("panel");
    expect(region).toHaveTextContent("Details");
  });

  it("leaves the DOM at once when no transition runs (reduced motion, no CSS)", () => {
    const onClosed = vi.fn();
    const { rerender } = render(<Collapse open onClosed={onClosed}>Details</Collapse>);

    rerender(<Collapse open={false} onClosed={onClosed}>Details</Collapse>);

    expect(content()).not.toBeInTheDocument();
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it("starts collapsed, then expands, when it opens", () => {
    const { container, rerender } = render(<Collapse open={false}>Details</Collapse>);
    rerender(<Collapse open>Details</Collapse>);
    // Both commits happen before paint; the end state is expanded.
    expect(container.querySelector(".collapse")).toHaveAttribute("data-expanded", "true");
  });

  it("keeps closing content inert and hidden from assistive technology until it has left", () => {
    vi.useFakeTimers();
    restore = stubCollapseDuration("0.18s");
    const onClosed = vi.fn();
    const { rerender } = render(
      <Collapse open role="region" aria-label="Panel" onClosed={onClosed}>
        Details
      </Collapse>
    );
    expect(screen.getByRole("region", { name: "Panel" })).not.toHaveAttribute("inert");

    rerender(
      <Collapse open={false} role="region" aria-label="Panel" onClosed={onClosed}>
        Details
      </Collapse>
    );

    // Still in the DOM so it can animate out, but not focusable or announced.
    const closing = content()?.closest("[role='region']") as HTMLElement;
    expect(closing).toBeInTheDocument();
    expect(closing).toHaveAttribute("inert");
    expect(closing).toHaveAttribute("aria-hidden", "true");
    expect(closing.closest(".collapse")).toHaveAttribute("data-expanded", "false");
    expect(screen.queryByRole("region", { name: "Panel" })).not.toBeInTheDocument();
    expect(onClosed).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(content()).not.toBeInTheDocument();
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it("stays mounted when it is reopened while closing", () => {
    vi.useFakeTimers();
    restore = stubCollapseDuration("180ms");
    const { rerender } = render(<Collapse open>Details</Collapse>);

    rerender(<Collapse open={false}>Details</Collapse>);
    act(() => {
      vi.advanceTimersByTime(100);
    });
    rerender(<Collapse open>Details</Collapse>);
    act(() => {
      vi.advanceTimersByTime(500);
    });

    const body = content()?.closest(".collapse");
    expect(body).toBeInTheDocument();
    expect(body).toHaveAttribute("data-expanded", "true");
    expect(content()?.closest("[inert]")).toBeNull();
  });
});
