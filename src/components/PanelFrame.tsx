import type { ComponentPropsWithoutRef } from 'react'

/** Shared panel structure. Placement and visibility belong to the app layout. */
export function PanelFrame({ as: Element = 'div', variant = 'sidebar', className = '', ...props }: ComponentPropsWithoutRef<'div'> & { as?: 'div' | 'nav' | 'section' | 'aside'; variant?: 'sidebar' | 'properties' }) {
  return <Element data-layout-layer="panels" {...props} className={`panel-frame panel-frame-${variant} ${className}`.trim()} />
}

export function PanelHeader({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div {...props} className={`panel-header ${className}`.trim()} />
}

export function PanelHeaderActions({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div {...props} className={`panel-header-actions ${className}`.trim()} />
}

/** Workspace controls share structure without sharing their editing commands. */
export function ToolbarFrame({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div data-layout-layer="tools" {...props} className={`toolbar-frame ${className}`.trim()} />
}
