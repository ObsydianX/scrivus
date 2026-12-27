# Untrusted-content security pass

## Before: audit findings

| Boundary / files | Finding before changes |
| --- | --- |
| `src/html.ts` | Inert parsing was used as if it were sanitization. It did not remove unsafe HTML. |
| `src/App.tsx` | Paste, editor content updates, two direct `innerHTML` assignments, HTML insertions, and spellcheck replacements lacked one common sanitization boundary. Export/recovery actions could reveal local files or folders. |
| `src/components/RevisionView.tsx`, `src/components/WorkspaceShell.tsx` | Two `dangerouslySetInnerHTML` sinks accepted imported/stored scene markup without final sanitization. |
| `src/components/ExternalLinkDialog.tsx`, `src/externalLinks.ts` | Trusted-domain bypass and HTTP(S)-only policy conflicted with the revised always-confirm / mailto requirements. |
| `src/App.tsx`, `src-tauri/src/lib.rs` | Tiptap's click behavior and the native opener plugin's default injected link-click script were additional opening paths. |
| `src-tauri/capabilities/default.json` | Default opener included unwanted protocols/file reveal. Broad Home/Documents/Desktop/Downloads scopes exceeded picked-folder access. Frontend could create arbitrary webview windows. |
| `src-tauri/src/lib.rs`, `src-tauri/tauri.conf.json` | No explicit main/floating navigation and new-window denial. Production script CSP was already restrictive, but form/frame/object/base restrictions were missing; development CSP was disabled. |
| `src/worldBundles.ts`, `src/reviewPackages.ts`, `src/wordImport.ts` | ZIPs had no common path, entry-count, compressed-size or expanded-size validation. World manifest paths reached filesystem joins. |
| `src/storage.ts`, `src/loreImages.ts`, `src/components/AtlasView.tsx`, `src/components/ProjectModals.tsx` | Scene identifiers and some image references needed project-relative validation. Image assets had a global extension-only scope. |
| `package-lock.json` | Initial npm audit reported 24 advisories, including critical advisories affecting Vite and a transitive build dependency. |

## After: changes and rendering inventory

| File / surface | Treatment after changes |
| --- | --- |
| `src/sanitizeHtml.ts` | Single DOMPurify policy: strip active elements, handlers, unsafe targets, resource-loading styles, and unwanted attributes. Unsafe anchors become plain text. Remote images become `[Image not imported]`; embedded raster data, blob images and scoped Tauri assets are retained. SVG/MathML and active embedded content are excluded. Inline styles are restricted to text formatting properties. |
| `src/html.ts` | All HTML parsing now sanitizes first. This also covers consumers in `text.ts`, `projectExpressions.ts`, `findReplacePreview.ts`, `wordCloud.ts`, and `epubCompile.ts`. |
| `src/App.tsx`: Write editor | Sanitized paste transform, all nonempty `setContent` paths, HTML insertions and the two direct HTML assignments. Spellcheck replacements are inserted as text nodes. StarterKit link opening disabled. Embedded images use an explicit editor image node. |
| `src/components/RevisionView.tsx`: Revise text / annotations | Final rendered HTML passes through the sanitizer, including after expression/comment markup generation. Comment text itself remains React text. |
| `src/components/WorkspaceShell.tsx`: split draft | Final annotated HTML passes through the same sanitizer. |
| `src/sceneTabs.ts` | Stored/imported scene drafts are sanitized on parse and serialization through the common parser. |
| `src/reviewPackages.ts` | Imported snapshot scenes are sanitized before persistence/display. Comments are text, not HTML. |
| `src/wordImport.ts` | Word XML text is escaped and generated scene HTML uses sanitized serialization. External image relationships become notes; embedded raster image relationships become data images. External Word hyperlinks are not imported as active links; their text is retained. |
| `src/worldBundles.ts` | Lore/Canvas/Atlas labels and notes remain text. Invalid or remote Lore image references become notes; invalid Atlas image references are cleared. Manifest/component/asset paths are validated before use. |
| `src/components/LoreBookView.tsx`, `LoreEditorModals.tsx`, `MindMapView.tsx`, `AtlasView.tsx`, `LorePresenceModal.tsx`, `InspectorPanel.tsx` | Names, labels, descriptions, comments, excerpts and template values render through React text/textarea/SVG text, not HTML. Lore and Atlas show an image-not-imported note for invalid image references. |
| `src/components/ConfirmModals.tsx`: About / release notes / compatibility / privacy / licenses | Release notes, compatibility and privacy now render through `MarkdownContent.tsx`: Marked parses the Markdown and the shared sanitizer cleans the resulting HTML before rendering. Third-party licenses remain literal text inside `pre`. About links enter the shared request function. The earlier About-only confirmation was removed. |
| `src/components/ThemePreview.tsx`, `ThemeBuilder.tsx`, `CustomThemeList.tsx`, `src/customThemes.ts` | Preview text is JSX text, not imported HTML. Theme values are CSS properties; CSP blocks remote image/font/script requests. |
| `src/externalLinks.ts`, `ExternalLinkDialog.tsx`, `src/main.tsx` | Shared request entry point and one confirmed native `openUrl` call. HTTP, HTTPS and mailto only; all ask every time, including previously trusted sites. Legacy stored trust records are removed when app settings load. Both main and floating windows mount the handler. Plain editor clicks edit; Ctrl/Cmd-click asks. Mailto explains it opens the mail application. |
| `src/App.css` | Links follow theme colors; editor tooltips explain Ctrl/Cmd-click. URL boxes wrap without horizontal scrolling. |
| `src/storage.ts`, `src/loreImages.ts`, `src/imagePaths.ts`, `AtlasView.tsx`, `ProjectModals.tsx` | Validate scene/asset paths before operations and image rendering. Remove file-reveal actions; backup-folder actions now display the path as text. Cover preview/import paths are constrained. |
| `src/archiveSafety.ts` | Shared ZIP preflight: reject absolute paths, traversal, backslashes, drive/ADS syntax, control characters, Windows device names and trailing-dot/space path aliases. Reject multi-disk/ZIP64 layouts. Limits: 1 GiB compressed, 200 MiB per raster image (PNG/JPEG/GIF/WebP), 32 MiB per other file, 1 GiB expanded total, 10,000 entries. Check declared sizes before inflation and actual output using bounded streaming before consumers allocate strings/base64. |
| `src-tauri/src/lib.rs`, `FloatingWorkspaces.tsx` | Construct main and floating windows natively with entrypoint-only navigation and denied new-window handlers. Disable opener's automatic JS link handling. The workspace custom command is `create_workspace`: main window only, three fixed workspace IDs, validated label, no arbitrary URL/path. |
| `src-tauri/capabilities/*.json` | Opener permits only HTTP/HTTPS/mailto. No shell, open-path or reveal command. Remove broad user-folder scopes and arbitrary frontend window creation. Retain filesystem operations required for project persistence and import/export, scoped to native-picker grants plus app-owned storage for settings/reviews/backups. Existing native-picked scopes persist through the existing persisted-scope plugin. |
| `src-tauri/tauri.conf.json`, `vite.config.ts` | Strict production and development CSP: app scripts only, no eval or inline application scripts; scoped images and no external frames/objects/forms/base URL. Connections restricted to app/IPC and api.github.com; development additionally permits the app's localhost HMR websocket. Disable React Fast Refresh in development because its inline preamble conflicts with this policy; ordinary module/full-page reload remains available. Image asset protocol no longer grants every matching file on disk; native picker grants supply access. |
| `package.json`, `package-lock.json` | Add DOMPurify and jsdom regression support. Update Vite and Tabler icons within existing dependency ranges and refresh transitive semver. Lockfile audit reports zero advisories after these updates. |

## Command review

No custom filesystem or shell commands are registered. The custom `create_workspace` command has no file arguments. The subsequent follow-up adds `renew_project_access`, a main-window-only native picker that canonicalizes and validates the original project folder before granting recursive filesystem and asset access. Retained plugin command families are filesystem reads/writes/listing/existence/rename/remove/copy/mkdir, native open/save/message pickers, application exit, required window state/focus/destruction, core event/path/window functions and scoped URL opening. Arbitrary webview creation, file opening/reveal, shell execution and broad user-folder filesystem scopes have been removed. App-owned storage remains an intentional exception to picked project folders for settings, backups and review snapshots.

## Verification

- `npm run check:security`: real ProseMirror paste pipeline, stored-scene parsing, review import, World import, DOCX import, final HTML/text rendering, unsafe schemes, remote/embedded images, traversal and declared-size limits.
- `scripts/fixtures/security/untrusted.html`: javascript/file/data/search-ms targets, script, onerror/onclick, remote image, iframe/object/form and URL-loading CSS; safe HTTP/mailto and embedded image controls.
- Generated committed-fixture candidates: `untrusted.docx`, `untrusted.scrivusreview`, `untrusted.scrivusworld`, and `traversal.zip` containing `../../evil.txt`.
- `cargo test --manifest-path src-tauri/Cargo.toml --lib`: native origin/path allow/deny unit tests.
- `cargo check --manifest-path src-tauri/Cargo.toml` and production frontend build.
- npm audit: initially 24 advisories; zero after compatible dependency updates.

## Limits / manual verification still needed

These are automated checks, not a penetration-test certification. Rebuild/restart the native app before testing permission/CSP/window changes. Verify project open/save and reopen from Recent, backup-folder grants and restore, imports/exports, cropped Lore images, Atlas images, floating windows, Ctrl/Cmd-click confirmation, mailto, Escape/focus handling and native navigation/new-window denial. Native shell/webview behavior was compiled and unit-tested, not exercised through the running GUI in this pass. A native dialog may need to reauthorize a folder that was previously accessed only through the removed broad scopes. Scope grants deliberately remain persistent; no existing grants are silently erased.

References checked: [Tauri opener scopes](https://v2.tauri.app/plugin/opener/), [Tauri new-window responses](https://docs.rs/tauri/latest/tauri/webview/enum.NewWindowResponse.html), plus installed Tauri/plugin source for navigation hooks, native picker scopes and automatic opener interception.
