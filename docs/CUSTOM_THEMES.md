# Custom themes

Preferences → Themes contains local custom themes, New theme and Import theme. Built-in theme menus offer Duplicate and edit. Save theme selects the saved theme in Preferences; Preferences Save commits the active selection. Custom records persist immediately in `scrivus-settings.customThemes`.

The builder uses shared `PanelFrame` structures for the variable list and color properties, and a separate `ThemePreview` component. Preview variables are scoped to the preview; the builder stays Dark. The preview is illustrative, rather than a live manuscript.

## Linked-color map

`src/themeVariables.json` records all 59 editable colors for all 20 base themes. `node scripts/generate-theme-map.cjs` rebuilds formulas from App.css, preserving matching selector specificity and local status/Word Cloud fallbacks. It also updates the startup whitelist. The browser resolves formulas; the builder samples computed colors rather than implementing color-mix.

### dark

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 12%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 10%, transparent)` |

### light

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 30%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 30%, transparent)` |

### contrastLight

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 30%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 30%, transparent)` |

### contrastDark

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 12%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 10%, transparent)` |

### lavenderLight

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 30%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 30%, transparent)` |

### lavenderDark

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 12%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 10%, transparent)` |

### mintLight

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 30%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 30%, transparent)` |

### mintDark

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 12%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 10%, transparent)` |

### roseLight

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 30%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 30%, transparent)` |

### roseDark

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 12%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 10%, transparent)` |

### skyLight

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 30%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 30%, transparent)` |

### skyDark

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 12%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 10%, transparent)` |

### neonCyber

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 12%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 10%, transparent)` |

### neonViolet

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 12%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 10%, transparent)` |

### neonEmber

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 12%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 10%, transparent)` |

### neonLagoon

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 12%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 10%, transparent)` |

### softPaperLight

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 30%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 30%, transparent)` |

### softSageLight

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 30%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 30%, transparent)` |

### softPeachLight

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 30%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 30%, transparent)` |

### softLilacLight

| Color | Formula |
| --- | --- |
| `--status-bg` | `var(--panel-bg)` |
| `--status-border` | `var(--border-main)` |
| `--status-text` | `var(--text-soft)` |
| `--status-muted` | `var(--text-muted)` |
| `--planning-canvas-bg` | `color-mix(in srgb, var(--editor-bg) 92%, var(--accent) 8%)` |
| `--mindmap-canvas-bg` | `var(--planning-canvas-bg)` |
| `--mindmap-grid` | `color-mix(in srgb, var(--border-soft) 48%, transparent)` |
| `--planning-grid-color` | `color-mix(in srgb, var(--border-soft) 46%, transparent)` |
| `--mindmap-edge` | `color-mix(in srgb, var(--text-muted) 76%, transparent)` |
| `--mindmap-edge-active` | `var(--accent)` |
| `--mindmap-node-bg` | `var(--panel-bg-2)` |
| `--mindmap-node-border` | `var(--border-soft)` |
| `--atlas-canvas-bg` | `var(--planning-canvas-bg)` |
| `--atlas-grid` | `var(--planning-grid-color)` |
| `--atlas-marker-bg` | `color-mix(in srgb, var(--panel-bg-2) 92%, var(--accent) 8%)` |
| `--atlas-marker-border` | `var(--border-soft)` |
| `--revision-status-draft` | `color-mix(in oklab, var(--accent) 68%, #38bdf8 50%)` |
| `--revision-status-revised` | `color-mix(in oklab, var(--accent) 64%, #a78bfa 50%)` |
| `--revision-status-needsWork` | `color-mix(in oklab, var(--danger) 72%, #fb923c 50%)` |
| `--gradient-wash` | `color-mix(in srgb, var(--accent) 10%, transparent)` |
| `--gradient-tint-1` | `color-mix(in srgb, var(--accent) 30%, transparent)` |
| `--gradient-tint-2` | `color-mix(in srgb, var(--accent) 30%, transparent)` |

## Scope and startup

Custom overrides set the built-in base on the document, then apply only known validated colors. Theme changes clear prior overrides. Startup applies the same record before React loads. Floating snapshots include the custom record so newly opened windows do not depend on storage timing; storage changes and edits refresh existing windows.

Status bar and Word Cloud local declarations use custom override aliases with their original built-in values as fallbacks. No built-in palette values changed. Revision completion retains the distinction between root status background and the locally inherited status-bar background, preserving preview equivalence.

## Verification

- `npm run check:custom-themes`: full live theme suite.
- `node scripts/check-theme-management.mjs`: edit, duplicate, actual file-input import and selected-theme deletion fallback.
- `npm run build`
- `npm run check:theme-startup`
- `node scripts/check-custom-theme-startup.cjs`
- `node scripts/check-custom-themes.mjs`
- `node scripts/check-theme-preview.mjs`: 2,360 browser-computed comparisons (59 colors × 20 bases × built-in/custom).
- `node scripts/check-theme-builder-ui.mjs`: shared panels, four sliders, edit/reset behavior, zero-opacity RGB preservation and screenshot.
- `node scripts/check-custom-theme-floating.mjs`: temporary real floating window, snapshot base and override propagation.
- `npm run check:layers`

Live checks require a running development WebView with remote debugging on port 9237. They restore settings and remove temporary test UI/windows. Native Save dialog interaction and production restart were checked manually as recorded below.
## Manual verification status

Confirmed by the user:

- Reloading the app correctly loads the custom theme.
- Deleting the applied custom theme returned to Dark in the tested case; this is an acceptable fallback.
- Importing and applying a custom theme works.

The builder shell intentionally stays in default Dark, as specified in the brief. Only the central preview follows the draft theme, keeping controls readable while editing arbitrary colors. Show gradient tint temporarily controls the app-wide tint and restores its entry state on close; theme-builder masking and the separate preview tint layer have been removed.

## Native verification completed

- Tested the current v0.3.6 production executable at `src-tauri/target/release/scrivus.exe`, built with `npm run tauri build -- --no-bundle`. This checks the bundled production frontend; an installer reinstall was not tested.
- Native Export/Save wrote `node_modules/theme-native-roundtrip.scrivustheme`. Reimport through the native Open dialog preserved the Light base, light classification, Accent `#8844BB`, and App background `#F4EDDD`. Both file contents and builder values matched. Duplicate naming produced `Native Theme Check (2)`.
- Cancelling the native Save dialog created no `node_modules/theme-native-cancel-check.scrivustheme` file and retained the draft name and accent override.
- Applied the reimported theme, fully exited the production window, confirmed it was absent from the window inventory, then launched a new production window. The custom cream background was present in the first available capture and remained applied. No Dark flash was observed; still captures cannot rule out a flash between captures.
- Restored the original Dark preference afterward. No project was opened or edited. The two clearly named Native Theme Check themes remain available for inspection.

### Presentation follow-up completed

- Replaced tile details menus with shared portal popups; verified hit testing above neighboring theme names.
- Kept Preferences title, tabs and footer outside its scrolling fields; Cancel and Save remain visible.
- Revised builder dimensions, sidebar proportions, top-right actions, segmented classification, grouped color rows, picker and manuscript chrome against the original prototype.
- `node scripts/check-theme-presentation.mjs` verifies footer stability and menu hit testing and captures 1920×1080 screenshots.
- Re-ran slider/reset/zero-opacity tests, management UI/file import tests, and all 2,360 computed preview comparisons successfully. Native Save-dialog and production-restart results are recorded above.
