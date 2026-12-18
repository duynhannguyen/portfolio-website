import { useRef, useState } from "react";
import type { Key, KeyboardEvent } from "react";
import { FiChevronRight } from "react-icons/fi";
import FileIcon from "../fileIcon/FileIcon";
import "./ExplorerTree.css";

type ExplorerFolder = {
  title: string;
  key: Key;
  children: readonly { title: string; key: Key }[];
};

type ExplorerTreeProps = {
  folders: readonly ExplorerFolder[];
  selectedKeys: readonly Key[];
  /** Fired when a file row is clicked or activated with Enter/Space. */
  onActivateFile: (fileKey: Key) => void;
  ariaLabel: string;
};

type TreeNode = {
  key: Key;
  title: string;
  kind: "folder" | "file";
  level: 1 | 2;
  /** The folder a file sits in. */
  parentKey?: Key;
  /** 1-based position among its siblings, for aria-posinset. */
  position: number;
  siblings: number;
};

/** The rows that are on screen: every folder, plus the files of the expanded ones. */
const getVisibleNodes = (
  folders: readonly ExplorerFolder[],
  expanded: ReadonlySet<Key>
): TreeNode[] =>
  folders.flatMap((folder, folderIndex): TreeNode[] => {
    const folderNode: TreeNode = {
      key: folder.key,
      title: folder.title,
      kind: "folder",
      level: 1,
      position: folderIndex + 1,
      siblings: folders.length,
    };
    if (!expanded.has(folder.key)) return [folderNode];
    return [
      folderNode,
      ...folder.children.map(
        (file, fileIndex): TreeNode => ({
          key: file.key,
          title: file.title,
          kind: "file",
          level: 2,
          parentKey: folder.key,
          position: fileIndex + 1,
          siblings: folder.children.length,
        })
      ),
    ];
  });

/**
 * Explorer tree following the WAI-ARIA tree pattern: one tab stop (roving
 * tabindex), Up/Down/Home/End move, Right/Left expand, collapse or change
 * level, Enter/Space activate. Rows are flat siblings carrying aria-level.
 */
const ExplorerTree = ({
  folders,
  selectedKeys,
  onActivateFile,
  ariaLabel,
}: ExplorerTreeProps) => {
  // Folders start open so their files are visible without an extra click.
  const [expanded, setExpanded] = useState<ReadonlySet<Key>>(
    () => new Set(folders.map((folder) => folder.key))
  );
  const [focusedKey, setFocusedKey] = useState<Key | null>(null);
  const rowRefs = useRef(new Map<Key, HTMLDivElement>());

  const nodes = getVisibleNodes(folders, expanded);
  // Roving tabindex: the row last focused, else the selected file, else the first row.
  const tabStopKey = nodes.some((node) => node.key === focusedKey)
    ? focusedKey
    : (nodes.find((node) => selectedKeys.includes(node.key)) ?? nodes[0])?.key;

  const setFolderExpanded = (folderKey: Key, open: boolean) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (open) next.add(folderKey);
      else next.delete(folderKey);
      return next;
    });

  const focusRow = (key: Key | undefined) => {
    if (key === undefined) return;
    setFocusedKey(key);
    rowRefs.current.get(key)?.focus();
  };

  const activate = (node: TreeNode) => {
    if (node.kind === "folder") setFolderExpanded(node.key, !expanded.has(node.key));
    else onActivateFile(node.key);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>, node: TreeNode, index: number) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const isOpenFolder = node.kind === "folder" && expanded.has(node.key);
    switch (event.key) {
      case "ArrowDown":
        focusRow(nodes[index + 1]?.key);
        break;
      case "ArrowUp":
        focusRow(nodes[index - 1]?.key);
        break;
      case "Home":
        focusRow(nodes[0]?.key);
        break;
      case "End":
        focusRow(nodes[nodes.length - 1]?.key);
        break;
      case "ArrowRight":
        if (node.kind !== "folder") break;
        if (isOpenFolder) focusRow(nodes[index + 1]?.parentKey === node.key ? nodes[index + 1].key : undefined);
        else setFolderExpanded(node.key, true);
        break;
      case "ArrowLeft":
        if (isOpenFolder) setFolderExpanded(node.key, false);
        else focusRow(node.parentKey);
        break;
      case "Enter":
      case " ":
        activate(node);
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  return (
    <div role="tree" aria-label={ariaLabel} className="explorer-tree">
      {nodes.map((node, index) => {
        const isFolder = node.kind === "folder";
        return (
          <div
            key={node.key}
            ref={(element) => {
              if (element) rowRefs.current.set(node.key, element);
              else rowRefs.current.delete(node.key);
            }}
            role="treeitem"
            className="explorer-tree__row"
            tabIndex={node.key === tabStopKey ? 0 : -1}
            aria-level={node.level}
            aria-setsize={node.siblings}
            aria-posinset={node.position}
            aria-expanded={isFolder ? expanded.has(node.key) : undefined}
            aria-selected={isFolder ? undefined : selectedKeys.includes(node.key)}
            onClick={() => {
              setFocusedKey(node.key);
              activate(node);
            }}
            onFocus={() => setFocusedKey(node.key)}
            onKeyDown={(event) => onKeyDown(event, node, index)}
          >
            {isFolder ? (
              <FiChevronRight className="explorer-tree__chevron" aria-hidden="true" />
            ) : (
              <span className="explorer-tree__chevron" aria-hidden="true" />
            )}
            {!isFolder && <FileIcon />}
            <span className="explorer-tree__label">{node.title}</span>
          </div>
        );
      })}
    </div>
  );
};

export default ExplorerTree;
