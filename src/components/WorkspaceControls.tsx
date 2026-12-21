import { t } from '../localization'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { ToolbarFrame } from './PanelFrame'

/** Shared controls; zoom increments, bounds, and fit calculations belong to each workspace. */
export function WorkspaceViewControls({
  className, buttonClassName, label, zoom, onZoomOut, onZoomIn, onReset, onFit,
  fitLabel, fitDisabled = false,
}: {
  className: string
  buttonClassName: string
  label: string
  zoom: number
  onZoomOut: () => void
  onZoomIn: () => void
  onReset: () => void
  onFit: () => void
  fitLabel: string
  fitDisabled?: boolean
}) {
  return (
    <ToolbarFrame className={`workspace-view-controls ${className}`} role="toolbar" aria-label={label}>
      <button className={buttonClassName} onClick={onZoomOut} title={t("controls.view.zoom.out")} aria-label={t("controls.view.zoom.out")}><i className="ti ti-minus" aria-hidden="true" /></button>
      <span>{Math.round(zoom * 100)}%</span>
      <button className={buttonClassName} onClick={onZoomIn} title={t("controls.view.zoom.in")} aria-label={t("controls.view.zoom.in")}><i className="ti ti-plus" aria-hidden="true" /></button>
      <button className={buttonClassName} onClick={onReset} title={t("controls.view.reset.view")} aria-label={t("controls.view.reset.view")}><i className="ti ti-focus-centered" aria-hidden="true" /></button>
      <button className={buttonClassName} disabled={fitDisabled} onClick={onFit} title={fitLabel} aria-label={fitLabel}><i className="ti ti-maximize" aria-hidden="true" /></button>
    </ToolbarFrame>
  )
}

/** Keep the label and its workspace-specific input together without adding a wrapper. */
export function WorkspaceField({ label, className = '', children, ...props }: ComponentPropsWithoutRef<'label'> & { label: ReactNode }) {
  return <label {...props} className={`workspace-field ${className}`.trim()}><span>{label}</span>{children}</label>
}

/** Content headers can be rows or stacked cards; shell header typography is separate. */
export function WorkspaceHeader({ layout = 'row', className = '', ...props }: ComponentPropsWithoutRef<'header'> & { layout?: 'row' | 'stacked' }) {
  return <header {...props} className={`workspace-panel-header workspace-panel-header-${layout} ${className}`.trim()} />
}
