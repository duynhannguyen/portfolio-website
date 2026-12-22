import "./FolderStructure.css";
import type { Key, ReactNode } from "react";
import { IDE_CHROME_COPY, fileList, mainPage } from "../../constants/constants";
import ProjectFillter, { FilterClearButton } from "../projectFillter/ProjectFillter";
import CompanionPicker from "../companion/CompanionPicker";
import ContactSection from "../contactSection/ContactSection";
import { OpenableFileKey, isOpenableFileKey } from "../mainSection/workspaceTabs";
import ExplorerTree from "./ExplorerTree";

type FolderStructureProps = {
  folderTitle: string;
  selectedKey: Key[];
  onOpenFile: (fileKey: OpenableFileKey) => void;
  onClose: () => void;
  fillterOptions: string[];
  /** Visible projects per tag, for the counts beside the filter options. */
  tagCounts: Record<string, number>;
  getFillter: (option: string) => void;
  onClearFilters: () => void;
};

const SIDEBAR_HEADERS: Record<string, string> = {
  [mainPage.personal]: IDE_CHROME_COPY.sidebarHeaders.explorer,
  [mainPage.project]: IDE_CHROME_COPY.sidebarHeaders.projects,
  [mainPage.contact]: IDE_CHROME_COPY.sidebarHeaders.contact,
  [mainPage.companion]: IDE_CHROME_COPY.sidebarHeaders.companion,
};

const FolderStructure = ({
  folderTitle,
  selectedKey,
  onOpenFile,
  onClose,
  getFillter,
  fillterOptions,
  tagCounts,
  onClearFilters,
}: FolderStructureProps) => {
  const openFile = (key: Key) => {
    if (isOpenableFileKey(key)) onOpenFile(key);
  };

  let sidebarBody: ReactNode;
  switch (folderTitle) {
    case mainPage.project:
      sidebarBody = (
        <ProjectFillter
          getFillter={getFillter}
          fillterOptions={fillterOptions}
          tagCounts={tagCounts}
        />
      );
      break;
    case mainPage.contact:
      sidebarBody = <ContactSection />;
      break;
    case mainPage.companion:
      sidebarBody = <CompanionPicker />;
      break;
    default:
      sidebarBody = (
        <ExplorerTree
          folders={fileList}
          selectedKeys={selectedKey}
          onActivateFile={openFile}
          ariaLabel={IDE_CHROME_COPY.explorerTreeLabel}
        />
      );
  }

  // The Clear action sits on the heading row, so the list below never moves.
  const headerAction =
    folderTitle === mainPage.project && fillterOptions.length > 0 ? (
      <FilterClearButton
        count={fillterOptions.length}
        onClear={onClearFilters}
      />
    ) : null;

  return (
    <>
      <button
        type="button"
        className="sidebar-backdrop"
        aria-label={IDE_CHROME_COPY.closeSidebarLabel}
        onClick={onClose}
      />
      <aside className="folder-structure-wrap" aria-label={folderTitle}>
        <div className="sidebar-header">
          <h2 className="sidebar-title">
            {SIDEBAR_HEADERS[folderTitle] ?? folderTitle}
          </h2>
          {headerAction}
        </div>
        <div className="folder-wrap">{sidebarBody}</div>
      </aside>
    </>
  );
};

export default FolderStructure;
