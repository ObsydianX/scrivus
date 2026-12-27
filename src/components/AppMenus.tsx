import { t } from '../localization'
import type { RefObject } from 'react'

export function AppMenus({
  projectOpen,
  fileMenuOpen,
  projectMenuOpen,
  reviewMenuOpen,
  worldMenuOpen,
  editMenuOpen,
  helpMenuOpen,
  fileMenuRef,
  projectMenuRef,
  reviewMenuRef,
  worldMenuRef,
  editMenuRef,
  helpMenuRef,
  canUndo,
  canRedo,
  onFileMenuToggle,
  onProjectMenuToggle,
  onReviewMenuToggle,
  onWorldMenuToggle,
  onEditMenuToggle,
  onHelpMenuToggle,
  onNewProject,
  onOpenProject,
  onNewProjectFromWordDoc,
  onOpenReviewPackage,
  onImportReviewComments,
  onExportReviewComments,
  onImportWorldBundle,
  onExportWorldBundle,
  onCloseProject,
  onBackupNow,
  onRestoreBackup,
  onRestoreBackupPicker,
  onCompile,
  onExit,
  onUndo,
  onRedo,
  onSelectAll,
  onProjectSettings,
  onPreferences,
  onSearch,
  onFindReplace,
  canUseFindReplace,
  onAbout,
  onCheckForUpdates,
  reviewMode,
}: {
  projectOpen: boolean
  reviewMode: boolean
  fileMenuOpen: boolean
  projectMenuOpen: boolean
  reviewMenuOpen: boolean
  worldMenuOpen: boolean
  editMenuOpen: boolean
  helpMenuOpen: boolean
  fileMenuRef: RefObject<HTMLDivElement | null>
  projectMenuRef: RefObject<HTMLDivElement | null>
  reviewMenuRef: RefObject<HTMLDivElement | null>
  worldMenuRef: RefObject<HTMLDivElement | null>
  editMenuRef: RefObject<HTMLDivElement | null>
  helpMenuRef: RefObject<HTMLDivElement | null>
  canUndo: boolean
  canRedo: boolean
  onFileMenuToggle: () => void
  onProjectMenuToggle: () => void
  onReviewMenuToggle: () => void
  onWorldMenuToggle: () => void
  onEditMenuToggle: () => void
  onHelpMenuToggle: () => void
  onNewProject: () => void
  onOpenProject: () => void
  onNewProjectFromWordDoc: () => void
  onOpenReviewPackage: () => void
  onImportReviewComments: () => void
  onExportReviewComments: () => void
  onImportWorldBundle: () => void
  onExportWorldBundle: () => void
  onCloseProject: () => void
  onBackupNow: () => void
  onRestoreBackup: () => void
  onRestoreBackupPicker: () => void
  onCompile: () => void
  onExit: () => void
  onUndo: () => void
  onRedo: () => void
  onSelectAll: () => void
  onProjectSettings: () => void
  onPreferences: () => void
  onSearch: () => void
  onFindReplace: () => void
  canUseFindReplace: boolean
  onAbout: () => void
  onCheckForUpdates: () => void
}) {
  const anyMenuOpen = fileMenuOpen || editMenuOpen || projectMenuOpen || worldMenuOpen || reviewMenuOpen || helpMenuOpen

  const MenuLabel = ({ label, shortcut }: { label: string; shortcut?: string }) => (
    <>

      <span>{label}</span>

      {shortcut && <span className="menu-shortcut">{shortcut}</span>}

    </>
  )

  return (
    <>

      <div className={`menu-item${fileMenuOpen ? ' open' : ''}`} ref={fileMenuRef}>
        <button onMouseEnter={() => { if (anyMenuOpen && !fileMenuOpen) onFileMenuToggle() }} onClick={onFileMenuToggle}>{t("navigation.menus.file")}</button>
        {fileMenuOpen && (
          <div className="menu-dropdown">
            <button onClick={onNewProject}>
              <MenuLabel label={t("navigation.menus.new.project")} shortcut="Ctrl+N" />
            </button>
            <button onClick={onOpenProject}>
              <MenuLabel label={t("navigation.menus.open.project")} shortcut="Ctrl+O" />
            </button>
            <button onClick={onNewProjectFromWordDoc}>{t("navigation.menus.new.project.from.word.doc")}</button>
            <button onClick={onOpenReviewPackage}>{t("navigation.menus.open.review.package")}</button>
            <div className="sep" />
            <button onClick={onCloseProject} disabled={!projectOpen}>
              <MenuLabel label={t("navigation.menus.close.project")} shortcut="Ctrl+W" />
            </button>
            <div className="sep" />
            <button onClick={onExit}>{t("navigation.menus.exit")}</button>
          </div>
        )}
      </div>



      <div className={`menu-item${editMenuOpen ? ' open' : ''}`} ref={editMenuRef}>
        <button onMouseEnter={() => { if (anyMenuOpen && !editMenuOpen) onEditMenuToggle() }} onClick={onEditMenuToggle}>{t("navigation.menus.edit")}</button>
        {editMenuOpen && (
          <div className="menu-dropdown">
            <button onClick={onUndo} disabled={!projectOpen || !canUndo}>
              {t("navigation.menus.undo")}
            </button>
            <button onClick={onRedo} disabled={!projectOpen || !canRedo}>
              {t("navigation.menus.redo")}
            </button>
            <button onClick={onSelectAll} disabled={!projectOpen}>
              {t("navigation.menus.select.all")}
            </button>
            <div className="sep" />
            <button onClick={onProjectSettings} disabled={!projectOpen || reviewMode}>
              <MenuLabel label={t("navigation.menus.project.settings")} shortcut="Ctrl+Alt+P" />
            </button>
            <button onClick={onPreferences}>
              <MenuLabel label={t("navigation.menus.preferences")} shortcut="Ctrl+P" />
            </button>
            <div className="sep" />
            <button onClick={onSearch} disabled={!projectOpen || reviewMode}>
              <MenuLabel label={t("navigation.menus.search.project")} shortcut="Ctrl+F" />
            </button>
            <button onClick={onFindReplace} disabled={!canUseFindReplace}>
              <MenuLabel label={t("navigation.menus.find.replace")} shortcut="Ctrl+H" />
            </button>
          </div>
        )}
      </div>



      <div className={`menu-item${projectMenuOpen ? ' open' : ''}`} ref={projectMenuRef}>
        <button onMouseEnter={() => { if (anyMenuOpen && !projectMenuOpen) onProjectMenuToggle() }} onClick={onProjectMenuToggle}>{t("navigation.menus.project")}</button>
        {projectMenuOpen && (
          <div className="menu-dropdown">
            <button onClick={onCompile} disabled={!projectOpen || reviewMode}>{t("navigation.menus.compile")}</button>
            <div className="sep" />
            <button onClick={onBackupNow} disabled={!projectOpen || reviewMode}>{t("navigation.menus.back.up.now")}</button>
            <button onClick={onRestoreBackupPicker} disabled={!projectOpen || reviewMode}>{t("navigation.menus.restore.backup")}</button>
            <button onClick={onRestoreBackup} disabled={!projectOpen || reviewMode}>{t("navigation.menus.restore.latest.backup")}</button>
          </div>
        )}
      </div>



      <div className={`menu-item${worldMenuOpen ? ' open' : ''}`} ref={worldMenuRef}>
        <button onMouseEnter={() => { if (anyMenuOpen && !worldMenuOpen) onWorldMenuToggle() }} onClick={onWorldMenuToggle}>{t("navigation.menus.world")}</button>
        {worldMenuOpen && (
          <div className="menu-dropdown">
            <button onClick={onImportWorldBundle} disabled={!projectOpen || reviewMode}>{t("navigation.menus.import.world")}</button>
            <button onClick={onExportWorldBundle} disabled={!projectOpen || reviewMode}>{t("navigation.menus.export.world")}</button>
          </div>
        )}
      </div>



      <div className={`menu-item${reviewMenuOpen ? ' open' : ''}`} ref={reviewMenuRef}>
        <button onMouseEnter={() => { if (anyMenuOpen && !reviewMenuOpen) onReviewMenuToggle() }} onClick={onReviewMenuToggle}>{t("navigation.menus.review")}</button>
        {reviewMenuOpen && (
          <div className="menu-dropdown">
            <button onClick={onImportReviewComments} disabled={!projectOpen || reviewMode}>{t("navigation.menus.import.review.comments")}</button>
            <button onClick={onExportReviewComments} disabled={!reviewMode}>{t("navigation.menus.export.review.comments")}</button>
          </div>
        )}
      </div>



      <div className={`menu-item${helpMenuOpen ? ' open' : ''}`} ref={helpMenuRef}>
        <button onMouseEnter={() => { if (anyMenuOpen && !helpMenuOpen) onHelpMenuToggle() }} onClick={onHelpMenuToggle}>{t("navigation.menus.help")}</button>
        {helpMenuOpen && (
          <div className="menu-dropdown">
            <button onClick={onCheckForUpdates}>{t("navigation.menus.check.for.updates")}</button>
            <div className="sep" />
            <button onClick={onAbout}>{t("navigation.menus.about.scrivus")}</button>
          </div>
        )}
      </div>

    </>
  )
}
