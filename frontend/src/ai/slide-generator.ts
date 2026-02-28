/**
 * AI Slide Generator
 * Converts a user prompt into a full slide deck via LLM + slide-element-factory.
 *
 * Supports two modes:
 * - "quick" (default): Single LLM call — fast but content may be generic
 * - "deep": 2-stage agentic pipeline — Content Agent → Visual Agent — richer output
 */

import { callLLM } from './ai-providers';
import { getActiveProviderConfig, hasAnyApiKey } from './ai-settings';
import { SLIDE_SYSTEM_PROMPT, buildSlideUserPrompt } from './slide-system-prompt';
import { CONTENT_AGENT_PROMPT, buildContentUserPrompt } from './slide-content-prompt';
import { VISUAL_AGENT_PROMPT } from './slide-visual-prompt';
import {
    createSlideElements, offsetElements, PALETTES,
    type AISlideContent,
} from '../utils/slide-element-factory';
import type { SlidePalette } from '../types/template-types';
import type { DrawingElement } from '../types';
import { loadDocument } from '../store/app-store';
import { generateId } from '../utils/id-generator';

export interface GenerateOptions {
    style?: string;       // 'auto' | 'corporate' | 'forest' | 'royal' | 'sunset' | 'dark' | 'minimalist'
    slideCount?: number;  // 0 = auto, or specific count (6-50)
    clearCanvas?: boolean;
    mode?: 'quick' | 'deep';  // generation mode (default: 'quick')
}

export interface GeneratePresResult {
    success: boolean;
    slideCount?: number;
    title?: string;
    error?: string;
    duration?: number;
}

/**
 * Main entry point: user prompt → slide deck on canvas.
 * Dispatches to quick (single-shot) or deep (2-stage agentic) mode.
 */
export async function generatePresentation(
    userPrompt: string,
    options: GenerateOptions = {},
    onProgress?: (stage: string) => void,
): Promise<GeneratePresResult> {
    if (options.mode === 'deep') {
        return generatePresentationDeep(userPrompt, options, onProgress);
    }
    return generatePresentationQuick(userPrompt, options, onProgress);
}

// ── Quick Mode (single LLM call) ─────────────────────────

async function generatePresentationQuick(
    userPrompt: string,
    options: GenerateOptions,
    onProgress?: (stage: string) => void,
): Promise<GeneratePresResult> {
    const startTime = performance.now();

    if (!hasAnyApiKey()) {
        return { success: false, error: 'No API key configured. Open AI Settings to add one.' };
    }

    const { provider, model, apiKey } = getActiveProviderConfig();
    const userMsg = buildSlideUserPrompt(userPrompt, {
        style: options.style,
        slideCount: options.slideCount || undefined,
    });

    // Scale maxTokens based on slide count (~250 tokens per slide)
    const requestedSlides = options.slideCount || 10;
    const maxTokens = Math.min(Math.max(requestedSlides * 250, 4096), 16384);

    onProgress?.('Generating slides...');

    // Call LLM
    const llmResponse = await callLLM({
        provider,
        model,
        apiKey,
        systemPrompt: SLIDE_SYSTEM_PROMPT,
        userPrompt: userMsg,
        temperature: 0.7,
        maxTokens,
    });

    if (!llmResponse.success) {
        return { success: false, error: llmResponse.error || 'LLM request failed' };
    }

    // Parse and build
    const spec = parseSlideSpec(llmResponse.content);
    if (!spec.success) return { success: false, error: spec.error };

    return buildSlideDocument(spec.data!, startTime);
}

// ── Deep Mode (2-stage agentic pipeline) ──────────────────

async function generatePresentationDeep(
    userPrompt: string,
    options: GenerateOptions,
    onProgress?: (stage: string) => void,
): Promise<GeneratePresResult> {
    const startTime = performance.now();

    if (!hasAnyApiKey()) {
        return { success: false, error: 'No API key configured. Open AI Settings to add one.' };
    }

    const { provider, model, apiKey } = getActiveProviderConfig();

    // ── Stage 1: Content Agent ──
    onProgress?.('Researching and writing content...');

    const contentUserPrompt = buildContentUserPrompt(userPrompt, {
        style: options.style,
        slideCount: options.slideCount || undefined,
    });

    const requestedSlides = options.slideCount || 10;
    const contentMaxTokens = Math.min(Math.max(requestedSlides * 300, 4096), 16384);

    const contentResponse = await callLLM({
        provider,
        model,
        apiKey,
        systemPrompt: CONTENT_AGENT_PROMPT,
        userPrompt: contentUserPrompt,
        temperature: 0.7,
        maxTokens: contentMaxTokens,
    });

    if (!contentResponse.success) {
        return { success: false, error: `Content agent failed: ${contentResponse.error || 'Unknown error'}` };
    }

    // Parse content agent output
    let contentSpec: any;
    try {
        contentSpec = parseJsonResponse(contentResponse.content);
    } catch (e) {
        return { success: false, error: 'Content agent returned invalid JSON. Please try again.' };
    }

    if (!contentSpec.sections || !Array.isArray(contentSpec.sections)) {
        return { success: false, error: 'Content agent returned no sections. Please try again.' };
    }

    // ── Stage 2: Visual Designer Agent ──
    onProgress?.('Designing visual layout...');

    // Count total slides from content for token budget
    const totalContentSlides = contentSpec.sections.reduce(
        (sum: number, s: any) => sum + (s.slides?.length || 0), 0
    );
    // Visual agent adds section-break slides, so budget slightly higher
    const visualMaxTokens = Math.min(Math.max((totalContentSlides + 5) * 250, 4096), 16384);

    const visualResponse = await callLLM({
        provider,
        model,
        apiKey,
        systemPrompt: VISUAL_AGENT_PROMPT,
        userPrompt: JSON.stringify(contentSpec),
        temperature: 0.3,
        maxTokens: visualMaxTokens,
    });

    if (!visualResponse.success) {
        // Fallback: try heuristic mapping instead of failing
        onProgress?.('Visual agent failed, applying heuristic layout...');
        const fallbackSpec = heuristicVisualMapping(contentSpec, options.style);
        return buildSlideDocument(fallbackSpec, startTime);
    }

    // Parse visual agent output
    const spec = parseSlideSpec(visualResponse.content);
    if (!spec.success) {
        // Fallback on parse failure too
        onProgress?.('Applying heuristic layout...');
        const fallbackSpec = heuristicVisualMapping(contentSpec, options.style);
        return buildSlideDocument(fallbackSpec, startTime);
    }

    return buildSlideDocument(spec.data!, startTime);
}

// ── Shared Utilities ──────────────────────────────────────

/** Parse JSON from an LLM response, stripping markdown fences. */
function parseJsonResponse(content: string): any {
    let raw = content.trim();
    if (raw.startsWith('```')) {
        raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
    }
    // Try direct parse
    try { return JSON.parse(raw); } catch { /* fall through */ }
    // Try extracting from first { to last }
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start !== -1 && end > start) {
        return JSON.parse(raw.substring(start, end + 1));
    }
    throw new Error('No valid JSON found');
}

/** Parse the final slide spec from LLM response. */
function parseSlideSpec(content: string): {
    success: boolean;
    data?: { title?: string; colorPalette?: string; slides: AISlideContent[] };
    error?: string;
} {
    let spec: any;
    try {
        spec = parseJsonResponse(content);
    } catch (e) {
        return { success: false, error: 'Failed to parse AI response as JSON. Please try again.' };
    }

    if (!spec.slides || !Array.isArray(spec.slides) || spec.slides.length === 0) {
        return { success: false, error: 'AI returned no slides. Please try a different prompt.' };
    }

    return { success: true, data: spec };
}

/** Build the slide document from a parsed spec and load it onto canvas. */
function buildSlideDocument(
    spec: { title?: string; colorPalette?: string; slides: AISlideContent[] },
    startTime: number,
): GeneratePresResult {
    const paletteName = spec.colorPalette || 'corporate';
    const palette: SlidePalette = PALETTES[paletteName] || PALETTES.corporate;

    const SLIDE_GAP = 2000;
    const allElements: DrawingElement[] = [];
    const slides: any[] = [];

    spec.slides.forEach((slideSpec, index) => {
        const spatialX = index * SLIDE_GAP;
        const relativeElements = createSlideElements(slideSpec, palette);
        const positioned = offsetElements(relativeElements, spatialX, 0);

        allElements.push(...positioned);

        slides.push({
            id: generateId('slide'),
            name: slideSpec.title || `Slide ${index + 1}`,
            spatialPosition: { x: spatialX, y: 0 },
            dimensions: { width: 1920, height: 1080 },
            order: index,
            backgroundColor: slideSpec.backgroundColor || palette.background,
        });
    });

    const doc = {
        version: 4,
        metadata: { name: spec.title || 'AI Presentation', docType: 'slides' as const },
        elements: allElements,
        layers: [{ id: 'default-layer', name: 'Layer 1', visible: true, locked: false, opacity: 1, order: 0, backgroundColor: 'transparent' }],
        slides,
        globalSettings: {},
    };
    loadDocument(doc);

    const duration = performance.now() - startTime;
    return {
        success: true,
        slideCount: spec.slides.length,
        title: spec.title,
        duration,
    };
}

// ── Heuristic Fallback ────────────────────────────────────

/** Map content agent output to slide spec using heuristic rules (no LLM). */
function heuristicVisualMapping(
    contentSpec: any,
    stylePref?: string,
): { title?: string; colorPalette?: string; slides: AISlideContent[] } {
    const intentToSlideType: Record<string, string> = {
        title: 'title',
        stats: 'metrics',
        points: 'content',
        story: 'content',
        comparison: 'comparison',
        features: 'card-grid',
        roadmap: 'timeline',
        quote: 'quote',
        overview: 'two-column',
        closing: 'closing',
    };

    // Choose palette from tone suggestion or style preference
    const toneTopalette: Record<string, string> = {
        professional: 'corporate',
        energetic: 'sunset',
        technical: 'dark',
        creative: 'royal',
        minimal: 'minimalist',
    };
    const colorPalette = (stylePref && stylePref !== 'auto')
        ? stylePref
        : toneTopalette[contentSpec.toneSuggestion] || 'corporate';

    const slides: AISlideContent[] = [];

    for (const section of (contentSpec.sections || [])) {
        // Add section-break before each non-first section
        if (slides.length > 0) {
            slides.push({
                slideType: 'section-break',
                title: section.sectionTitle || 'Section',
            } as AISlideContent);
        }

        for (const slide of (section.slides || [])) {
            const slideType = intentToSlideType[slide.intent] || 'content';
            const mapped: any = {
                slideType,
                title: slide.title,
            };

            const c = slide.content || {};

            switch (slide.intent) {
                case 'title':
                case 'closing':
                    mapped.subtitle = c.subtitle;
                    break;
                case 'stats':
                    mapped.metrics = c.metrics;
                    break;
                case 'points':
                    mapped.bullets = c.bullets;
                    mapped.body = c.body;
                    break;
                case 'story':
                    mapped.body = c.body;
                    break;
                case 'comparison':
                    mapped.comparisonLeft = { title: c.leftTitle || 'Option A', items: c.leftItems || [] };
                    mapped.comparisonRight = { title: c.rightTitle || 'Option B', items: c.rightItems || [] };
                    break;
                case 'features':
                    mapped.cards = c.cards;
                    break;
                case 'roadmap':
                    mapped.timelineItems = c.timelineItems;
                    break;
                case 'quote':
                    mapped.quote = { text: c.text, attribution: c.attribution };
                    break;
                case 'overview':
                    mapped.leftColumn = c.leftColumn;
                    mapped.rightColumn = c.rightColumn;
                    break;
            }

            slides.push(mapped as AISlideContent);
        }
    }

    return {
        title: contentSpec.title,
        colorPalette,
        slides,
    };
}
