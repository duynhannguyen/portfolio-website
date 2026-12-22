import { useSyncExternalStore } from "react";

const subscribe = (listener: () => void) => {
  const themes = new MutationObserver(listener);
  themes.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => themes.disconnect();
};

/** Follows the theme from anywhere, without owning it as useTheme does. */
export const useIsDark = () =>
  useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark");
