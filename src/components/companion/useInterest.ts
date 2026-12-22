import { useState } from "react";
import type { FocusEvent, PointerEvent } from "react";

/**
 * Whether the visitor points at or focuses a link, with the handlers for that link.
 * Hover and keyboard focus each keep the interest; it stops after both end.
 */
export const useInterest = (onChange?: (interested: boolean) => void) => {
  const [isInterested, setIsInterested] = useState(false);
  const show = (interested: boolean) => {
    setIsInterested(interested);
    onChange?.(interested);
  };
  const interestHandlers = {
    onPointerEnter: () => show(true),
    onPointerLeave: ({ currentTarget }: PointerEvent<HTMLElement>) =>
      show(currentTarget.matches(":focus-visible")),
    onFocus: () => show(true),
    onBlur: ({ currentTarget }: FocusEvent<HTMLElement>) => show(currentTarget.matches(":hover")),
  };
  return { isInterested, interestHandlers };
};
