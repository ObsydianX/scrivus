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
- `src/workspaceLayout.css` owns shared frame structure, panel placement, header
  clearance, focus-mode placement, and development layer visibility.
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

The shell names its panel and header stacking levels centrally. Existing internal
workspace, menu, dialog, and gradient stacking contexts retain their current rules;
this is not a wholesale migration of every overlay in the application.

Margin appearance and context-menu behavior are unchanged in this stage.

## Inspection and checks

In a development build, Ctrl+Alt+Shift+L opens the layer inspector. Toggle the
writing surface, side panels, toolbars/tabs, header, and gradient independently.
Hiding uses `visibility`, preserving geometry. Closing the inspector restores all
visibility. The inspector is excluded from production JavaScript.

- `npm run build` checks TypeScript and builds production assets.
- `npm run check:facelift` includes layout policy and panel rendering checks.
- `npm run check:layout` checks actual WebView geometry and captures screenshots.
  Launch the development app with
  `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9237`, then open
  a project in Write before running it. It does not edit manuscript text, but
  toggles panels and window-size emulation. Screenshots go to
  `node_modules/panel-review`. Set `SCRIVUS_DEBUG_URL` for another debug address.
