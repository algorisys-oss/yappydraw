/**
 * Safe arithmetic evaluator for numeric inputs — the Illustrator "math in fields"
 * trick (type `200-50%`, `+10`, `*2`, `/3`, `(4+1)*8` and press Return).
 *
 * Implemented as a tiny recursive-descent parser (NOT `eval`/`new Function`), so a
 * field value can never execute arbitrary JS. Grammar:
 *
 *   expr   := term (('+' | '-') term)*
 *   term   := factor (('*' | '/') factor)*
 *   factor := ('+' | '-') factor | '(' expr ')' '%'? | number '%'?
 *
 * `%` means "percent of base" (the field's current value), so with base 200,
 * `200-50%` → 200 − (50% of 200) → 100 ("50% smaller"), matching Illustrator.
 * A leading `*` or `/` is treated as relative to base (`*2` → base×2).
 *
 * Units (TraceDraw's #1495): in a field that holds a LENGTH (`opts.unit` set), each number
 * may carry its own unit — `px pt pc mm cm m in ft`, `"` or `'` — and is converted to the field's
 * unit, so `24mm + 1in` in a mm field is 49.4, and `1in` in a px field is 96. A number with
 * no unit is in the field's unit. Feet may be followed straight away by inches (`12'6"`). In a field with no unit (an angle, a count) a typed unit
 * is refused rather than guessed at. A decimal comma is read like a point (`3,5`), and a
 * degree mark after a number is read past (`45°`).
 *
 * Returns the evaluated number, or null when the text isn't a valid expression
 * (caller should then keep the previous value).
 */
export type LengthUnit = 'px' | 'pt' | 'pc' | 'mm' | 'cm' | 'm' | 'in' | 'ft';
/** World px in one of each unit (CSS reference: 96 px = 1 in). */
export const PX_PER: Record<LengthUnit, number> = { px: 1, pt: 96 / 72, pc: 16, mm: 96 / 25.4, cm: 960 / 25.4, m: 96000 / 25.4, in: 96, ft: 1152 };

export function evaluateNumericExpression(
    text: string | number | null | undefined, base = 0, opts: { unit?: LengthUnit } = {},
): number | null {
    if (text === null || text === undefined) return null;
    let src = String(text).trim();
    if (src === '') return null;
    // Leading * or / means "operate on the current value" (e.g. "*2" → base*2).
    if (/^[*/]/.test(src)) src = String(base) + src;

    let pos = 0;
    const peek = () => src[pos];
    const eof = () => pos >= src.length;
    const skipWs = () => { while (!eof() && /\s/.test(src[pos])) pos++; };

    const applyPercent = (v: number): number => {
        skipWs();
        if (peek() === '%') { pos++; return v * 0.01 * base; }
        return v;
    };

    /** A unit right after a number: converted to the field's unit; refused where it has none. */
    const readUnit = (v: number): number => {
        skipWs();
        const rest = src.slice(pos);
        const m = /^(px|pt|pc|mm|cm|m|in|ft|"|″|'|′|°|deg)(?![a-z])/i.exec(rest);
        if (!m) return v;
        pos += m[1].length;
        const u = m[1].toLowerCase();
        if (u === '°' || u === 'deg') return v;
        if (!opts.unit) throw new Error('no unit in this field');
        const from: LengthUnit = u === '"' || u === '″' ? 'in' : u === "'" || u === '′' ? 'ft' : u as LengthUnit;
        const value = v * PX_PER[from] / PX_PER[opts.unit];
        // 12'6" and 12' 6": inches written straight after feet belong to the same length.
        const inches = from === 'ft' ? /^\s*-?\s*(\d+(?:\.\d+)?)\s*(?:"|″|in(?![a-z]))/i.exec(src.slice(pos)) : null;
        if (!inches || /^\s*-\s/.test(src.slice(pos))) return value;
        pos += inches[0].length;
        return value + parseFloat(inches[1]) * PX_PER.in / PX_PER[opts.unit];
    };

    const parseFactor = (): number => {
        skipWs();
        const c = peek();
        if (c === '+') { pos++; return parseFactor(); }
        if (c === '-') { pos++; return -parseFactor(); }
        if (c === '(') {
            pos++;
            const v = parseExpr();
            skipWs();
            if (peek() !== ')') throw new Error('unbalanced parens');
            pos++;
            return applyPercent(v);
        }
        const start = pos;
        // A decimal comma counts as a point, but only between digits ("3,5").
        while (!eof() && (/[0-9.]/.test(src[pos]) || (src[pos] === ',' && /[0-9]/.test(src[pos + 1] ?? '') && pos > start))) pos++;
        if (pos === start) throw new Error('expected number');
        const lit = src.slice(start, pos).replace(',', '.');
        if (!/^(\d+\.?\d*|\.\d+)$/.test(lit)) throw new Error('bad number');
        let num = parseFloat(lit);
        if (!isFinite(num)) throw new Error('bad number');
        num = readUnit(num);
        return applyPercent(num);
    };

    const parseTerm = (): number => {
        let value = parseFactor();
        for (;;) {
            skipWs();
            const op = peek();
            if (op === '*' || op === '/') {
                pos++;
                const rhs = parseFactor();
                value = op === '*' ? value * rhs : value / rhs;
            } else break;
        }
        return value;
    };

    function parseExpr(): number {
        let value = parseTerm();
        for (;;) {
            skipWs();
            const op = peek();
            if (op === '+' || op === '-') {
                pos++;
                const rhs = parseTerm();
                value = op === '+' ? value + rhs : value - rhs;
            } else break;
        }
        return value;
    }

    try {
        const result = parseExpr();
        skipWs();
        if (!eof()) return null;            // trailing junk → invalid
        return isFinite(result) ? result : null;
    } catch {
        return null;
    }
}
