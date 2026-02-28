/**
 * Slide Element Factory
 * Creates positioned DrawingElement arrays for slide layouts.
 * Shared by: presentation templates, AI slide generator, markdown import.
 */

import type { DrawingElement } from '../types';
import type { SlidePalette } from '../types/template-types';

const SLIDE_W = 1920;
const SLIDE_H = 1080;
const PAD = 80;       // slide padding
const PAD_TOP = 60;

// ─── Element Helpers ────────────────────────────────────────

let _counter = 0;
function genId(prefix: string = 'el'): string {
    return `${prefix}-${Date.now()}-${++_counter}`;
}

function textEl(
    text: string, x: number, y: number, w: number, h: number,
    opts: {
        fontSize?: number; textAlign?: 'left' | 'center' | 'right';
        textColor?: string; fontFamily?: string; bold?: boolean; italic?: boolean;
        verticalAlign?: 'top' | 'middle' | 'bottom'; opacity?: number;
    } = {}
): Partial<DrawingElement> {
    return {
        id: genId('text'),
        type: 'text',
        x, y, width: w, height: h,
        text,
        fontSize: opts.fontSize ?? 28,
        fontFamily: (opts.fontFamily ?? 'poppins') as any,
        textAlign: opts.textAlign ?? 'left',
        verticalAlign: opts.verticalAlign ?? 'top',
        textColor: opts.textColor ?? '#1e293b',
        fontWeight: opts.bold ? 'bold' : undefined,
        fontStyle: opts.italic ? 'italic' : undefined,
        strokeColor: 'transparent',
        backgroundColor: 'transparent',
        fillStyle: 'solid',
        strokeWidth: 0,
        strokeStyle: 'solid',
        opacity: opts.opacity ?? 100,
        roughness: 0,
        angle: 0,
        renderStyle: 'architectural',
        seed: Math.floor(Math.random() * 2 ** 31),
        roundness: null,
        locked: false,
        link: null,
        layerId: 'default-layer',
    };
}

function rectEl(
    x: number, y: number, w: number, h: number,
    opts: { backgroundColor?: string; strokeColor?: string; borderRadius?: number; opacity?: number } = {}
): Partial<DrawingElement> {
    return {
        id: genId('rect'),
        type: 'rectangle',
        x, y, width: w, height: h,
        strokeColor: opts.strokeColor ?? 'transparent',
        backgroundColor: opts.backgroundColor ?? '#3498db',
        fillStyle: 'solid',
        strokeWidth: 0,
        strokeStyle: 'solid',
        opacity: opts.opacity ?? 100,
        roughness: 0,
        angle: 0,
        renderStyle: 'architectural',
        seed: Math.floor(Math.random() * 2 ** 31),
        roundness: null,
        locked: false,
        link: null,
        layerId: 'default-layer',
        borderRadius: opts.borderRadius,
    };
}

// ─── Slide Layout Functions ─────────────────────────────────

/**
 * Title slide: large centered title + subtitle + accent bar
 */
export function createTitleSlideElements(
    title: string, subtitle: string | undefined,
    palette: SlidePalette
): Partial<DrawingElement>[] {
    const els: Partial<DrawingElement>[] = [];

    // Title
    els.push(textEl(title, PAD, 320, SLIDE_W - PAD * 2, 140, {
        fontSize: 64, textAlign: 'center', textColor: palette.text, bold: true,
        verticalAlign: 'middle',
    }));

    // Accent bar
    els.push(rectEl(SLIDE_W / 2 - 150, 470, 300, 5, { backgroundColor: palette.accent }));

    // Subtitle
    if (subtitle) {
        els.push(textEl(subtitle, PAD + 100, 500, SLIDE_W - PAD * 2 - 200, 80, {
            fontSize: 28, textAlign: 'center', textColor: palette.text + 'cc',
        }));
    }

    return els;
}

/**
 * Content slide: title at top + bullet list
 */
export function createContentSlideElements(
    title: string, bullets: string[] | undefined, body: string | undefined,
    palette: SlidePalette
): Partial<DrawingElement>[] {
    const els: Partial<DrawingElement>[] = [];

    // Title
    els.push(textEl(title, PAD, PAD_TOP, SLIDE_W - PAD * 2, 80, {
        fontSize: 40, textColor: palette.primary, bold: true,
    }));

    // Title underline
    els.push(rectEl(PAD, PAD_TOP + 85, 120, 4, { backgroundColor: palette.accent }));

    if (bullets && bullets.length > 0) {
        const startY = 180;
        const lineH = 70;
        bullets.forEach((bullet, i) => {
            // Bullet dot
            els.push(rectEl(PAD + 10, startY + i * lineH + 12, 10, 10, {
                backgroundColor: palette.accent, borderRadius: 50,
            }));
            // Bullet text
            els.push(textEl(bullet, PAD + 40, startY + i * lineH, SLIDE_W - PAD * 2 - 60, lineH - 10, {
                fontSize: 26, textColor: palette.text,
            }));
        });
    } else if (body) {
        els.push(textEl(body, PAD, 180, SLIDE_W - PAD * 2, SLIDE_H - 260, {
            fontSize: 24, textColor: palette.text,
        }));
    }

    return els;
}

/**
 * Two-column slide: title + left/right columns
 */
export function createTwoColumnElements(
    title: string, leftItems: string[] | undefined, rightItems: string[] | undefined,
    palette: SlidePalette
): Partial<DrawingElement>[] {
    const els: Partial<DrawingElement>[] = [];

    // Title
    els.push(textEl(title, PAD, PAD_TOP, SLIDE_W - PAD * 2, 80, {
        fontSize: 40, textColor: palette.primary, bold: true,
    }));

    els.push(rectEl(PAD, PAD_TOP + 85, 120, 4, { backgroundColor: palette.accent }));

    // Divider line
    els.push(rectEl(SLIDE_W / 2 - 1, 180, 2, SLIDE_H - 260, { backgroundColor: palette.primary + '33' }));

    const colW = SLIDE_W / 2 - PAD - 30;
    const startY = 190;
    const lineH = 65;

    // Left column
    (leftItems || []).forEach((item, i) => {
        els.push(rectEl(PAD + 10, startY + i * lineH + 10, 8, 8, { backgroundColor: palette.accent, borderRadius: 50 }));
        els.push(textEl(item, PAD + 35, startY + i * lineH, colW, lineH - 10, {
            fontSize: 24, textColor: palette.text,
        }));
    });

    // Right column
    (rightItems || []).forEach((item, i) => {
        const rightX = SLIDE_W / 2 + 20;
        els.push(rectEl(rightX + 10, startY + i * lineH + 10, 8, 8, { backgroundColor: palette.primary, borderRadius: 50 }));
        els.push(textEl(item, rightX + 35, startY + i * lineH, colW, lineH - 10, {
            fontSize: 24, textColor: palette.text,
        }));
    });

    return els;
}

/**
 * Quote slide: large centered quote + attribution
 */
export function createQuoteElements(
    quoteText: string, attribution: string | undefined,
    palette: SlidePalette
): Partial<DrawingElement>[] {
    const els: Partial<DrawingElement>[] = [];

    // Large opening quote mark
    els.push(textEl('\u201C', PAD + 60, 200, 200, 200, {
        fontSize: 160, textColor: palette.accent + '44', textAlign: 'left',
    }));

    // Quote text
    els.push(textEl(quoteText, PAD + 120, 340, SLIDE_W - PAD * 2 - 240, 300, {
        fontSize: 36, textColor: palette.text, italic: true, textAlign: 'center',
        verticalAlign: 'middle',
    }));

    // Attribution
    if (attribution) {
        els.push(rectEl(SLIDE_W / 2 - 40, 660, 80, 3, { backgroundColor: palette.accent }));
        els.push(textEl(`\u2014 ${attribution}`, PAD + 120, 680, SLIDE_W - PAD * 2 - 240, 50, {
            fontSize: 22, textColor: palette.text + 'aa', textAlign: 'center',
        }));
    }

    return els;
}

/**
 * Section break slide: full accent background + large centered title
 */
export function createSectionBreakElements(
    title: string, subtitle: string | undefined,
    palette: SlidePalette
): Partial<DrawingElement>[] {
    const els: Partial<DrawingElement>[] = [];

    // Title
    els.push(textEl(title, PAD, SLIDE_H / 2 - 80, SLIDE_W - PAD * 2, 100, {
        fontSize: 56, textAlign: 'center', textColor: '#ffffff', bold: true,
        verticalAlign: 'middle',
    }));

    if (subtitle) {
        els.push(textEl(subtitle, PAD + 200, SLIDE_H / 2 + 40, SLIDE_W - PAD * 2 - 400, 60, {
            fontSize: 24, textAlign: 'center', textColor: '#ffffffcc',
        }));
    }

    return els;
}

/**
 * Closing slide: "Thank You" + contact/CTA
 */
export function createClosingElements(
    title: string, subtitle: string | undefined,
    palette: SlidePalette
): Partial<DrawingElement>[] {
    const els: Partial<DrawingElement>[] = [];

    // Title
    els.push(textEl(title, PAD, SLIDE_H / 2 - 100, SLIDE_W - PAD * 2, 120, {
        fontSize: 60, textAlign: 'center', textColor: palette.primary, bold: true,
        verticalAlign: 'middle',
    }));

    // Accent bar
    els.push(rectEl(SLIDE_W / 2 - 100, SLIDE_H / 2 + 30, 200, 4, { backgroundColor: palette.accent }));

    if (subtitle) {
        els.push(textEl(subtitle, PAD + 200, SLIDE_H / 2 + 60, SLIDE_W - PAD * 2 - 400, 60, {
            fontSize: 24, textAlign: 'center', textColor: palette.text + 'aa',
        }));
    }

    return els;
}

/**
 * Image-text slide: title + body text on left (image placeholder right)
 */
export function createImageTextElements(
    title: string, body: string | undefined,
    palette: SlidePalette
): Partial<DrawingElement>[] {
    const els: Partial<DrawingElement>[] = [];

    // Title
    els.push(textEl(title, PAD, PAD_TOP, SLIDE_W / 2 - PAD, 80, {
        fontSize: 40, textColor: palette.primary, bold: true,
    }));

    els.push(rectEl(PAD, PAD_TOP + 85, 100, 4, { backgroundColor: palette.accent }));

    // Body text (left half)
    if (body) {
        els.push(textEl(body, PAD, 180, SLIDE_W / 2 - PAD - 40, SLIDE_H - 260, {
            fontSize: 22, textColor: palette.text,
        }));
    }

    // Image placeholder (right half)
    els.push(rectEl(SLIDE_W / 2 + 20, PAD_TOP, SLIDE_W / 2 - PAD - 20, SLIDE_H - PAD_TOP - PAD, {
        backgroundColor: palette.primary + '15', strokeColor: palette.primary + '44', borderRadius: 12,
    }));
    els.push(textEl('Image', SLIDE_W / 2 + 20, SLIDE_H / 2 - 30, SLIDE_W / 2 - PAD - 20, 60, {
        fontSize: 24, textAlign: 'center', textColor: palette.primary + '66',
        verticalAlign: 'middle',
    }));

    return els;
}

// ─── Palette Presets ────────────────────────────────────────

export const PALETTES: Record<string, SlidePalette> = {
    corporate: { primary: '#3498db', secondary: '#1e3a5f', accent: '#e74c3c', background: '#ffffff', text: '#1e293b' },
    forest: { primary: '#27ae60', secondary: '#1a4d2e', accent: '#f39c12', background: '#f9fafb', text: '#1e293b' },
    royal: { primary: '#8b5cf6', secondary: '#3b1f6e', accent: '#f59e0b', background: '#faf5ff', text: '#1e293b' },
    sunset: { primary: '#f97316', secondary: '#7c2d12', accent: '#3b82f6', background: '#fffbeb', text: '#1e293b' },
    dark: { primary: '#60a5fa', secondary: '#0f172a', accent: '#fbbf24', background: '#1e293b', text: '#f1f5f9' },
    minimalist: { primary: '#334155', secondary: '#0f172a', accent: '#3b82f6', background: '#ffffff', text: '#1e293b' },
};

// ─── High-level: AI Slide Spec → Elements ───────────────────

export interface AISlideContent {
    slideType: 'title' | 'content' | 'two-column' | 'image-text' | 'bullets' | 'quote' | 'section-break' | 'closing';
    title?: string;
    subtitle?: string;
    bullets?: string[];
    body?: string;
    quote?: { text: string; attribution?: string };
    leftColumn?: string[];
    rightColumn?: string[];
    backgroundColor?: string;
}

/**
 * Convert an AI slide content spec into positioned elements.
 */
export function createSlideElements(
    slide: AISlideContent,
    palette: SlidePalette
): Partial<DrawingElement>[] {
    switch (slide.slideType) {
        case 'title':
            return createTitleSlideElements(slide.title || 'Untitled', slide.subtitle, palette);
        case 'content':
        case 'bullets':
            return createContentSlideElements(slide.title || '', slide.bullets, slide.body, palette);
        case 'two-column':
            return createTwoColumnElements(slide.title || '', slide.leftColumn, slide.rightColumn, palette);
        case 'quote':
            return createQuoteElements(
                slide.quote?.text || slide.body || '',
                slide.quote?.attribution || slide.subtitle,
                palette
            );
        case 'section-break':
            return createSectionBreakElements(slide.title || '', slide.subtitle, palette);
        case 'closing':
            return createClosingElements(slide.title || 'Thank You', slide.subtitle, palette);
        case 'image-text':
            return createImageTextElements(slide.title || '', slide.body, palette);
        default:
            return createContentSlideElements(slide.title || '', slide.bullets, slide.body, palette);
    }
}

/**
 * Offset all elements to absolute slide position in the spatial canvas.
 */
export function offsetElements(elements: Partial<DrawingElement>[], slideOriginX: number, slideOriginY: number = 0): DrawingElement[] {
    return elements.map(el => ({
        ...el,
        x: (el.x || 0) + slideOriginX,
        y: (el.y || 0) + slideOriginY,
    })) as DrawingElement[];
}
