import { isTauri } from '@tauri-apps/api/core';
import { save } from '@tauri-apps/plugin-dialog';
import { writeTextFile } from '@tauri-apps/plugin-fs';
import data from './themeVariables.json';
export type CustomTheme = {
    id: `custom:${string}`;
    name: string;
    listUnder: 'dark' | 'light';
    base: string;
    colors: Record<string, string>;
};
export const rootStatus: Record<string, string> = data.rootStatus;
export function previewColors(base: string, colors: Record<string, string>) { return { ...maps[base], ...colors, "--theme-root-status-bg": colors["--status-bg"] || rootStatus[base], "--revision-status-complete": colors["--revision-status-complete"] || maps[base]["--revision-status-complete"].replace("var(--status-bg)", "var(--theme-root-status-bg)") }; }
export const maps: Record<string, Record<string, string>> = data.maps;
export const groups = data.groups as [
    string,
    string,
    string,
    [
        string,
        string
    ][]
][];
export const keys = groups.flatMap(g => g[3].map(v => v[0]));
export function validColor(v: unknown): v is string { return typeof v === 'string' && (/^(#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})|rgba?\((?:[\d\s.,%+/\-]|deg|rad|grad|turn)+\)|hsla?\((?:[\d\s.,%+/\-]|deg|rad|grad|turn)+\))$/i.test(v)) && CSS.supports('color', v); }
export function themes(): CustomTheme[] { try {
    const items = JSON.parse(localStorage.getItem('scrivus-settings') || '{}').customThemes;
    return Array.isArray(items) ? items.filter(t => t && typeof t.id === 'string' && typeof t.name === 'string' && maps[t.base] && t.colors && typeof t.colors === 'object') : [];
}
catch {
    return [];
} }
export function storeThemes(items: CustomTheme[]) { const settings = JSON.parse(localStorage.getItem('scrivus-settings') || '{}'); const removed = themes().find(t => t.id === settings.theme && !items.some(x => x.id === t.id)); localStorage.setItem('scrivus-settings', JSON.stringify({ ...settings, theme: removed?.base || settings.theme, customThemes: items })); window.dispatchEvent(new Event('custom-themes-changed')); }
export function uniqueName(name: string) { let n = name, i = 2; while (themes().some(t => t.name.toLowerCase() === n.toLowerCase()))
    n = `${name} (${i++})`; return n; }
export function importTheme(text: string) { const x = JSON.parse(text); if (!x || x.format !== 1 || typeof x.name !== 'string' || !x.name.trim() || !['dark', 'light'].includes(x.listUnder) || !x.colors || Array.isArray(x.colors) || typeof x.colors !== 'object')
    throw Error('Invalid theme file.'); const colors: Record<string, string> = {}; let ignored = 0; for (const [k, v] of Object.entries(x.colors)) {
    if (!keys.includes(k)) {
        ignored++;
        continue;
    }
    if (!validColor(v))
        throw Error(`Invalid color for ${k}.`);
    colors[k] = v;
} const theme: CustomTheme = { id: `custom:${crypto.randomUUID()}`, name: uniqueName(x.name.trim()), base: typeof x.base === 'string' && Object.prototype.hasOwnProperty.call(maps, x.base) ? x.base : 'dark', listUnder: x.listUnder, colors }; storeThemes([...themes(), theme]); return ignored; }
export function serializeTheme(t: Pick<CustomTheme, 'name' | 'base' | 'listUnder' | 'colors'>) { return JSON.stringify({ format: 1, name: t.name, base: t.base, listUnder: t.listUnder, colors: t.colors }, null, 2); }
export async function exportTheme(t: Pick<CustomTheme, 'name' | 'base' | 'listUnder' | 'colors'>) { if (isTauri()) {
    try {
        const path = await save({ defaultPath: t.name.replace(/[<>:"/\\|?*]/g, '_') + '.scrivustheme', filters: [{ name: 'Scrivus theme', extensions: ['scrivustheme'] }] });
        if (path)
            await writeTextFile(path, serializeTheme(t));
    }
    catch (error) {
        alert('The theme could not be exported: ' + String(error));
    }
    return;
} const url = URL.createObjectURL(new Blob([serializeTheme(t)], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = t.name.replace(/[<>:"/\\|?*]/g, '_') + '.scrivustheme'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
let applied: string[] = keys.flatMap(k => [k, k.replace(/^--(status-|word-cloud-color-)/, "--custom-$1")]);
export function applyTheme(id: string, supplied?: CustomTheme) { const t = supplied || themes().find(t => t.id === id); const root = document.documentElement; for (const k of applied)
    root.style.removeProperty(k); applied = []; root.dataset.theme = t?.base || (maps[id] ? id : "dark"); if (t)
    for (const [k, v] of Object.entries(t.colors))
        if (keys.includes(k) && validColor(v)) {
            root.style.setProperty(k, v);
            applied.push(k);
            if (/^--(status-|word-cloud-color-)/.test(k)) {
                const alias = k.replace(/^--(status-|word-cloud-color-)/, "--custom-$1");
                root.style.setProperty(alias, v);
                applied.push(alias);
            }
        } }

export const colorLabels:Record<string,string>=Object.fromEntries(groups.flatMap(g=>g[3]));
export function themeName(id:string){return id.replace(/^contrast/,"highContrast").replace(/([a-z])([A-Z])/g,"$1 $2").replace(/^./,c=>c.toUpperCase())}
