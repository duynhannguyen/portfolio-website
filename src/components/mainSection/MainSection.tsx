import { Key, useEffect, useMemo, useRef, useState } from "react";
import AboutMe from "../aboutMe/AboutMe";
import ContentSection from "../contentSection/ContentSection";
import NavigateSection from "../navigateSection/NavigateSection";
import "./MainSection.css";
import FolderStructure from "../folderStructure/FolderStructure";
import {
  ChildrenType,
  ProjectCounts,
  TabFileKey,
  WORKSPACE_FILES,
  mainPage,
  projectList,
} from "../../constants/constants";
import WelcomePage from "../welcomePage/WelcomePage";
import WorkExperience from "../workExperience/WorkExperience";
import ContactForm from "../contactForm/ContactForm";
import {
  OpenableFileKey,
  closeTab,
  getActiveFileKey,
  getTabId,
  isTabFileKey,
  openOrFocusTab,
} from "./workspaceTabs";
import { isNarrowViewport } from "./viewport";
import {
  countProjectsByTag,
  filterProjectsByTags,
} from "../projectFillter/filterProjects";

export type MainSectionProps = {
  onActiveFileChange?: (fileKey: TabFileKey) => void;
  onVisibleProjectsChange?: (counts: ProjectCounts) => void;
};

/** Activity Bar views that open their own file when selected. */
const VIEW_FILE: Record<string, OpenableFileKey | undefined> = {
  [mainPage.personal]: "about-me",
  [mainPage.project]: "projects",
  [mainPage.contact]: "contact",
};

const createWorkspaceTab = (
  fileKey: OpenableFileKey,
  onOpenWorkExperience: () => void
): ChildrenType => {
  const { filename } = WORKSPACE_FILES[fileKey];
  switch (fileKey) {
    case "projects":
      // ContentSection renders the filtered projects for this tab.
      return { key: fileKey, title: filename, isActive: true };
    case "contact":
      return {
        key: fileKey,
        title: filename,
        component: <ContactForm />,
        isActive: true,
      };
    case "about-me":
      // Built here, not in constants: AboutMe imports its copy from constants.
      return {
        key: fileKey,
        title: filename,
        component: <AboutMe onOpenWorkExperience={onOpenWorkExperience} />,
        isActive: true,
      };
    case "work-experience":
      return {
        key: fileKey,
        title: filename,
        component: <WorkExperience />,
        isActive: true,
      };
  }
};

const MainSection = ({
  onActiveFileChange,
  onVisibleProjectsChange,
}: MainSectionProps) => {
  const [folderTitle, setFolderTitle] = useState("");
  const [tabs, setTabs] = useState<ChildrenType[]>([]);
  const [fillterOptions, setFillterOptions] = useState<string[]>([]);

  const activeFileKey = getActiveFileKey(tabs);
  const activeTab = tabs.find((tab) => tab.isActive);
  const selectedKey: Key[] = activeTab ? [activeTab.key] : [];

  const myProjects = useMemo(
    () => filterProjectsByTags(projectList, fillterOptions),
    [fillterOptions]
  );
  const tagCounts = useMemo(() => countProjectsByTag(myProjects), [myProjects]);

  useEffect(() => {
    onActiveFileChange?.(activeFileKey);
  }, [activeFileKey, onActiveFileChange]);

  const visibleProjectCount = myProjects.length;
  useEffect(() => {
    onVisibleProjectsChange?.({
      shown: visibleProjectCount,
      total: projectList.length,
    });
  }, [visibleProjectCount, onVisibleProjectsChange]);

  /**
   * Keeps an open sidebar on the section that owns the newly active file. The companion
   * picker belongs to no file, so it stays while the visitor tries it on several pages.
   */
  const syncSidebarTo = (fileKey: TabFileKey) => {
    setFolderTitle((current) =>
      current && current !== mainPage.companion
        ? WORKSPACE_FILES[fileKey].sidebarSection
        : current
    );
  };

  const openTabFor = (fileKey: OpenableFileKey) =>
    setTabs((current) =>
      openOrFocusTab(
        current,
        createWorkspaceTab(fileKey, handleOpenWorkExperience)
      )
    );

  /** Welcome actions: on narrow screens the sidebar is a drawer, so keep it closed. */
  const openWorkspaceFile = (fileKey: OpenableFileKey) => {
    openTabFor(fileKey);
    if (!isNarrowViewport()) {
      setFolderTitle(WORKSPACE_FILES[fileKey].sidebarSection);
    }
  };

  // The About Me button leaves the page with its tab; focus follows to the opened tab.
  const tabToFocus = useRef<TabFileKey | null>(null);
  useEffect(() => {
    if (!tabToFocus.current) return;
    document.getElementById(getTabId(tabToFocus.current))?.focus();
    tabToFocus.current = null;
  }, [tabs]);

  // Stored inside the About Me tab, so it must only rely on state setters and refs.
  const handleOpenWorkExperience = () => {
    tabToFocus.current = "work-experience";
    openWorkspaceFile("work-experience");
  };

  /** Explorer picks: the open drawer closes on narrow screens so the file is visible. */
  const openExplorerFile = (fileKey: OpenableFileKey) => {
    openTabFor(fileKey);
    setFolderTitle(
      isNarrowViewport() ? "" : WORKSPACE_FILES[fileKey].sidebarSection
    );
  };

  const clickToFolded = (title: string) => {
    if (folderTitle === title) {
      setFolderTitle("");
      return;
    }
    setFolderTitle(title);
    const fileKey = VIEW_FILE[title];
    if (fileKey) {
      openTabFor(fileKey);
    }
  };

  const selectTab = (key: Key) => {
    const target = tabs.find((tab) => tab.key === key);
    if (!target) return;
    setTabs(openOrFocusTab(tabs, target));
    if (isTabFileKey(key)) syncSidebarTo(key);
  };

  const closeTabByKey = (key: Key) => {
    const remaining = closeTab(tabs, key);
    setTabs(remaining);
    const nextActive = getActiveFileKey(remaining);
    if (nextActive !== "welcome") syncSidebarTo(nextActive);
  };

  const toggleFillter = (option: string) => {
    setFillterOptions((current) =>
      current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option]
    );
  };

  const clearFilters = () => setFillterOptions([]);

  return (
    <div className="main-section-wrap">
      <NavigateSection
        clickToFolded={clickToFolded}
        folderTitle={folderTitle}
      />

      {folderTitle && (
        <FolderStructure
          folderTitle={folderTitle}
          selectedKey={selectedKey}
          onOpenFile={openExplorerFile}
          onClose={() => setFolderTitle("")}
          getFillter={toggleFillter}
          fillterOptions={fillterOptions}
          tagCounts={tagCounts}
          onClearFilters={clearFilters}
        />
      )}

      {tabs.length === 0 ? (
        <section className="welcome-container">
          <WelcomePage onOpenFile={openWorkspaceFile} />
        </section>
      ) : (
        <section className="content-container">
          <ContentSection
            tabs={tabs}
            myProjects={myProjects}
            activeFilters={fillterOptions}
            onClearFilters={clearFilters}
            onSelectTab={selectTab}
            onCloseTab={closeTabByKey}
          />
        </section>
      )}
    </div>
  );
};

export default MainSection;
