/**
 * Extraction oracle for the help dialog's 188 keyboard shortcuts.
 *
 * Same argument as `extraction.test.ts`: nobody reviews 188 label moves by eye.
 * `__fixtures__/pre-i18n-hotkeys.json` is the table parsed out of
 * `components/help-dialog.tsx` before the extraction, and these tests assert the
 * dictionary reproduces every description exactly.
 *
 * The `keys` half of the fixture guards the opposite property: key COMBINATIONS
 * must NOT have moved into the dictionary. `Ctrl+Z` is bound to a physical key,
 * so a translated shortcut is a broken shortcut — the combos stay in the
 * component, and this test fails if any of them leak into `en.ts`.
 */

import { describe, it, expect } from "bun:test";
import { readFileSync } from "node:fs";
import { en } from "./locales/en";
import fixture from "./__fixtures__/pre-i18n-hotkeys.json";

const hotkeys = en.hotkeys as Record<string, string>;
const categories = en.hotkeyCategory as Record<string, string>;

/** Descriptions changed after extraction because the shortcut itself changed. Keep it short. */
const INTENTIONAL_EDITS: Record<string, { now: string; why: string }> = {
    'editor-penStraightSegmentConstrainTo15Steps': {
        now: 'Pen: straight segment — constrain to 45° steps',
        why: 'v0.8.268: Pen Shift-constrain moved from 15° to 45° (Illustrator parity, Anshika review Phase 2)',
    },
    'touchPen-penStraightSegment': {
        now: 'Pen: straight segment (45° steps)',
        why: 'Same v0.8.268 change as above; this Touch & Pen entry was missed then and kept saying 15° until v0.8.293',
    },
    'editor-navigateMindmap': {
        now: 'Navigate Mindmap (follows the layout)',
        why: 'Mindmap arrow keys used to be hardcoded left=parent, which only described horizontal-right; they now resolve the relative from actual node positions, so the direction depends on the layout (bug #411/#417)',
    },
    'editor-nudgeCoarseFine': {
        now: 'Nudge — large / fine (10 px / 0.1 px unless changed in Settings)',
        why: 'v0.8.328: the nudge distances became settings (Settings → Pen & Input), so 10 px / 0.1 px are now defaults, not fixed',
    },
};

describe("shortcut descriptions survived extraction", () => {
    it("extracted all 188", () => {
        // The fixture is frozen — it is the pre-extraction table, and it never grows.
        expect(Object.keys(fixture.hotkeys)).toHaveLength(188);
        // The dictionary may grow as new shortcuts ship; what it may never do is LOSE one
        // of the 188. Pinning the count instead made every new shortcut fail this oracle,
        // which says nothing about whether the extraction was faithful.
        const missing = Object.keys(fixture.hotkeys).filter((k) => !(k in hotkeys));
        expect(missing).toEqual([]);
        expect(Object.keys(hotkeys).length).toBeGreaterThanOrEqual(188);
    });

    it("reproduces every description character for character", () => {
        const changed: string[] = [];
        for (const [key, label] of Object.entries(fixture.hotkeys)) {
            // A shortcut whose BEHAVIOUR changed after extraction gets new words on purpose. The
            // fixture stays frozen; the edit is listed here with its reason, and must match exactly.
            if (key in INTENTIONAL_EDITS) {
                if (hotkeys[key] !== INTENTIONAL_EDITS[key].now) changed.push(`${key}: expected the listed edit ${JSON.stringify(INTENTIONAL_EDITS[key].now)}, got ${JSON.stringify(hotkeys[key])}`);
                continue;
            }
            if (hotkeys[key] !== label) changed.push(`${key}: ${JSON.stringify(label)} → ${JSON.stringify(hotkeys[key])}`);
        }
        expect(changed).toEqual([]);
    });

    it("carries all seven category headings", () => {
        for (const [slug, title] of Object.entries(fixture.hotkeyCategory)) {
            expect(categories[slug]).toBe(title);
        }
        expect(Object.keys(categories)).toHaveLength(7);
    });

    it("keys every description to a category that exists", () => {
        const orphans = Object.keys(hotkeys).filter((k) => !(k.split("-")[0] in categories));
        expect(orphans).toEqual([]);
    });
});

describe("key combinations stayed OUT of the dictionary", () => {
    const dictText = JSON.stringify(en);

    it("did not move any combo into the translated strings", () => {
        // A translator handed "Ctrl+Shift+E" will eventually localise the letter,
        // and the shortcut silently stops matching the keybinding.
        const leaked = Object.entries(fixture.keys)
            .filter(([, combo]) => /^[A-Za-z]+(\+[A-Za-z0-9]+)+$/.test(combo))
            .filter(([, combo]) => dictText.includes(`"${combo}"`));
        expect(leaked).toEqual([]);
    });

    it("still defines a combo for every description", () => {
        // The rewrite must not have dropped a `keys` value while moving labels out.
        const source = readFileSync(new URL("../components/help-dialog.tsx", import.meta.url).pathname, "utf8");
        const missing = Object.keys(fixture.hotkeys).filter((key) => !source.includes(`{ key: '${key}', keys: `));
        expect(missing).toEqual([]);
    });

    it("preserves the one combo written with double quotes (Ctrl+' / Shift+')", () => {
        // The grid toggle gained Illustrator's Ctrl+' (Sep 2026); the quote-in-a-combo case is
        // what this guards, whichever keys the entry lists.
        const source = readFileSync(new URL("../components/help-dialog.tsx", import.meta.url).pathname, "utf8");
        expect(source).toContain(`keys: "Ctrl+' / Shift+'"`);
    });
});
