/**
 * Quick commands: what you can type straight into the command palette (Ctrl+K), such as
 * `w 280`, `rotate 15` or `fill #FF6A00`. This reads the text; `quick-command-run.ts` does it.
 *
 * Returns null for anything that is not a complete command, so ordinary searches are untouched.
 * Pure: no store, no DOM.
 */
import { evaluateNumericExpression, type LengthUnit } from './eval-expr';
import { cssColorToHex } from './color-utils';
import { isHatch } from './hatch';
import type { HatchType } from '../types';

export type QuickCommand =
    | { kind: 'width' | 'height' | 'x' | 'y' | 'strokeWidth'; expr: string }
    | { kind: 'size'; expr: string; expr2: string }
    | { kind: 'rotate' | 'opacity' | 'zoom'; expr: string }
    | { kind: 'fill' | 'stroke'; color: string }
    | { kind: 'hatch'; hatch: HatchType }
    | { kind: 'rename'; name: string };

const LENGTHS: Record<string, 'width' | 'height' | 'x' | 'y'> = { w: 'width', width: 'width', h: 'height', height: 'height', x: 'x', y: 'y' };

/** A colour as typed: any CSS colour, `none`, or a hex code without its `#`. Null when it isn't one. */
export function quickColor(text: string): string | null {
    const s = text.trim();
    if (/^(none|transparent)$/i.test(s)) return 'transparent';
    if (/^([0-9a-f]{6}|[0-9a-f]{3})$/i.test(s)) return `#${s}`;
    if (cssColorToHex(s)) return s;
    return /^[a-z]+(\(.*\))?$/i.test(s) ? browserColor(s) : null;
}

/** `red`, `rgb(…)` or `hsl(…)` → `#ff0000`, by asking the browser. Null when it is not a solid colour. */
function browserColor(name: string): string | null {
    if (typeof CSS === 'undefined' || !CSS.supports?.('color', name)) return null;
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#010203';
    ctx.fillStyle = name;                       // ignored for inherit, currentcolor and the like
    const v = String(ctx.fillStyle);
    return /^#[0-9a-f]{6}$/.test(v) && v !== '#010203' ? v : null;
}

export function parseQuickCommand(text: string, unit: LengthUnit): QuickCommand | null {
    const m = /^\s*([a-z]+)\s+(.*\S)\s*$/i.exec(text);
    if (!m) return null;
    const word = m[1].toLowerCase(), rest = m[2];
    const isLength = (s: string) => evaluateNumericExpression(s, 1, { unit }) !== null;
    if (LENGTHS[word]) return isLength(rest) ? { kind: LENGTHS[word], expr: rest } : null;
    if (word === 'size') {
        const p = /^(.+?)\s*(?:[x×,]|\s)\s*(.+)$/i.exec(rest);
        return p && isLength(p[1]) && isLength(p[2]) ? { kind: 'size', expr: p[1], expr2: p[2] } : null;
    }
    if (word === 'rotate') return evaluateNumericExpression(rest) !== null ? { kind: 'rotate', expr: rest } : null;
    if (word === 'opacity' || word === 'zoom') {
        const v = rest.replace(/\s*%$/, '');
        return evaluateNumericExpression(v) !== null ? { kind: word, expr: v } : null;
    }
    if (word === 'fill' || word === 'stroke') {
        // `stroke 333` is a width; `fill 333` can only be a colour.
        const color = word === 'stroke' && /^\d{1,3}$/.test(rest) ? null : quickColor(rest);
        if (color) return { kind: word, color };
        return word === 'stroke' && isLength(rest) ? { kind: 'strokeWidth', expr: rest } : null;
    }
    if (word === 'hatch') { const hatch = rest.toLowerCase(); return isHatch(hatch) ? { kind: 'hatch', hatch } : null; }
    if (word === 'rename' || word === 'name') return { kind: 'rename', name: rest };
    return null;
}
