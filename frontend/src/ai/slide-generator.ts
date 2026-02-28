/**
 * AI Slide Generator
 * Converts a user prompt into a full slide deck via LLM + slide-element-factory.
 */

import { callLLM } from './ai-providers';
import { getActiveProviderConfig, hasAnyApiKey } from './ai-settings';
import { SLIDE_SYSTEM_PROMPT, buildSlideUserPrompt } from './slide-system-prompt';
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
 */
export async function generatePresentation(
    userPrompt: string,
    options: GenerateOptions = {}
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

    // Parse JSON from response
    let spec: { title?: string; colorPalette?: string; slides?: AISlideContent[] };
    try {
        // Strip markdown code fences if present
        let raw = llmResponse.content.trim();
        if (raw.startsWith('```')) {
            raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
        }
        spec = JSON.parse(raw);
    } catch (e) {
        return { success: false, error: 'Failed to parse AI response as JSON. Please try again.' };
    }

    if (!spec.slides || !Array.isArray(spec.slides) || spec.slides.length === 0) {
        return { success: false, error: 'AI returned no slides. Please try a different prompt.' };
    }

    // Resolve palette
    const paletteName = spec.colorPalette || 'corporate';
    const palette: SlidePalette = PALETTES[paletteName] || PALETTES.corporate;

    // Build elements and slides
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

    // Build and load document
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
