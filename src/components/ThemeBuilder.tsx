import { ThemePreview } from './ThemePreview'
import { isTauri } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useState, useLayoutEffect, useEffect, useRef, type CSSProperties } from 'react';
import { PanelFrame, PanelHeader } from './PanelFrame';
import { ModalOverlay } from './Overlay';
import { maps, groups, keys, colorLabels, themeName, themes, storeThemes, uniqueName, exportTheme, type CustomTheme } from '../customThemes';
import './ThemeBuilder.css';
const colorCache=new Map<string,number[]>();
let colorContext:CanvasRenderingContext2D|null=null;
function rgba(value:string):number[]{const cached=colorCache.get(value);if(cached)return cached;const result=parseColor(value);if(colorCache.size>512)colorCache.clear();colorCache.set(value,result);return result}
function parseColor(value: string) {
    // Canvas pixels are premultiplied; parsing computed RGB preserves the hue at zero opacity.
    if (/^rgba?\(/.test(value)) {
        const parts=value.match(/[\d.]+/g)?.map(Number);
        if(parts && parts.length>=3) return [...parts.slice(0,3).map(Math.round),Math.round((parts[3]??1)*255)];
    }
    const c=colorContext??(colorContext=document.createElement('canvas').getContext('2d')!);
    c.clearRect(0,0,1,1);
    c.fillStyle=value; c.fillRect(0,0,1,1);
    return Array.from(c.getImageData(0,0,1,1).data);
}
function hsl(rgb: number[]) { const [r, g, b] = rgb.map(n => n / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2; return [d ? ((max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) : 0, d ? d / (1 - Math.abs(2 * l - 1)) * 100 : 0, l * 100]; }
function toHex(h: number, s: number, l: number, a: number) { s /= 100; l /= 100; const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2; const v = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return '#' + [...v.map(n => Math.round((n + m) * 255)), Math.round(a * 255)].map(n => n.toString(16).padStart(2, '0')).join(''); }
export function ThemeBuilder({ base: source, onClose, onSave, initialTint = false, onTintPreview }: {
    base: string;
    initialTint?: boolean;
    onTintPreview?: (value: boolean | null) => void;
    onClose: () => void; onSave?: (id: `custom:${string}`) => void;
}) {
    const [starting] = useState(() => themes().find(t => t.id === source.replace(/^new:/, '')));
    const existing = source.startsWith('new:') ? undefined : starting;
    const [base, setBase] = useState(starting?.base || source.replace(/^new:/, ''));
    const [name, setName] = useState(() => existing?.name || uniqueName('New theme'));
    const [listUnder, setList] = useState<'dark' | 'light'>(existing?.listUnder || (base === 'light' || base.endsWith('Light') ? 'light' : 'dark'));
    const [colors, setColors] = useState<Record<string, string>>(starting?.colors || {});
    const [search, setSearch] = useState('');
    const [selected, select] = useState('--accent');
    const [tab, setTab] = useState('write');
    const [tint, setTint] = useState(initialTint);
    useEffect(() => { onTintPreview?.(tint) }, [tint,onTintPreview]);
    useEffect(() => () => onTintPreview?.(null), [onTintPreview]);
    const [resolved, setResolved] = useState<Record<string, string>>({});
    const [hex, setHex] = useState('');
    const [hue, setHue] = useState(170);
    const [sliderDraft,setSliderDraft]=useState<{key:string;base:string;hsla:[number,number,number,number]}|null>(null);
    const sliderColors=useRef(new Map<string,{base:string;value:string;hsla:[number,number,number,number]}>());
    const [error, setError] = useState('');
    const preview = useRef<HTMLDivElement>(null);
    const dialog = useRef<HTMLDivElement>(null);
    const initial = useRef(JSON.stringify({ base, name, listUnder, colors }));
    const dirty = JSON.stringify({ base, name, listUnder, colors }) !== initial.current;
    useEffect(() => { const before = (e: BeforeUnloadEvent) => { if (dirty) {
        e.preventDefault();
        e.returnValue = "";
    } }; if(!isTauri())window.addEventListener("beforeunload", before); let dispose: (() => void) | undefined; let cancelled = false; if (isTauri())
        getCurrentWindow().onCloseRequested(e => { if (dirty && !confirm("Discard unsaved theme changes?"))
            e.preventDefault(); }).then(fn => { if (cancelled)
            fn();
        else
            dispose = fn; }); return () => { cancelled = true; dispose?.(); window.removeEventListener("beforeunload", before); }; }, [dirty]);
    const close = () => { if (!dirty || confirm('Discard unsaved theme changes?'))
        onClose(); };
    useLayoutEffect(() => { const previous = document.activeElement as HTMLElement; dialog.current?.focus(); return () => previous?.focus(); }, []);
    useLayoutEffect(() => {
        const el=preview.current;if(!el)return;
        // Write all samples before reading computed styles: one style resolution per edit.
        const fragment=document.createDocumentFragment();
        const samples=keys.map(key=>{const node=document.createElement('span');node.style.color=`var(${key})`;fragment.append(node);return node});
        el.append(fragment);const values:Record<string,string>={};
        keys.forEach((key,index)=>{values[key]=getComputedStyle(samples[index]).color});
        samples.forEach(node=>node.remove());setResolved(values);
    },[base,colors]);
    useLayoutEffect(() => { const v = resolved[selected]; if (!v)
        return; const rgb = rgba(v); setHex('#' + (rgb[3]===255?rgb.slice(0,3):rgb).map(n => n.toString(16).padStart(2, '0')).join('')); const remembered=sliderColors.current.get(selected);const h=hsl(rgb.slice(0,3));if(sliderDraft?.key===selected&&sliderDraft.base===base)setHue(sliderDraft.hsla[0]);else if(remembered?.base===base&&remembered.value===colors[selected])setHue(remembered.hsla[0]);else if(h[1]>0)setHue(h[0]); }, [selected, resolved]);
    const rgb=rgba(resolved[selected]||'#77cbbd');
    const remembered=sliderColors.current.get(selected);
    const sliderValue=sliderDraft?.key===selected&&sliderDraft.base===base?sliderDraft.hsla:remembered?.base===base&&remembered.value===colors[selected]?remembered.hsla:null;
    const [,computedSat,computedLight]=hsl(rgb.slice(0,3));
    const sat=sliderValue?.[1]??computedSat,light=sliderValue?.[2]??computedLight,alpha=sliderValue?.[3]??rgb[3]/255;
    const change=(value:string)=>{setSliderDraft(null);sliderColors.current.delete(selected);setColors(c=>({...c,[selected]:value}))};
    const sliderFrame=useRef<number|null>(null);
    const pendingSlider=useRef<{key:string;base:string;value:string;hsla:[number,number,number,number]}|null>(null);
    const flushSlider=()=>{
        if(sliderFrame.current!==null)cancelAnimationFrame(sliderFrame.current);
        sliderFrame.current=null;const next=pendingSlider.current;pendingSlider.current=null;
        if(next){sliderColors.current.set(next.key,{base:next.base,value:next.value,hsla:next.hsla});setHue(next.hsla[0]);setColors(c=>({...c,[next.key]:next.value}))}
    };
    const queueSlider=(index:number,next:number)=>{
        // HSL is editing state: white/black/gray cannot encode all of it in RGB.
        const previous=pendingSlider.current;
        const hsla:[number,number,number,number]=previous?.key===selected&&previous.base===base?[...previous.hsla]:[hue,sat,light,alpha];
        hsla[index]=index===3?next/100:next;
        // Keep controlled handles responsive immediately; batch preview color work below.
        setSliderDraft({key:selected,base,hsla});setHue(hsla[0]);
        pendingSlider.current={key:selected,base,value:toHex(...hsla),hsla};
        if(sliderFrame.current===null)sliderFrame.current=requestAnimationFrame(flushSlider)
    };
    useEffect(()=>()=>{if(sliderFrame.current!==null)cancelAnimationFrame(sliderFrame.current)},[]);
    const picked = (k: string, g: string) => { setSliderDraft(null);select(k); setTab(g); if (k.startsWith('--gradient'))
        setTint(true); };
    const draft = { name: name.trim(), base, listUnder, colors };
    const save = () => { if (!draft.name || themes().some(t => t.id !== existing?.id && t.name.toLowerCase() === draft.name.toLowerCase())) {
        setError('Choose a unique theme name.');
        return;
    } try {
        const t: CustomTheme = { ...draft, id: existing?.id || `custom:${crypto.randomUUID()}` };
        storeThemes([...themes().filter(x => x.id !== t.id), t]);
            onSave?.(t.id);
        onClose();
    }
    catch {
        setError('The theme could not be saved.');
    } };
    const formula = maps[base]?.[selected] || '';
    const deps = [...formula.matchAll(/var\((--[\w-]+)/g)].map(m => m[1]);
    const linkedFrom=deps.length===0?'':!formula.includes('color-mix(')?'Uses the same color as '+(colorLabels[deps[0]]||deps[0])+'.':formula.includes('transparent')?'A see-through version of '+(colorLabels[deps[0]]||deps[0])+'.':deps.length===1?'Built from '+(colorLabels[deps[0]]||deps[0])+', shifted toward a fixed hue.':'A blend of '+deps.map(k=>colorLabels[k]||k).join(' and ')+'.';
    const depends = (k: string, seen = new Set<string>()): boolean => { if (colors[k] || seen.has(k))
        return false; seen.add(k); const refs = [...(maps[base]?.[k] || '').matchAll(/var\((--[\w-]+)/g)].map(m => m[1]); return refs.includes(selected) || refs.some(r => depends(r, seen)); };
    const follows = keys.filter(k => k !== selected && depends(k)).length;
    const pairs: Record<string, [
        string,
        number
    ]> = { '--text-main': ['--editor-paper', 4.5], '--text-soft': ['--panel-bg', 4.5], '--text-muted': ['--panel-bg', 4.5], '--accent-text': ['--accent', 4.5], '--danger': ['--panel-bg', 4.5], '--accent': ['--app-bg', 3], '--status-text': ['--status-bg', 4.5], '--status-muted': ['--status-bg', 4.5] };
    const pair = pairs[selected];
    const luminance=(rgb:number[])=>rgb.slice(0,3).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4}).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
    const blend=(fg:number[],bg:number[])=>fg.slice(0,3).map((n,i)=>n*fg[3]/255+bg[i]*(1-fg[3]/255));
    const background=pair?blend(rgba(resolved[pair[0]]||'#000000'),rgba(resolved['--app-bg']||'#ffffff')):[0,0,0];
    const foreground=blend(rgba(resolved[selected]||'#000000'),background);
    const ratio=pair?(Math.max(luminance(foreground),luminance(background))+.05)/(Math.min(luminance(foreground),luminance(background))+.05):0;
    return <ModalOverlay layer="top-dialog"><div ref={dialog} tabIndex={-1} className="theme-builder" style={maps.dark as CSSProperties} role="dialog" aria-modal="true" aria-label="Theme builder" onKeyDown={e => { if (e.key === 'Escape') {
        e.stopPropagation();
        close();
    } if (e.key === 'Tab') {
        const all = dialog.current?.querySelectorAll<HTMLElement>('button,input,select,[tabindex="0"]');
        if (all?.length) {
            const first = all[0], last = all[all.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            }
            else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    } }}><header className="builder-topbar"><button onClick={close}>‹ Themes</button><label>Theme name <input value={name} onChange={e => setName(e.target.value)}/></label><span className="builder-change-count">{Object.keys(colors).length ? `${Object.keys(colors).length} changed colors` : 'No changes yet'}</span><button onClick={() => { if(!draft.name) setError("Give your theme a name before exporting."); else void exportTheme(draft) }}>Export</button><button onClick={close}>Cancel</button><button className="builder-save" onClick={save}>Save theme</button>{error && <p role="alert">{error}</p>}</header><div className="theme-builder-columns"><PanelFrame className="builder-color-list"><div className="builder-source-controls"><label>Start from<select value={base} onChange={e => setBase(e.target.value)}>{Object.keys(maps).map(id => <option key={id} value={id}>{themeName(id)}</option>)}</select></label><div className="builder-classification"><span>List under</span><div role="group" aria-label="List under">{(["dark","light"] as const).map(value=><button key={value} aria-pressed={listUnder===value} onClick={()=>setList(value)}>{value==='dark'?'Dark':'Light'}</button>)}</div></div></div><input aria-label="Find a color" placeholder="Find a color" value={search} onChange={e => setSearch(e.target.value)}/><p className="builder-linked-hint"><strong>Linked</strong> colors follow the colors they're built from. Change Accent and they update with it.</p>{groups.map(([id, label, view, items]) => { const filtered = items.filter(([k, n]) => (k + ' ' + n).toLowerCase().includes(search.toLowerCase())); return filtered.length > 0 && <details key={id} open={search ? true : (id === 'surfaces' || id === 'accent') ? true : undefined}><summary>{label}<span className="group-swatches">{items.slice(0,4).map(([key])=><i key={key} style={{background:resolved[key]}}/>)}</span></summary>{filtered.map(([k, n]) => <button key={k} className={k === selected ? 'selected' : ''} onClick={() => picked(k, view)}><i style={{ background: resolved[k] }}/><span>{n}<small>{k}</small></span><code>{resolved[k]?'#'+rgba(resolved[k]).slice(0,3).map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase():''}</code>{colors[k] ? ' 🟠' : maps[base]?.[k]?.includes('var(') ? <span className="theme-linked-badge">Linked</span> : ''}</button>)}</details>; })}</PanelFrame><ThemePreview base={base} colors={colors} tab={tab} setTab={setTab} tint={tint} setTint={setTint} previewRef={preview}/><PanelFrame variant="properties" className="builder-color-properties"><div className="builder-group-label">{groups.find(g=>g[3].some(v=>v[0]===selected))?.[1]}</div><PanelHeader>{groups.flatMap(g => g[3]).find(v => v[0] === selected)?.[1]}</PanelHeader><small>{selected}</small><div className="builder-hex-card"><input aria-label="Pick color" type="color" value={hex.slice(0, 7) || '#77cbbd'} onChange={e => change(e.target.value + Math.round(alpha * 255).toString(16).padStart(2, '0'))}/><label>Hex<input value={hex} onChange={e => { const v = e.target.value; setHex(v); if (/^#?(?:[\da-f]{6}|[\da-f]{8})$/i.test(v))
        change(v.startsWith('#') ? v : '#' + v); }}/></label></div>{[['Hue', hue, 360], ['Saturation', sat, 100], ['Lightness', light, 100], ['Opacity', alpha * 100, 100]].map(([n, v, max], i) => <label className="builder-slider" key={String(n)}><span>{n}</span><output>{Math.round(Number(v))}{i === 0 ? '°' : '%'}</output><input type="range" min="0" max={max} value={v} style={{ background: i === 0 ? 'linear-gradient(to right,red,yellow,lime,cyan,blue,magenta,red)' : i===3 ? `linear-gradient(to right,${toHex(hue,sat,light,0)},${toHex(hue,sat,light,1)}),repeating-conic-gradient(#596364 0% 25%,#30393b 0% 50%) 0 0 / 8px 8px` : `linear-gradient(to right,${toHex(hue, i === 1 ? 0 : sat, i === 2 ? 0 : light, i === 3 ? 0 : 1)},${toHex(hue, i === 1 ? 100 : sat, i === 2 ? 100 : light, 1)})` }} onPointerUp={flushSlider} onBlur={flushSlider} onChange={e => { const next = Number(e.target.value); queueSlider(i,next); }}/></label>)}{Object.prototype.hasOwnProperty.call(colors,selected)&&<button onClick={() => {setSliderDraft(null);sliderColors.current.delete(selected);setColors(c => { const next = { ...c }; delete next[selected]; return next; })}}>{deps.length ? 'Link it again' : `Reset to ${themeName(base)}`}</button>}{deps.length>0&&!Object.prototype.hasOwnProperty.call(colors,selected)&&<div className="theme-linked-notice"><strong>Linked.</strong> {linkedFrom} Move a slider to set your own color.</div>}{pair && <div className="builder-readability"><h4>Readability</h4><p><span className="readability-sample" style={{color:resolved[selected],background:resolved[pair[0]]}}>Aa</span> <strong>{ratio.toFixed(1)}:1</strong> on {colorLabels[pair[0]]||pair[0]}<br />{ratio >= pair[1] ? (selected === '--accent' ? 'Clear enough for buttons and icons' : 'Easy to read') : 'May be hard to read'}</p></div>}<h4>Colors in this theme</h4><div className="builder-palette">{[...new Set(Object.values(resolved).filter(v => rgba(v)[3] === 255).map(v => '#' + rgba(v).slice(0, 3).map(n => n.toString(16).padStart(2, '0')).join('')))].slice(0, 16).map(v => <button key={v} aria-label={'Use ' + v} style={{ background: v }} onClick={() => { const c = rgba(v); change('#' + [...c.slice(0, 3), Math.round(alpha * 255)].map(n => n.toString(16).padStart(2, '0')).join('')); }}/>)}</div><p className="builder-follow-count">{follows?`${follows} linked colors follow this one.`:'No other colors follow this one.'}</p></PanelFrame></div></div></ModalOverlay>;
}
