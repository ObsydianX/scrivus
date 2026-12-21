# Workspace layout

The shell owns placement policy. Panels supply content and report user actions.

```text
App header
Workspace bounds
  Left slot       Stable writing region        Right slot
  Binder          Tabs, tools, manuscript      Inspector / Search / Find and Replace
                                               or comments in Revise
Menus, dialogs, and the visual gradient remain separate overlays.
```

## Ownership

- `src/workspaceLayout.ts` owns shell dimensions, the compact-width threshold,
  reserved writing space, and workspace panel visibility.
- `src/App.css` is the styling authority. Its Workspace Layout and Overlay Layers
  sections own frame presentation, panel placement, header clearance, focus-mode
  placement, stacking values, and development layer visibility.
- `PanelFrame`, `PanelHeader`, and `ToolbarFrame` in `src/components/PanelFrame.tsx`
  provide reusable structure. Existing IDs keep content-specific styles working.
- `App.tsx` stores requested panel states and wires content/actions to the layout.
  Temporary tools hide Inspector or comments without unmounting them, preserving
  their local state. Resizing does not overwrite the requested expanded states.
- `WorkspaceShell.tsx` composes workspace content. Lore, Canvas, Atlas, and Outline
  retain their own internal layouts. Floating windows reuse content without main
  window gutters or header clearance.

## Rules

Write and Revise reserve 260px on each side at desktop widths, independently of
panel visibility. Below 960px the left reservation becomes a 36px Binder rail;
the right reservation remains 260px so temporary tools cannot cover the text.
The manuscript's existing configured width and zoom still apply within that space.
Window resizing may change wrapping; panel toggles at a fixed window size may not.
Focus mode intentionally uses the full window.

Search and Find and Replace are mutually exclusive occupants of the right slot.
They replace Inspector in Write and Search replaces comments in Revise. Closing
the tool restores the previous panel and its expanded state. Neither replaces Binder.

New shell panels should use the shared frame and be placed by the layout policy.
Do not add their own window listeners, breakpoint decisions, or header offsets.
Content-specific controls, gestures, and scrolling remain in workspace components.

## Overlay ownership

`src/components/Overlay.tsx` supplies an `OverlayHost` in each app window,
`ModalOverlay` for dialogs, and `PopupOverlay` for context menus and hints. The
host uses `display: contents`, preserving the app's inherited styling without
introducing a clipping box or stacking context. Portals move overlay DOM out of
workspace containers while keeping React ownership and events intact.

Callers choose semantic roles rather than numeric z-index values. `App.css`
defines shell panels/header, popovers, normal dialogs, Lore editors, hierarchy,
images, confirmations, recovery, blocking dialogs, Compile, Compile settings,
top dialogs, gradient effects, and developer inspection levels in that order.
An owner's popup is one level above that owner; hints and autocomplete are two
levels above it. A popup in a Lore editor therefore remains below its confirmation.

Workspace-local decoration, sticky headers, and controls use named local levels.
Lore, Canvas, Atlas, and Outline isolate that ordering from global overlays.
Anchored header menus retain their anchor and outside-click handling. The command
palette retains the browser's native modal top layer and dismissal behavior.

Margin appearance and context-menu behavior are unchanged in this stage.

## Inspection and checks

In a development build, Ctrl+Alt+Shift+L opens the layer inspector. Toggle the
writing surface, side panels, toolbars/tabs, header, gradient, menus, dialogs, and
hints independently. Native command-palette modality remains browser-managed.
Hiding uses `visibility`, preserving geometry. Closing the inspector restores all
visibility. The inspector is excluded from production JavaScript.

Layer ownership is explicit through `data-layout-layer`. PanelFrame defaults to
`panels`; ToolbarFrame defaults to `tools`. The Workspace surface group includes
writing/revision content, split reference viewports and their glow, the stats bar,
and workspace canvases. Minimap, property-card, and navigation surfaces have their
own panel ownership and can remain visible when only workspace content is hidden.
Atlas's Places sidebar uses PanelFrame with its existing specialized layout rules.
Dialog masking also hides owned descendants so nested panels cannot escape it.

- `npm run build` checks TypeScript and builds production assets.
- `npm run check:facelift` includes layout policy and panel rendering checks.
- `npm run check:layout` checks actual WebView geometry and captures screenshots.
  Launch the development app with
  `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9237`, then open
  a project in Write before running it. It does not edit manuscript text, but
  toggles panels and window-size emulation. Screenshots go to
  `node_modules/panel-review`. Set `SCRIVUS_DEBUG_URL` for another debug address.
- `npm run check:overlays` checks actual menu/dialog placement, Styles above
  Compile, context-menu portals, native command-palette modality, and a temporary
  transformed/overflow-clipped fixture. It verifies owner-relative suggestions and
  confirmations without editing project text. It uses the same running app and
  screenshot directory. Both browser checks share `scripts/lib/scrivus-webview.mjs`.
- `npm run check:overlays:floating` verifies the host and owner-relative Add Element
  popup in a floating Lore window. It requires a native Tauri development app and
  an existing Lore category; it cancels the editor and docks the window afterward.

## Inline styling audit

Fixed Compile backdrop/dialog framing and two context-menu frames have moved to
`App.css`. Numeric stacking policy has been removed from component inline styles.
These are the next candidates for a separate, appearance-preserving cleanup:

| File | Remaining candidates |
| --- | --- |
| `CompileModal.tsx` | Completed: all fixed style properties moved to App.css. Five runtime inputs remain for computed preview typography and hierarchy indentation. |
| `ConfirmModals.tsx` | Completed: no inline styles. Shared size/emphasis classes and message-kind CSS variants own presentation. |
| `BinderSidebar.tsx` | 5 wholly static style objects, plus header button orientation and tree-depth spacing. Use collapsed-state classes and a depth variable. |
| `App.tsx` | 6 wholly static style objects, mainly dialog content and goal controls. Keep live chart coordinates and theme/appearance variables in code. |
| `ProjectModals.tsx` / `LoreEditorModals.tsx` | Mixed presentation and state: preview fonts, crop geometry, conditional widths, rows, and buttons. Separate static classes from measured/interactive values. |

Counts are an audit snapshot, not a requirement to move every inline attribute.
Pointer coordinates, measured bounds, crop positions, user-specified colors, zoom,
and calculated CSS variables remain runtime inputs. Fixed appearance and state
variants should be expressed in `App.css` rather than repeated inline objects.

## Workspace-internal panel audit

`src/components/WorkspaceControls.tsx` shares the view-control dock, labeled fields,
and row/stacked content headers. Their presentation belongs to `App.css`. The
components keep native toolbar, header, label, input, and button semantics without
adding intermediate layout wrappers.

| Workspace | Shared pieces | Specialized pieces retained |
| --- | --- | --- |
| Lore | Entry-browser header frame | Category navigation, entry grouping, detail layout, hierarchy, presence chart, rich field content |
| Canvas | Zoom/reset/fit dock and selection-property fields | Graph gestures, edge routing, node editing, color legend, minimap, fit calculation and zoom bounds |
| Atlas | Zoom/reset/fit dock, place fields, Places header and stacked place-card header | Map selection, marker gestures, image sampling, Lore links, minimap, fit calculation and zoom bounds |

Canvas retains its 0.1 zoom step and origin reset. Atlas retains its 0.12 step and
image-center reset. Each supplies its own fit action. Canvas disables Fit when
there are no nodes; Atlas renders the dock only when a map is active.

These panels have different responsibilities and should not be forced into one
large configurable component. Share repeated structure and controls; keep graph,
map, and Lore behavior in their existing workspace components. Shell responsive
policy remains in `workspaceLayout.ts`; measuring a canvas for its own content is
a workspace responsibility.

`npm run check:workspaces` verifies shared control callback routing, disabled Fit,
zoom display, and implicit input labels in a temporary fixture, then captures Lore,
Canvas, and Atlas screenshots. It uses the same development WebView connection as
the other browser checks and does not save project data from its fixture.

## Theme and scaling verification

- `npm run check:theme-startup` verifies every built-in theme in the pre-paint
  startup script, along with invalid settings and unavailable-storage fallbacks.
- `npm run check:theme-scaling` starts an isolated Vite server and headless Edge
  profile. It does not attach to the native app or open project files. Its shared
  frame fixture covers all 20 themes at 100%, 125%, 150%, and 200% emulated scaling,
  plus a 750px compact viewport: 100 cases in total. A 1920×1080 physical display
  is modeled by adjusting both CSS viewport size and device pixel ratio.

The matrix checks stationary manuscript geometry when panels collapse or Search
opens, panel overlap, field overflow, document overflow, and existing root theme
variables against the pre-refactor CSS at commit `362f591`. New layer variables are
allowed. Reports and representative fixture screenshots are saved under
`node_modules/panel-review`. Edge is used by default; set `SCRIVUS_TEST_BROWSER` to
another compatible Chromium executable if needed. Ports 1422 and 9242 must be free.

This is emulated scaling of shared frame fixtures. OS-level scaling, every
workspace interaction, native dialogs, and all accessibility behavior still need
their own verification; the matrix does not claim to cover those.

## Dialog styling cleanup verification

`npm run check:inline-styles` prevents fixed inline properties from returning to
Compile and confirmation dialogs. Runtime typography and hierarchy geometry are
allowed. Fixed presentation belongs to the Dialog Presentation section of App.css.

`npm run check:dialog-styles` compares real components with their committed sources
at `b209018`. It checks geometry and visual computed properties for 19 states in
dark, Soft Paper, and high-contrast dark (57 comparisons), including loading/busy
Compile, DOCX presets, EPUB, included/excluded scenes, message kinds, wide messages,
and recovery/confirmation dialogs. Baseline sources are generated in an ignored
node_modules directory. No project data is opened or changed.

The isolated browser lifecycle is shared with the theme matrix through
`scripts/lib/isolated-browser.mjs`. Ports 1422 and 9242 must be free. Reports and
representative screenshots are written to node_modules/panel-review.

`npm run check:layers` verifies all-off and restoration behavior in isolated real
Write, Revise, split, Canvas, and Atlas components. It checks the stats bar, viewport
pseudo-element glow, map image, minimap, and independent Atlas panel visibility.
Expanded/collapsed Atlas panel geometry and visual properties are compared with
the pre-frame component at `b209018`. The fixture uses the bundled sample map and
mock image-path IPC; it does not access user project files.
