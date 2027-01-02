/**
 * font-loading — make sure the app's webfonts are really available before anything
 * measures text with them.
 *
 * Text-bearing elements are auto-sized from `ctx.measureText()` at creation, and the
 * result is written to `el.width`/`el.height` and **saved with the document**. So a
 * measurement taken before the webfont is available doesn't just look wrong for a
 * moment — it bakes the fallback font's metrics permanently into the drawing.
 *
 * The trap is that the obvious guard doesn't work. `document.fonts.status` reads
 * `"loaded"` and `document.fonts.ready` resolves on a freshly-booted page while
 * `document.fonts.check('28px Handlee')` is still **false**: `ready` only settles the
 * fonts that have actually been *requested*, and a family that only appears in a CSS
 * `@import` isn't requested until something first renders with it. Measured cold vs
 * warm, `"AbstractFactory"` at 28px Handlee is 180.39px vs 187.00px — a 3.7% error that
 * silently changed the size of every auto-sized box.
 *
 * `document.fonts.load(...)` is the call that forces the request. This module fires it
 * for every built-in family at boot and hands back a promise, so headless renderers can
 * await a known-good state instead of rendering once to warm the cache.
 *
 * See docs/connector-anchor-direction-spec.md — this was found as "Yappy.clear() leaks
 * state", because clear() happened to be what sat between the cold render and the warm one.
 */

import { clearTextMetricsCache, getBuiltInFontStacks } from './text-utils';

/** Weight/style combinations the app can ask for; each is a separate font FACE. */
const VARIANTS = ['400', '700', 'italic 400', 'italic 700'];

/** How long `fontsReady()` waits for the stylesheet. The font files themselves get all the time they
 *  need, and fonts that come after this limit are still used. */
const STYLESHEET_WAIT_MS = 10_000;

let pending: Promise<void> | null = null;
/** False from the moment we start waiting for the page's font stylesheet until it is in use. */
let stylesheetInUse = true;

/**
 * Put the page's font stylesheet to use once it has arrived. index.html links it with
 * `media="print"` so that it does not block the editor from starting. Until it is here no built-in
 * family is known, and `document.fonts.load()` would report success at once, having loaded nothing.
 * A page without the link (the SDK adds its own) has nothing to wait for.
 */
function stylesheet(): Promise<void> {
    const link = document.querySelector<HTMLLinkElement>('link[data-app-fonts]');
    if (!link) return Promise.resolve();
    stylesheetInUse = false;
    return new Promise(resolve => {
        const use = () => { link.media = 'all'; stylesheetInUse = true; resolve(); };
        if (link.sheet) { use(); return; }
        link.addEventListener('load', use, { once: true });
        link.addEventListener('error', () => resolve(), { once: true });
    });
}

/** First family in a CSS stack, quoted if it needs to be (`Source Code Pro` → `"Source Code Pro"`). */
function primaryFamily(stack: string): string {
    const first = stack.split(',')[0].trim().replace(/^["']|["']$/g, '');
    return /\s/.test(first) ? `"${first}"` : first;
}

/**
 * Request every built-in font face. Idempotent — repeated calls share one promise.
 * Never rejects, and does not wait for ever: a blocked or offline font must degrade to the
 * fallback metrics rather than stall boot or break an export.
 */
export function preloadAppFonts(): Promise<void> {
    if (pending) return pending;
    if (typeof document === 'undefined' || !document.fonts) {
        pending = Promise.resolve();
        return pending;
    }
    // After giving up, don't ask for faces: `document.fonts.ready` hangs while the stylesheet does.
    let waiting = true;
    const arrived = stylesheet().then(() => { waiting = false; return loadFaces(); });
    const gaveUp = new Promise<void>(resolve => setTimeout(() => { if (waiting) resolve(); }, STYLESHEET_WAIT_MS));
    pending = Promise.race([arrived, gaveUp]).catch(() => undefined);
    return pending;
}

async function loadFaces(): Promise<void> {
    const loads: Promise<unknown>[] = [];
    for (const stack of getBuiltInFontStacks()) {
        const family = primaryFamily(stack);
        for (const v of VARIANTS) {
            // 16px is arbitrary: the size does not affect WHICH face is fetched.
            try { loads.push(document.fonts.load(`${v} 16px ${family}`).catch(() => undefined)); }
            catch { /* malformed family — skip rather than fail the batch */ }
        }
    }
    await Promise.all(loads);
    await document.fonts.ready;
    clearTextMetricsCache();
}

/**
 * Resolves once the built-in fonts are usable for measurement. Exposed on the API as
 * `Yappy.fontsReady()` so a headless renderer can await it before importing a document.
 */
export function fontsReady(): Promise<void> {
    return preloadAppFonts();
}

/** True when every built-in family is available to `measureText` right now. */
export function fontsAreLoaded(): boolean {
    if (typeof document === 'undefined' || !document.fonts) return true;
    if (!stylesheetInUse) return false;
    return getBuiltInFontStacks().every(stack => {
        try { return document.fonts.check(`16px ${primaryFamily(stack)}`); }
        catch { return true; }
    });
}
