# Changelog

All notable Scrivus changes are tracked here.

## 0.3.6

- Developer: Added an opt-in symbol test language covering every catalog key and plural form to reveal untranslated UI text. Inline variables, expression examples, rich elements, user content, and saved language settings are preserved; normal launches remain English.

- Changed: Matched Lore's category and entry-browser header buttons to Write and Revise, with borderless styling, consistent hover colors, and collapse controls at the right edge of each header.
- Developer: Added isolated regression checks for Lore panel collapse and reclaimed entry space, Outline column combinations, Canvas/Atlas property cards, navigation/shared controls, and the remaining dialog states and actions.

- Changed: Completed app-owned UI text extraction for the remaining workspaces, status/progress messages, native-picker labels, generated feedback, and error messages. English remains the default; user content, stored identifiers, and document conventions retain their existing values.
- Developer: Added source-wide localization/placeholder coverage guards and workspace regression comparisons. Centralized UI number/date formatting, added plural-category fallback support, and removed unused catalog entries.

- Changed: Localized navigation menus, welcome/update-indicator text, workspace switching and float/dock hints, command-palette controls/details, quick-theme labels, and shared view/minimap/image controls. Workspace names share one label mapping; IDs, shortcuts, and actions are unchanged. English remains the default.

- Changed: Localized Draft Comparison, Word Cloud, Lore Presence, and Atlas import/replace/delete dialog text, tooltips, accessibility labels, and plural summaries in the English catalog. English remains the default; user-authored text and stored identifiers are preserved.

- Changed: Finished fixed dialog/context-menu styling cleanup: menu separators and destructive states, preview indentation, Lore popup readiness, and Save-button presentation are CSS-owned. Expanded English localization to dialog components and shared tab, Binder, spellcheck, and editor menus, including local option/accessibility labels.
- Developer: Added baseline comparisons for Project/Lore dialogs and shared context menus, including preview, disabled, and hover states; expanded catalog interpolation checks.

- Developer: Added an English localization catalog and typed message-key helper with named placeholders, English plural forms, and safe React rich-text interpolation. Initial coverage includes bulk trash/rename, manuscript deletion, review-package creation, and Lore field deletion dialogs.
- Changed: Moved the scoped dialogs' fixed widths and emphasis colors into App.css. Bulk rename now uses the singular “item” when one item is selected.

- Changed: Moved Lore navigation indentation, scene-tab wrapper layout, delete-comment button color, and Atlas delete-map dialog width/emphasis into App.css while retaining their existing values.

- Changed: Canvas selection properties and Atlas place cards use a shared property-panel frame for grid structure, scrolling, and card presentation, preserving workspace-specific placement, dimensions, and controls.

- Changed: Centralized Outline column widths, minimum table width, and tree indentation in App.css. Outline header controls now use the shared toolbar frame and tools layer.

- Changed: Shared Binder, Inspector, and revision-comments header-action structure. Centralized collapsed orientation, tree/checklist spacing, and drag-state presentation in App.css.

- Changed: Lore category navigation and the entry browser now use shared semantic panel frames and collapse independently to give the entry more room. Pinned entry names truncate to one line with an ellipsis; hovering shows the full name.

- Changed: Updated the Scrivus logo across the app, desktop icons, installer, and website.
- Changed: Consolidated duplicate dark-theme colors without changing the appearance of any of the 20 themes. Documented the shared teal completion-status fallback.
- Changed: Added shared panel and toolbar frames with centralized workspace layout rules. Opening or closing side panels no longer shifts or rewraps manuscript text; window resizing remains responsive.
- Changed: Search and Find and Replace now temporarily use the right-hand Inspector slot. Closing them restores the previous panel state. Search uses the same slot in Revise, temporarily replacing comments.
- Developer: Added a development-only layer inspector (Ctrl+Alt+Shift+L) and layout regression checks with screenshot capture.
- Changed: Centralized overlay stacking in App.css and added a shared overlay host for dialogs, context menus, and hints. Popups follow their owning dialog's layer, and workspace containers no longer clip global overlays.
- Developer: Extended layer inspection to menus, dialogs, and hints; added overlay regression checks and documented remaining inline-style cleanup candidates.
- Changed: Shared Canvas and Atlas view-control docks and property fields, plus workspace content-header frames. Preserved each workspace's zoom, reset, fit, and editing behavior while consolidating their styling in App.css.
- Fixes: Soft Paper, Soft Sage, Soft Peach, and Soft Lilac now apply before first paint instead of briefly starting in the default dark theme.
- Developer: Added startup-theme checks and an isolated 100-case theme/scaling matrix for shared panel geometry and existing root theme variables.
- Changed: Moved fixed confirmation, message, recovery, backup, and Compile dialog styling into App.css. Message and selection states now use CSS variants; preview typography and hierarchy indentation remain runtime inputs.
- Developer: Added inline-style policy checks and baseline comparisons for 19 dialog states across dark, Soft Paper, and high-contrast dark themes.
- Fixes: Assigned the stats bar and read-only edge glow to the workspace surface layer. Layer inspection now includes workspace canvases, minimaps, property cards, and Lore navigation; disabling all layers leaves only the inspector visible.
- Changed: Atlas's Places sidebar now uses the shared panel frame, preserving its appearance, collapse behavior, and map-specific controls.

## 0.3.5

- New Feature: Shift-click Lore, Canvas, or Atlas to open it in a separate window for use on another monitor. Its main-window tab dims while it floats. Shift-click the tab again or close the floating window to dock it.
- New Feature: Floating workspaces share the project's live state and follow the app's theme and gradient tint. Scene links bring Write forward, and Lore links can bring the floating Lore window forward. The Lore editors and Presence Chart are available in the floating window.
- New Feature: Added an interactive Word Cloud to Outline. It counts words in each scene’s most recent non-empty draft, sizes words by frequency, and uses colors suited to the selected theme. Select a word to see its count and highlighted occurrences, then select an excerpt to open the matching scene and draft tab.
- New Feature: Added per-manuscript hiding and restoration in the Word Cloud for the current app session. A Hidden Words button appears when there are words to restore. Cached analysis and positioning speed up reopening, and the cloud fades out before rearranging after a word is hidden.
- New Feature: Spellcheck now recognizes names from the current project’s Lore entries, including multiword, accented, and hyphenated names. The Dictionary tab lists those words under From Lore and lets both lists scroll independently.
- Changed: Widened Compile Manuscript and let long scene names wrap beside their draft selectors. The dialog stays open after a successful DOCX or EPUB export so you can export another chapter in the same session.
- Changed: Widened Export Complete and wrapped long output paths to prevent horizontal scrolling.
- Changed: Ctrl+F and Ctrl+H now prefill their search fields from manuscript selections of up to 10 words.
- Changed: Find and Replace now shows highlighted excerpts for matches in the selected scope. Its results scrollbar follows the theme, and Undo last Replace All matches the other action buttons.
- Changed: Moved the editing and save indicator to a fixed slot left of Jump To so the toolbar stays steady while writing.
- Fixes: Fixed Project Search in Revise and cleared pending queries and results when switching projects. Find and Replace is available in Write.
- Fixes: Blocked Ctrl+G and Ctrl+Shift+G from opening the browser’s find bar.

## 0.3.4

- New Feature: Added a Ctrl+K command palette for jumping to scenes, Lore entries, and workspaces.
- New Feature: Added interactive minimaps to Canvas and Atlas for navigating larger boards and maps, alongside fit controls and streamlined editing tools.
- New Feature: Added a Binder word counts preference with options ranging from Off to All types, including selected-scene counts. The setting applies to both Write and Revise and defaults to All types.
- New Feature: Added automatic chapter and act completion summaries in the Binder and Outline: word-weighted progress rings, checkmarks when every scene is Complete, warning dots for scenes marked Needs Work, and explanatory hover details. Zero-word folders fall back to scene-count weighting.
- New Feature: Added a shared read-only text-area edge glow in Revise and the split-view reference pane, with an enable toggle, intensity slider, and live preview in Preferences > General.
- New Feature: Added Hide in Entry for Lore images used as entry icons. Header thumbnails open the original full image, keeping hidden body images accessible.
- New Feature: Missing Lore images show a themed placeholder that opens an image picker for replacement.
- New Feature: Added live Lore detection to the inspector's In This Scene section, with mention counts, expandable entry previews, and links to full Lore entries while writing.
- New Feature: Added search across all Lore categories by entry name or keyword.
- New Feature: Added All, Open, and Resolved filters with counts to the Revise comments pane.
- New Feature: Added a gradient overlay intensity slider with live preview in Preferences > Themes.
- Changed: Sped up project opening by starting the last active scene read first, loading supporting project files concurrently, and preparing backup file paths concurrently. Project data is applied together before editing becomes available.
- Changed: Sped up Compile preparation with concurrent scene loading and a per-scene revision cache reused during export. Changed scenes refresh automatically, and project backup files copy concurrently while preserving the pre-compile backup.
- Changed: Introduced a cohesive visual facelift across Write, Revise, Outline, Lore, Canvas, and Atlas, with shared workspace navigation, quieter toolbars, and layouts that adapt to smaller windows.
- Changed: Redesigned the Lore Book around a category binder, grouped entry list, and entry details with a dedicated scene-mentions column. Image fields can now be selected as entry icons using their saved crops, while entries without an icon retain their letter fallback.
- Changed: Reorganized the Write inspector into Scene and Notes tabs, with separate collapsible Scene Metadata and In This Scene sections. Dimmed metadata placeholders to distinguish examples from entered values.
- Changed: Refined Outline with configurable columns, compact rows, wider scene-length bars, and the retained manuscript pacing graph. Synopsis takes spare column space; long synopses can be expanded in place or read on hover.
- Changed: Expanded Atlas place details with linked Lore entries and scene mentions, and added a collapsible map binder.
- Changed: Simplified Binder rows with a single actions menu and scene status markers in place of redundant document icons, leaving more room for titles and word counts.
- Changed: Consolidated Lore mention totals into one summary showing total mentions and the number of scenes. Moved Delete Category to a fixed footer beneath the independently scrolling entries list, and clarified creation and deletion colors.
- Changed: Improved Canvas selection with a stronger outline and glow. Connectors attach to node-side midpoints, have larger click targets that remain consistent when zooming, and display labels above their lines.
- Changed: Atlas marker visibility buttons now use the Focus-style accent treatment when shown and red styling when hidden.
- Changed: Themed textarea scrollbars and resize handles to match the current theme.
- Changed: Lore categories can be expanded and collapsed independently, with states remembered per project. Presence Chart and Delete Category stay in aligned footer panels while their lists scroll independently.
- Fixes: Project opening now reports file read and JSON parse failures instead of loading empty fallback data that could later overwrite the affected file. Missing optional project files still receive their normal defaults.
- Fixes: Unified live revision word counts across the Binder, status bar, and Outline so chapter and manuscript totals stay consistent during revision changes.
- Fixes: Corrected stale scene-title suffixes and tab selection after revision deletion, refreshed counts after revision reordering, and preserved pending edits when deleting a revision.
- Fixes: Restored missing pinned-star indicators in the Lore Book and kept Canvas properties aligned with the node whose title or notes are being edited.
- Fixes: Gradient exclusions for maps and images no longer leave untinted cutouts across overlapping dropdown and context menus.
- Fixes: Deleting Lore entries or categories now removes older entry-owned image variants as well as referenced originals and crops, preserves shared images, and reports cleanup failures.
- Fixes: Pending scene metadata edits are saved to their original scene when switching scenes or closing the inspector, preventing lost edits or updates to the wrong scene.
- Fixes: Opening a project with a blocked custom backup folder now requests access to that backup destination instead of repeatedly asking for the project folder, including backup locations on other drives.

## 0.3.3

- New Feature: Added categorized project variables, expression evaluation, and editor autocomplete for inserting variables while writing.
- New Feature: Expanded the Lore Book with nested subcategories, customizable hierarchy views, list fields, name affixes, and DOCX entry export.
- New Feature: Added custom backup locations with safety checks that prevent backups from being stored inside the project folder.
- Changed: Refreshed application styling and bundled the Inter variable font.
- Changed: Updated dependencies and synchronized the Tiptap editor packages to version 3.32.1, resolving dependency conflicts and reported npm security vulnerabilities.
- Fixes: Creating and opening projects now grants access to nested project folders on any user-selected drive, including secondary and removable drives. Folder access is retained after restarting Scrivus.
- Fixes: When a safety backup is blocked by an older folder permission, Scrivus now offers a folder picker to renew access and retry opening the project.
- Fixes: Synchronized the displayed application version and generated project metadata with the release version.

## 0.3.1

- New Feature: Added an optional theme-aware ambient gradient overlay with subtle blue-noise dithering and a separate slow-animation option in Preferences. High-contrast themes disable the effect automatically, and images and Atlas maps remain untinted for clarity.
- Changed: EPUB exports now include a readable Contents page, hierarchical act/chapter/scene navigation when available, and NCX table-of-contents metadata for broader e-reader compatibility.
- Changed: Replaced revision-status markers with custom progressive-fill icons, added a segmented In Progress icon, and introduced more vivid theme-aware status colors across the Binder, Outline, and pacing strip.
- Changed: Added custom create-manuscript and delete-manuscript icons, improved their hover labels and alignment, and made the unavailable delete action visibly disabled.
- Changed: Standardized toolbar buttons in the Binder, Outline, Canvas, and Atlas with borderless resting states, filled hover highlights, and clearer disabled styling.
- Changed: Refined Revision comment controls with borderless actions, theme-matched comment-count badges, and separate left/right alignment for Resolve and Delete.
- Changed: Improved Revision workspace layout and theme consistency, including title-bar bookmark state, document typography and spacing, comments-pane sizing, themed checkboxes, and stronger panel separation across themes.
- Changed: Further refined the default Light theme and selected theme borders for clearer text and panel contrast.
- Changed: Updated development and release builds to require Node.js 24.
- Fixes: Review comments explicitly exported as unanchored now remain unanchored when imported instead of being automatically attached to matching text.
- Fixes: The Lore image crop editor no longer reloads its source image while the crop selection is being adjusted.

## 0.3.0

- New Feature: Added support for multiple manuscripts in one project. Projects now track manuscript roots separately, the binder shows only the active manuscript plus Notes and Trash, and switching manuscripts restores the last remembered scene when possible.
- New Feature: Added manuscript management controls to the binder, including creating new manuscripts, deleting manuscripts to Trash with confirmation, restoring deleted manuscripts, and sorting deleted manuscripts to the top of Trash.
- New Feature: Added per-manuscript Book Info in Project Settings. Each manuscript can now have its own title, subtitle, author, and cover image, and manuscript names stay synced between the binder and Project Settings.
- New Feature: Updated compile to use the selected manuscript's metadata, cover image, scene selections, include settings, and collapsed compile state.
- New Feature: Added project migration for the new multi-manuscript project format, including older-project warnings and a blocking loading state after migration confirmation.
- New Feature: Added Lore Book breadcrumb navigation, so category and entry views can jump back through Home/category navigation in addition to the back button.
- New Feature: Expanded the Lore entry editor into a wider, document-like modal and made long text fields automatically grow to fit their content.
- New Feature: Replaced Lore image pan/zoom sliders with a dedicated crop editor. Crops use a draggable/resizable locked square, remember the previous crop, save a cropped image at the selected source resolution, and keep the original image for full-width or uncropped entry display.
- New Feature: Added separate Lore image options for full-width entry layout and ignoring the crop in the entry view, while still using cropped images for cards, pinned entries, and compact previews.
- New Feature: Added World import/export packages. Users can export selected worldbuilding components to `.scrivusworld` files, including Lore Book, Canvas, Atlas, and the project dictionary, then import selected components into another project.
- New Feature: Added review packages for editor feedback. Writers can create `.scrivusreview` files from the compile selection, reviewers open them in a locked Revision/Outline workspace, export `.scrivuscomments`, and writers can import anchored or visibly unanchored review comments.
- New Feature: Added review progress autosave and reviewer-aware comment exports/imports, including cleaner `.scrivusreview` and `.scrivuscomments` default filenames.
- New Feature: Added a Comments column to the Outline workspace. Scene comment counts open the scene in Revision, select the first available comment, and center the highlighted passage.
- New Feature: Added application shortcuts and menu shortcut labels for New Project (Ctrl+N), Open Project (Ctrl+O), Close Project (Ctrl+W), Preferences (Ctrl+P), Project Settings (Ctrl+Alt+P), Search Project (Ctrl+F), and Find & Replace (Ctrl+H).
- New Feature: Added a writing-goals heatmap calendar showing daily word totals by month, with month navigation, hover word-count details, and a 100-to-2,000 word color key.
- Changed: Ctrl+F and Ctrl+H now use Scrivus panels instead of browser search/history shortcuts, and pressing the same shortcut again toggles the panel closed.
- Changed: Ctrl+S now prevents the browser's save-page behavior and triggers Scrivus save handling when a project is open.
- Changed: Reorganized the top menu bar into File, Edit, Project, World, Review, and Help menus, and updated the no-project welcome screen with matching single-column open/start actions.
- Changed: Lore Book presence, search, find-and-replace, compile, word counts, and outline behavior now scope to the active manuscript.
- Changed: Manuscript exports now default to the active manuscript's title/name instead of the `.scrivus` project folder name.
- Fixes: Switching to a new or empty manuscript now clears the editor instead of leaving a scene from another manuscript visible.
- Fixes: Restored deleted manuscripts now return to the manuscript selector as manuscripts instead of folders inside the active manuscript.
- Fixes: Deleted manuscripts now keep the manuscript icon in Trash.
- Fixes: Lore image files now clean up both original and generated crop images when entries or categories are deleted.
- Fixes: Outline comment counts now ignore stale anchored-comment records when their scene markers no longer exist.
- Fixes: Disabled browser-specific shortcuts that conflict with Scrivus shortcuts while leaving debug F5/F12 behavior alone.

## 0.2.9

- New Feature: Added a pacing strip to the bottom of the Outline workspace - one bar per scene in manuscript order, grouped by chapter, sized by word count, and colored by scene status, with an average-length guide line, hover details, click-to-open, and a collapsible header.
- New Feature: Added typewriter scrolling - a tab-bar toggle that keeps the caret line vertically centered while typing, with extra space below the document so the last line can stay centered. The preference persists across sessions.
- New Feature: Added writing sprints to the editor status bar - pick a duration (5 to 60 minutes), watch the countdown and live word count while writing, and get a completion chip with the final word total when time is up.
- New Feature: Added a draft comparison view - right-click a draft tab and choose Compare Drafts to see word-level differences between any two drafts of a scene, with added/removed highlighting, word change totals, and a swap control.
- New Feature: Added a Lore Book presence chart - a button on the Lore Book home opens a chapter-by-chapter chart showing where each entry in a category is mentioned, with dots sized by mention count, a line spanning first to last appearance, and click-to-open scenes.
- New Feature: Added EPUB export to the compile screen - chapters become e-reader sections with a table of contents, optional title page, and book metadata from Project Settings. The chosen format is remembered.
- New Feature: Added a cover image option to Project Settings > Book Info - choose an image, see a preview, and EPUB exports include it as the book cover.
- New Feature: Added a "Manuscript (Shunn)" compile style preset for submissions - Times New Roman 12, double-spaced, left-aligned, a Surname / TITLE / page running header, a first-page block with author and rounded word count, centered chapter openings, "#" scene breaks, and an END marker.
- Added compile scene selection expand/collapse controls for acts and chapters, with remembered collapsed state.
- Added Select All and Select None controls to the compile scene selection list.
- Added a Styles shortcut to the compile footer for opening the manuscript styles editor from the compile screen.
- Changed search to debounce typing and cache parsed scene text for faster repeated searches in large manuscripts.
- Changed release builds to block browser reload/devtools shortcuts and disable browser autocomplete on text inputs.
- Changed project files (project.json, scenes, lore book, notes, canvas, atlas, revision) to write atomically via a temp file and rename, so a crash mid-save can never leave a truncated file.
- Changed icon fonts to be bundled with the app instead of loaded from a CDN, so icons work offline.
- Changed release builds to enforce a Content Security Policy and restrict the asset protocol to image files.
- Fixes: Kept the compile scene selection list at its current scroll position when selecting scenes, folders, or draft tabs.
- Fixes: Prevented dragging a binder folder onto or beside one of its own nested items from making the folder and its scenes disappear.
- Fixes: Prevented restoring the oldest backup at the retention limit from deleting that backup before it could be restored.
- Fixes: Deleting scenes to the trash now reports failures and keeps items in the binder instead of silently hiding them when files cannot be moved.
- Fixes: Word import no longer splits chapters or scenes on prose sentences that merely start with "Act", "Chapter", or "Scene".
- Fixes: Project names with characters Windows does not allow in folder names (such as ? or :) are now sanitized when creating the project folder.

## 0.2.8

- New Feature: Added Canvas connection reroute points by double-clicking a connection, with draggable reroute handles and deletion that restores the previous connection path.
- New Feature: Added Lore Book image fields with cropped previews, pan/zoom controls, a clickable full-image pan/zoom viewer, optional full-width entry display, and an option to ignore crop settings in the full entry view.
- New Feature: Added predefined Lore Book subcategory colors that tint entries in the category view.
- New Feature: Added first-image thumbnails to Lore Book category entry buttons and pinned entry cards.
- New Feature: Added themed previous/next buttons to Lore Book entry views, labeled with the destination entry names.
- New Feature: Added mouse back-button navigation inside the Lore Book, moving from entry to category and category to home.
- Changed: Moved the active scene/draft title into a dedicated bar below the editor, revision, and split-view controls instead of rendering it inside the document text area.
- Changed: Made Canvas nodes snap to the visible grid, including node creation, dragging, duplication, connected child placement, and automatic height growth.
- Changed: Anchored Canvas connections to nearest title-area ports instead of variable node centers, removed arrowheads, and aligned vertical reroutes to node top/bottom edges.
- Changed: Removed bottom divider lines from collapsed Quick Tools drawers.
- Changed: Retuned the default Light theme to a cleaner neutral white/gray palette with stronger separation from the warm Soft Paper theme.
- Fixes: Synced Revision workspace body text with the shared editor zoom level.
- Fixes: Matched the Revision workspace text width to the Editor workspace content width.
- Fixes: Cleared lingering editor text selections when loading a different scene or revision tab.
- Fixes: Made Lore Book entry button thumbnails line up with the entry editor pan/zoom preview.
- Fixes: Reduced accidental multi-step Lore Book mouse-back navigation from held mouse buttons.

## 0.2.7

- New Feature: Added a ctrl-click chooser when an editor lore link matches multiple Lore Book entries.
- Fixes: Prevented new scenes, folders, and duplicated binder items from reusing existing binder IDs when a project's saved ID counter is stale.
- Fixes: Synced the Editor split-view reference pane with the main editor zoom level.
- Fixes: Prevented the Session writing goal counter from dropping below zero after deleting words.

## 0.2.6

- New Feature: Added a startup update check with a themed version/update status on the no-project welcome screen.
- New Feature: Added Editor and Revision previous/next scene navigation buttons that follow manuscript order.
- New Feature: Added writing goals with monthly, daily, session, and scene targets, progress meters, session tracking, and a default scene target preference.
- New Feature: Added Editor focus mode with a tab-bar toggle and Escape-to-exit behavior.
- New Feature: Added unresolved comment count badges to Revision draft tabs.
- New Feature: Added pinned Lore Book entries with a horizontal pinned strip on the Lore Book home view.
- New Feature: Added Lore Book backlinks that show scene mentions for expanded entries with incremental "show more" loading.
- New Feature: Added quick Lore Book keyword linking from selected editor text through nested context menus.
- New Feature: Added quick Lore Book entry creation from selected editor text through nested context menus.
- New Feature: Added Lore Book subcategories with manual category-editor ordering and entry assignment.
- New Feature: Added Canvas node titles, with scene creation using the title before falling back to node notes.
- New Feature: Added Canvas nodes that expand vertically from their top anchor based on note text.
- New Feature: Added Canvas color labels, a color legend, and additional node colors.
- New Feature: Added Canvas node duplication from the toolbar and node context menu.
- New Feature: Added expanded Atlas marker categories and an in-map marker legend with map-level category visibility toggles.
- New Feature: Added an Atlas marker search list with alphabetical/type organization and marker centering controls.
- New Feature: Added Atlas marker linking to existing Lore Book entries and quick Lore Book entry creation from markers.
- New Feature: Added a confirmation warning before permanently deleting Atlas maps from the toolbar.
- Changed: Moved the Atlas map selector and sampling controls into a top-left in-map overlay.
- Changed: Moved Atlas map renaming into the map selector with double-click and right-click rename actions.
- Changed: Changed Lore Book entries to open in a dedicated entry viewer and aligned Lore Book content width with the editor text width.
- Changed: Prevented non-editable Lore Book, Canvas, and Atlas UI text from being selected accidentally.
- Changed: Persisted compile include selections for acts, chapters, and scenes.
- Fixes: Fixed Lore Book backlink expansion state resetting when entries are reopened.
- Fixes: Fixed compile Act deselection so child chapters and scenes are deselected with it.
- Fixes: Fixed compile selection changes jumping the scene list back to the top.
- Fixes: Fixed project reload restoring the bookmarked scene but opening the wrong draft tab.

## 0.2.5

- Fixed expanded About dialog sections overflowing past the modal window.
- Fixed Binder row activation for trackpad taps by handling pointer-up selection separately from drag/drop.
- Added editor Heading 1, Heading 2, and Page Break controls, including DOCX compile support.
- Fixed page-break insertion/storage and improved saved scene HTML formatting around lists, quotes, headings, and break markers.
- Fixed backup permissions and made backup failures identify the file that could not be copied.
- Fixed compiled block quotes so they use distinct left/right indentation instead of aligning with normal paragraph first-line indents.
- Improved search result navigation so opening a result switches to the matching tab and scrolls to the matched text.
- Centralized word counting so scene, chapter, manuscript, Outline, and revision counts consistently use rendered text and ignore old/deleted tabs.
- Removed local filesystem paths from the bundled third-party licenses text.
- Enabled editor context-menu Cut and Copy whenever editor text is selected.
- Fixed editor context-menu plaintext paste so pasted newlines become paragraphs without adding surplus blank lines.
- Fixed editor toolbar formatting buttons so active states update immediately and clicks do not steal editor focus.

## 0.2.4

- Added a preference to increment scene, chapter, and act numbers when adding new binder items.
- Added a duplicate tab option for quickly starting a new revision from an existing scene tab.
- Added General and Themes tabs to Preferences, with a custom reading speed setting for status bar estimates.
- Improved the reading speed preference field with digit-only entry and 50-1000 WPM safeguards.
- Added an editor right-click menu with plaintext paste, select all, and selection formatting tools.
- Added a bookmark indicator for the last opened scene in the binder and editor title, reopening parent folders to reveal it when loading a project.
- Collapsed and locked the Binder and Quick Tools panels below 960px wide to prevent cramped editor layouts.
- Remembered collapsed folders when leaving and returning to the Outline workspace.
- Counted only each scene's latest revision tab in scene, chapter, manuscript, and Outline word counts.
- Delayed spellcheck underlines while typing the current word.
- Persisted the Lore links toolbar setting globally across app launches.
- Fixed deleting a scene tab opening split view when split view was closed.
- Fixed duplicated draft tabs showing a garbled title separator while renaming.

## 0.2.3

- Fixed a scene creation save-order bug that could overwrite the previously active scene's content and draft tabs when creating a new scene and dismissing inline rename.

## 0.2.2

- Added horizontal split-screen draft reference in the Editor workspace, including read-only reference tabs, per-scene split restoration, tab swapping, and hoverable comment previews in the reference pane.
- Added Word document project import for `.docx` manuscripts, including Act, Chapter, and Scene splitting plus supported Word formatting for bold, italic, underline, bulleted lists, and numbered lists.
- Added New Project from Word Doc entry points on the welcome screen and File menu.
- Added nested multi-level list import support from Word documents.
- Added human-readable scene file paragraph spacing between stored HTML paragraphs.
- Added Proof Copy as a compile preset with monospaced justified body text, first-line paragraph indents, double spacing, and proof-style act/chapter/scene headings.
- Added an Include scene titles compile option, persisted with other compile settings, exporting scene titles as Heading 2 for Standard Manuscript and proof-style scene headings for Proof Copy.
- Added animated loading modals for opening large projects, creating/importing projects, and preparing the compile screen.

## 0.2.1

- Themed previously missed UI elements including Quick Tools headers, revision tabs, default empty-state text, and revision comment empty states.
- Added revision workspace draft tabs so every draft version can be selected and viewed independently.
- Scoped revision comments to their draft tab so comments on one draft no longer appear on another draft version.
- Added a collapsible comments panel in the revision workspace and aligned it with the Quick Tools panel layout.
- Added status bar support in the revision workspace while keeping it out of the comments panel.
- Fixed scene creation and canvas scene opening selection behavior so the newly opened scene becomes the active highlighted scene.
- Changed canvas-created scenes to be added under Manuscript instead of the current chapter.
- Clarified restore-backup dialogs with a real cancel path.
- Added collapsible folders in the binder and Outline.
- Added nested manuscript folders with explicit folder roles for Act and Chapter, including context-menu role switching.
- Updated the Outline to support nested act/chapter rows, recursive word counts, role badges, folder expand/collapse controls, and act/chapter/scene/word summary stats.
- Updated compile to walk nested folders, respect Act and Chapter roles, and optionally omit act headings from exported manuscripts.
- Persisted compile options for cover page and act-heading inclusion.
- Added a compact menu-bar theme picker with live hover preview, click-to-commit behavior, Escape/outside-click cancellation, and separate dark/light theme columns.
- Added four soft light themes to balance the neon theme set: Soft Paper, Soft Sage, Soft Peach, and Soft Lilac.
- Persisted the window maximized state between app launches while preserving normal close-window behavior.

## 0.2.0

- Initial release

## 0.1.9

- Added project metadata with Scrivus version and project format version.
- Added compatibility checks that block projects created by newer unsupported Scrivus formats.
- Added a safety backup before opening projects.
- Added Help menu entries for About and Check for Updates.
- Added a real GitHub Releases update check with update-available, up-to-date, and failure states.
- Added an About dialog with creator credit, GitHub link, MIT license note, release notes, and third-party licenses.
- Added MIT licensing metadata and installer license configuration.
- Added `.scrivus` project-folder packages for newly created projects while preserving support for older folder-based projects.
- Added default Canvas, Atlas, and Lorebook starter content for newly created projects.
- Renamed the Mind Map workspace to Canvas.
- Added an Atlas workspace for importing map images, panning and zooming, and placing map markers.
- Added Atlas safeguards for image dimensions, megapixel warnings, and map replacement checks.
- Added per-project Atlas persistence with copied map assets.
- Improved save status handling across project loads and workspace changes.
- Disabled TipTap StarterKit's built-in underline extension to avoid duplicate underline warnings.

## 0.1.7

- Added the Canvas planning board with typed nodes, colors, connections, labels, pan/zoom, and per-project persistence.
- Added Canvas scene integration for linking to scenes, opening linked scenes, and creating scenes from planning nodes.
- Optimized Outline refreshes by caching scene word counts.
- Added binder multi-select actions for bulk duplicate, bulk move to trash, and numbered bulk rename.
- Added expand-all and collapse-all controls to the binder.
- Improved spellcheck handling for compounds, possessives, plurals, curly apostrophes, and capitalization.
- Switched spellcheck to bundled ESDB large English dictionary files.
- Expanded lore linking to match possessive and plural keyword variants.

## 0.1.6

- Added scene metadata editing for status, POV, location, timeline, tags, and synopsis.
- Added status indicators in the binder and editable scene statuses in Outline.
- Added the Outline workspace with chapter rows, scene rows, word counts, metadata columns, and scene navigation.
- Added automatic project backups with configurable interval, retention, manual backup, and restore flows.
- Added the Backups tab in Project Settings.
- Added lore/editor linking with keyword highlights and Ctrl-click navigation.

### Custom theme builder

- Added local custom themes in Preferences, with shared panel frames, linked-color editing, scoped previews, HSL/opacity controls, readability guidance and palette reuse.
- Added duplicate/edit/delete and validated .scrivustheme import/export, first-paint application and floating-window synchronization.
- Preserved built-in palettes and added override fallbacks for status-bar and Word Cloud colors. See docs/CUSTOM_THEMES.md for the generated linked-color map and verification.
