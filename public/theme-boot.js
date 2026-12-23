// Applies the saved theme before first paint to avoid a flash of the default theme.
(() => {
  try {
    const settings = JSON.parse(localStorage.getItem('scrivus-settings') || '{}')
    const themes = new Set([
      'dark',
      'light',
      'contrastLight',
      'contrastDark',
      'lavenderLight',
      'lavenderDark',
      'mintLight',
      'mintDark',
      'roseLight',
      'roseDark',
      'skyLight',
      'skyDark',
      'softPaperLight',
      'softSageLight',
      'softPeachLight',
      'softLilacLight',
      'neonCyber',
      'neonViolet',
      'neonEmber',
      'neonLagoon',
    ])
    const custom = (settings.customThemes || []).find(t => t.id === settings.theme)
    document.documentElement.dataset.theme = custom && themes.has(custom.base) ? custom.base : themes.has(settings.theme) ? settings.theme : 'dark'
    if (custom) for (const [key, value] of Object.entries(custom.colors || {})) {
      if (["--app-bg","--panel-bg","--panel-bg-2","--editor-bg","--editor-paper","--input-bg","--text-main","--text-soft","--text-muted","--border-main","--border-soft","--accent","--accent-text","--danger","--status-bg","--status-border","--status-text","--status-muted","--revision-status-draft","--revision-status-revised","--revision-status-needsWork","--revision-status-complete","--revision-highlight-bg","--revision-highlight-hover","--revision-highlight-active","--revision-highlight-border","--planning-canvas-bg","--planning-grid-color","--mindmap-canvas-bg","--mindmap-grid","--mindmap-edge","--mindmap-edge-active","--mindmap-node-bg","--mindmap-node-border","--mindmap-node-blue","--mindmap-node-green","--mindmap-node-rose","--mindmap-node-gold","--mindmap-node-violet","--mindmap-node-cyan","--mindmap-node-orange","--mindmap-node-red","--mindmap-node-slate","--atlas-canvas-bg","--atlas-grid","--atlas-marker-bg","--atlas-marker-border","--atlas-marker-shadow","--word-cloud-color-0","--word-cloud-color-1","--word-cloud-color-2","--word-cloud-color-3","--word-cloud-color-4","--word-cloud-color-5","--word-cloud-color-6","--word-cloud-color-7","--gradient-wash","--gradient-tint-1","--gradient-tint-2"].includes(key) && typeof value === 'string' && /^(#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|rgba?\((?:[\d\s.,%+/\-]|deg|rad|grad|turn)+\)|hsla?\((?:[\d\s.,%+/\-]|deg|rad|grad|turn)+\))$/i.test(value) && CSS.supports('color', value)) { document.documentElement.style.setProperty(key, value); if(/^--(status-|word-cloud-color-)/.test(key)) document.documentElement.style.setProperty(key.replace(/^--(status-|word-cloud-color-)/,"--custom-$1"), value) }
    }
  } catch {
    document.documentElement.dataset.theme = 'dark'
  }
})()
