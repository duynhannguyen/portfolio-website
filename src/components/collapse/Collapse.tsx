import { useLayoutEffect, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import "./Collapse.css";

/** The longest time in a computed `transition-duration` list ("0.18s, 120ms"), in ms. */
const longestTransitionMs = (element: Element): number =>
  Math.max(
    0,
    ...getComputedStyle(element)
      .transitionDuration.split(",")
      .map((part) => {
        const value = parseFloat(part);
        if (Number.isNaN(value)) return 0;
        return part.trim().endsWith("ms") ? value : value * 1000;
      })
  );

/**
 * Keeps closed content out of the DOM, as before, but lets it finish animating first.
 * `mounted` is whether to render at all; `expanded` is the state the CSS animates to.
 *
 * Opening mounts the content collapsed, then expands it on the next state, which the
 * forced style read below makes a real transition. Closing collapses first and unmounts
 * once the transition has played (at once when no transition runs, which is also the
 * case under reduced motion and in tests).
 */
const useCollapse = (open: boolean, onClosed?: () => void) => {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);
  const [expanded, setExpanded] = useState(open);
  if (open && !mounted) setMounted(true);

  useLayoutEffect(() => {
    const element = ref.current;
    if (open) {
      if (!expanded && element) {
        // Compute the collapsed style once, or the next state would snap instead of animate.
        element.getBoundingClientRect();
        setExpanded(true);
      }
      return;
    }
    if (expanded) {
      setExpanded(false);
      return;
    }
    const duration = element ? longestTransitionMs(element) : 0;
    if (duration === 0) {
      setMounted(false);
      return;
    }
    const timer = window.setTimeout(() => setMounted(false), duration + 50);
    return () => window.clearTimeout(timer);
  }, [open, expanded]);

  const onClosedRef = useRef(onClosed);
  useLayoutEffect(() => {
    onClosedRef.current = onClosed;
  });
  const wasMounted = useRef(mounted);
  useLayoutEffect(() => {
    if (wasMounted.current && !mounted) onClosedRef.current?.();
    wasMounted.current = mounted;
  }, [mounted]);

  return { ref, mounted, expanded };
};

type CollapseProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  open: boolean;
  /** Called after the content has collapsed and left the DOM. */
  onClosed?: () => void;
  children: ReactNode;
};

/**
 * Opens and closes its content in place. The grid row goes from 0fr to 1fr, so the height
 * is never animated, and the content fades. Other props land on the element that wraps the
 * children, which is the one to give an id, a role or padding. While it closes the content
 * is inert and hidden from assistive technology, exactly as if it were already gone.
 */
const Collapse = ({ open, onClosed, children, ...contentProps }: CollapseProps) => {
  const { ref, mounted, expanded } = useCollapse(open, onClosed);
  if (!mounted) return null;

  // `inert` is not in React 18's attribute types; an empty string switches it on.
  const closing = open ? {} : { inert: "", "aria-hidden": true };

  return (
    <div ref={ref} className="collapse" data-expanded={expanded}>
      <div className="collapse__inner">
        <div {...contentProps} {...closing}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default Collapse;
