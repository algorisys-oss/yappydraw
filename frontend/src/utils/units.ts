/**
 * Measurement units (Precision & Measurement — units setting) and the drawing scale.
 *
 * All on-canvas measurement is in world pixels; this converts/formats them into the
 * user's chosen unit so every readout — transform HUD, Measure tool, dimension
 * annotations, gap measuring, rulers — shares one representation. Pure, no store
 * (`measure-settings.ts` reads the document's unit and scale).
 *
 * Conversion assumes CSS reference density: 96 px = 1 in, 25.4 mm = 1 in.
 *
 * `scale` is the drawing scale: how many real lengths one length on the page stands for
 * (50 for 1:50). It only multiplies the numbers; the artwork is never resized. Pixels have
 * no real-world size, so a scale is ignored in `px`.
 */

export type MeasurementUnit = 'px' | 'mm' | 'cm' | 'm' | 'in' | 'ft';
export const MEASUREMENT_UNITS: readonly MeasurementUnit[] = ['px', 'mm', 'cm', 'm', 'in', 'ft'];

export const isMeasurementUnit = (v: unknown): v is MeasurementUnit =>
    MEASUREMENT_UNITS.includes(v as MeasurementUnit);

const PX_PER_IN = 96;
/** World px in one of each unit. */
const PX_IN: Record<MeasurementUnit, number> = {
    px: 1, mm: PX_PER_IN / 25.4, cm: PX_PER_IN / 2.54, m: PX_PER_IN / 0.0254, in: PX_PER_IN, ft: PX_PER_IN * 12,
};

/** The largest and smallest scale a drawing can have (1:100000, and 1000:1 for tiny parts). */
const MIN_SCALE = 0.001, MAX_SCALE = 100000;

/** A usable drawing scale from anything; 1 when it is missing or makes no sense. */
export function normalizeDrawingScale(v: unknown): number {
    const n = typeof v === 'number' ? v : NaN;
    return Number.isFinite(n) && n >= MIN_SCALE && n <= MAX_SCALE ? n : 1;
}

/** Linear world-px → the given unit's scalar value (no suffix, no rounding). */
export function pxToUnit(px: number, unit: MeasurementUnit, scale = 1): number {
    return unit === 'px' ? px : (px / PX_IN[unit]) * scale;
}

/** The given unit's scalar value → world px (the inverse of `pxToUnit`). */
export function unitToPx(v: number, unit: MeasurementUnit, scale = 1): number {
    return unit === 'px' ? v : (v * PX_IN[unit]) / scale;
}

/** Decimals conventionally shown per unit. A tenth of a millimetre means nothing at 1:10 and beyond. */
export function unitDecimals(unit: MeasurementUnit, scale = 1): number {
    if (unit === 'px') return 0;
    if (unit === 'mm') return scale >= 10 ? 0 : 1;
    return 2;
}

/** Number-only, converted + rounded to the unit's convention (no suffix). */
export function formatValue(px: number, unit: MeasurementUnit, scale = 1): string {
    const v = pxToUnit(px, unit, scale);
    const d = unitDecimals(unit, scale);
    return d === 0 ? String(Math.round(v)) : v.toFixed(d);
}

/** Feet and inches, to the nearest eighth: `12′ 6″`, `3′ 0 1/2″`. */
export function formatFeetInches(feet: number): string {
    const sign = feet < 0 ? '-' : '';
    const eighths = Math.round(Math.abs(feet) * 12 * 8);
    const ft = Math.floor(eighths / 96);
    const inches = Math.floor((eighths % 96) / 8);
    let num = eighths % 8, den = 8;
    while (num && num % 2 === 0) { num /= 2; den /= 2; }
    return `${eighths ? sign : ''}${ft}′ ${inches}${num ? ` ${num}/${den}` : ''}″`;
}

/** A length with its unit suffix, e.g. "120 px", "31.8 mm", "1.25 in", "12′ 6″". */
export function formatLength(px: number, unit: MeasurementUnit = 'px', scale = 1): string {
    if (unit === 'ft') return formatFeetInches(pxToUnit(px, unit, scale));
    return `${formatValue(px, unit, scale)} ${unit}`;
}

/** An area (given in px²) converted to the unit's square, with suffix. */
export function formatArea(pxArea: number, unit: MeasurementUnit = 'px', scale = 1): string {
    const f = pxToUnit(1, unit, scale);   // linear factor
    const a = pxArea * f * f;             // area scales by the square
    const d = unitDecimals(unit, scale);
    const n = d === 0 ? String(Math.round(a)) : a.toFixed(d);
    return `${n} ${unit}²`;
}

/** Common scales, as page:real. Metric ones, then the inch-to-foot ones architects use. */
export const SCALE_PRESETS: readonly { scale: number; label: string }[] = [
    ...[1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].map(scale => ({ scale, label: `1:${scale}` })),
    { scale: 192, label: '1/16″ = 1′-0″' },
    { scale: 96, label: '1/8″ = 1′-0″' },
    { scale: 48, label: '1/4″ = 1′-0″' },
    { scale: 24, label: '1/2″ = 1′-0″' },
    { scale: 12, label: '1″ = 1′-0″' },
];

/** `1:50`, and `2:1` for a drawing larger than life. */
export function formatScale(scale: number): string {
    const r = (n: number) => String(+n.toFixed(4));
    return scale >= 1 ? `1:${r(scale)}` : `${r(1 / scale)}:1`;
}

/** Read a typed scale: `1:50`, `2:1`, `1/50` or a plain `50` (one to fifty). Null when it isn't one. */
export function parseScale(text: string): number | null {
    const m = /^\s*(\d+(?:[.,]\d+)?)\s*(?:[:/]\s*(\d+(?:[.,]\d+)?))?\s*$/.exec(text);
    if (!m) return null;
    const a = parseFloat(m[1].replace(',', '.')), b = m[2] === undefined ? undefined : parseFloat(m[2].replace(',', '.'));
    const scale = b === undefined ? a : b / a;
    return Number.isFinite(scale) && scale >= MIN_SCALE && scale <= MAX_SCALE ? scale : null;
}
