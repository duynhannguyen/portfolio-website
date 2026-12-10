import "./FolderStructure.css";
import { ConfigProvider, Tree } from "antd";
import type { TreeDataNode, TreeProps } from "antd";
import { Key, ReactNode, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { IDE_CHROME_COPY, fileList, mainPage } from "../../constants/constants";
import ProjectFillter from "../projectFillter/ProjectFillter";
import ContactSection from "../contactSection/ContactSection";
import { OpenableFileKey, isOpenableFileKey } from "../mainSection/workspaceTabs";

type FolderStructureProps = {
  folderTitle: string;
  selectedKey: Key[];
  onOpenFile: (fileKey: OpenableFileKey) => void;
  onClose: () => void;
  fillterOptions: string[];
  getFillter: (option: string) => void;
  onClearFilters: () => void;
};

const SIDEBAR_HEADERS: Record<string, string> = {
  [mainPage.personal]: IDE_CHROME_COPY.sidebarHeaders.explorer,
  [mainPage.project]: IDE_CHROME_COPY.sidebarHeaders.projects,
  [mainPage.contact]: IDE_CHROME_COPY.sidebarHeaders.contact,
};

/** Explorer tree data derived from the (never mutated) `fileList` constant. */
const TREE_DATA: TreeDataNode[] = fileList.map((folder) => ({
  title: folder.title,
  key: folder.key,
  children: folder.children.map((file) => ({
    title: file.title,
    key: file.key,
    isLeaf: true,
  })),
}));

const EXPLORER_TREE_THEME = { token: { fontFamily: "var(--font-mono)" } };

const FolderStructure = ({
  folderTitle,
  selectedKey,
  onOpenFile,
  onClose,
  getFillter,
  fillterOptions,
  onClearFilters,
}: FolderStructureProps) => {
  // bio/ is open by default so about-me.md is visible without an extra click.
  const [expandTree, setExpandTree] = useState<Key[]>(["bio"]);

  const onSelect: TreeProps["onSelect"] = (_selectedKeys, info) => {
    const { key, children } = info.node;
    if (children) {
      setExpandTree((current) =>
        current.includes(key)
          ? current.filter((expanded) => expanded !== key)
          : [...current, key]
      );
      return;
    }
    if (isOpenableFileKey(key)) onOpenFile(key);
  };

  let sidebarBody: ReactNode;
  switch (folderTitle) {
    case mainPage.project:
      sidebarBody = (
        <ProjectFillter
          getFillter={getFillter}
          fillterOptions={fillterOptions}
          onClearFilters={onClearFilters}
        />
      );
      break;
    case mainPage.contact:
      sidebarBody = <ContactSection />;
      break;
    default:
      sidebarBody = (
        <ConfigProvider theme={EXPLORER_TREE_THEME}>
          <Tree
            className="folder-structure"
            blockNode
            switcherIcon={<FiChevronDown aria-hidden="true" />}
            onSelect={onSelect}
            onExpand={setExpandTree}
            treeData={TREE_DATA}
            expandedKeys={expandTree}
            selectedKeys={selectedKey}
          />
        </ConfigProvider>
      );
  }

  return (
    <>
      <button
        type="button"
        className="sidebar-backdrop"
        aria-label={IDE_CHROME_COPY.closeSidebarLabel}
        onClick={onClose}
      />
      <aside className="folder-structure-wrap" aria-label={folderTitle}>
        <h2 className="sidebar-title">{SIDEBAR_HEADERS[folderTitle] ?? folderTitle}</h2>
        <div className="folder-wrap">{sidebarBody}</div>
      </aside>
    </>
  );
};

export default FolderStructure;
