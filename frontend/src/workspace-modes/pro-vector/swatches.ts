/**
 * The palette strip's colours beyond the active palette: a grey ramp and a hue × shade grid,
 * so the strip is a usable colour source on its own (the built-in palettes are 10–15 swatches).
 * Pure and deterministic — the same list on every machine.
 */
export interface StripSwatch { label: string; value: string }

const hex = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');

/** HSL (h in degrees, s/l in 0–1) → #rrggbb. */
export function hslToHex(h: number, s: number, l: number): string {
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return `#${hex(f(0) * 255)}${hex(f(8) * 255)}${hex(f(4) * 255)}`;
}

const HUES: [number, string][] = [
    [0, 'Red'], [25, 'Orange'], [45, 'Amber'], [60, 'Yellow'], [90, 'Lime'], [130, 'Green'],
    [165, 'Teal'], [190, 'Cyan'], [215, 'Sky'], [235, 'Blue'], [265, 'Violet'], [310, 'Magenta'],
];
const SHADES: [number, string][] = [[0.85, 'light'], [0.65, 'soft'], [0.48, ''], [0.3, 'dark']];

export function stripSwatches(): StripSwatch[] {
    const greys: StripSwatch[] = [];
    for (let i = 0; i <= 8; i++) {
        const v = Math.round((i / 8) * 255);
        greys.push({ label: i === 0 ? 'Black' : i === 8 ? 'White' : `Grey ${Math.round((i / 8) * 100)}%`, value: `#${hex(v)}${hex(v)}${hex(v)}` });
    }
    const hues: StripSwatch[] = [];
    for (const [h, name] of HUES) {
        for (const [l, shade] of SHADES) {
            hues.push({ label: shade ? `${name} (${shade})` : name, value: hslToHex(h, 0.8, l) });
        }
    }
    return [...greys, ...hues];
}
