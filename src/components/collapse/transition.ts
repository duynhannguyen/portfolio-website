/** The longest time in a computed `transition-duration` list ("0.18s, 120ms"), in ms. */
export const longestTransitionMs = (element: Element): number =>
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
