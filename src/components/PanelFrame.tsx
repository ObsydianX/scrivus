import type { ComponentPropsWithoutRef } from 'react'

/** Shared panel structure. Placement and visibility belong to the app layout. */
export function PanelFrame({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div data-layout-layer="panels" {...props} className={`panel-frame ${className}`.trim()} />
}

export function PanelHeader({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div {...props} className={`panel-header ${className}`.trim()} />
}

/** Workspace controls share structure without sharing their editing commands. */
export function ToolbarFrame({ className = '', ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div data-layout-layer="tools" {...props} className={`toolbar-frame ${className}`.trim()} />
}
