import type { Key } from "react";
import {
  WORKSPACE_FILES,
  type ChildrenType,
  type TabFileKey,
} from "../../constants/constants";

export type OpenableFileKey = Exclude<TabFileKey, "welcome">;

export const isTabFileKey = (key: Key): key is TabFileKey =>
  typeof key === "string" && Object.prototype.hasOwnProperty.call(WORKSPACE_FILES, key);

export const isOpenableFileKey = (key: Key): key is OpenableFileKey =>
  isTabFileKey(key) && key !== "welcome";

/** The key of the active tab, or "welcome" when no tab is open. */
export const getActiveFileKey = (tabs: ChildrenType[]): TabFileKey => {
  const activeKey = tabs.find((tab) => tab.isActive)?.key;
  return activeKey !== undefined && isTabFileKey(activeKey)
    ? activeKey
    : "welcome";
};

/**
 * Returns a new tab list in which `target` is the only active tab. If a tab
 * with the same key is already open it is focused in place; otherwise
 * `target` is appended. Neither the input array nor its tab objects are
 * mutated.
 */
export const openOrFocusTab = (
  tabs: ChildrenType[],
  target: ChildrenType
): ChildrenType[] => {
  const isOpen = tabs.some((tab) => tab.key === target.key);
  const focused = tabs.map((tab) => ({
    ...tab,
    isActive: tab.key === target.key,
  }));
  return isOpen ? focused : [...focused, { ...target, isActive: true }];
};

/**
 * Returns a new tab list without `keyToClose`. When the closed tab was
 * active, the tab that takes its position (or the new last tab) becomes
 * active. Closing an inactive tab keeps the current active tab. Neither the
 * input array nor its tab objects are mutated.
 */
export const closeTab = (
  tabs: ChildrenType[],
  keyToClose: Key
): ChildrenType[] => {
  const closingIndex = tabs.findIndex((tab) => tab.key === keyToClose);
  if (closingIndex === -1) return tabs;

  const remaining = tabs.filter((tab) => tab.key !== keyToClose);
  if (!tabs[closingIndex].isActive) return remaining;

  const nextActiveIndex = Math.min(closingIndex, remaining.length - 1);
  return remaining.map((tab, index) => ({
    ...tab,
    isActive: index === nextActiveIndex,
  }));
};

/** Id of the single tabpanel that shows the active tab's content. */
export const WORKSPACE_PANEL_ID = "workspace-tabpanel";

export const getTabId = (key: Key): string => `workspace-tab-${key}`;
