/**
 * Quarterly Review — 8-slide quarterly business review template
 */
import type { PresentationTemplate, SlidePalette } from '../../../types/template-types';
import {
    createTitleSlideElements, createContentSlideElements,
    createTwoColumnElements, createSectionBreakElements,
    createClosingElements,
} from '../../../utils/slide-element-factory';

const palette: SlidePalette = {
    primary: '#475569', secondary: '#1e293b', accent: '#0ea5e9',
    background: '#f8fafc', text: '#1e293b',
};

export const quarterlyReview: PresentationTemplate = {
    metadata: {
        id: 'quarterly-review',
        name: 'Quarterly Review',
        category: 'presentations',
        description: 'Structured quarterly business review with KPIs and goals',
        tags: ['quarterly', 'review', 'KPI', 'business'],
        order: 10,
    },
    palette,
    slides: [
        {
            name: 'Cover',
            backgroundColor: palette.secondary,
            elements: createTitleSlideElements('Q4 2025 Review', 'Department Name — Quarterly Business Review', palette),
        },
        {
            name: 'Highlights',
            backgroundColor: palette.background,
            elements: createContentSlideElements('Quarter Highlights', [
                'Revenue target exceeded by 12%',
                'Launched 2 major product features',
                'Customer satisfaction at all-time high (NPS 74)',
                'Team expanded by 8 new hires',
                'Zero P0 incidents this quarter',
            ], undefined, palette),
        },
        {
            name: 'KPIs',
            backgroundColor: palette.background,
            elements: createTwoColumnElements('Key Performance Indicators',
                ['Revenue: $12.4M (↑18%)', 'New Customers: 340 (↑22%)', 'Churn: 3.1% (↓0.8%)', 'ARPU: $3,200 (↑12%)'],
                ['DAU: 45K (↑30%)', 'Support CSAT: 94%', 'Deploy Frequency: 4x/week', 'Time to Resolution: 2.1h'],
                palette),
        },
        {
            name: 'Wins',
            backgroundColor: palette.background,
            elements: createContentSlideElements('Key Wins', [
                'Closed largest enterprise deal in company history ($1.2M ACV)',
                'Product featured at industry conference keynote',
                'Reduced infrastructure costs by 25% via optimization',
                'Achieved ISO 27001 certification ahead of schedule',
            ], undefined, palette),
        },
        {
            name: 'Challenges',
            backgroundColor: palette.background,
            elements: createContentSlideElements('Challenges & Learnings', [
                'Hiring velocity below target — adjusted recruiting strategy',
                'Feature X delayed 3 weeks due to scope creep — improved scoping process',
                'APAC expansion slower than planned — pivoting go-to-market approach',
                'Technical debt in legacy module — dedicated sprint planned',
            ], undefined, palette),
        },
        {
            name: 'Next Quarter',
            backgroundColor: palette.secondary,
            elements: createSectionBreakElements('Q1 2026 Goals', 'Growth · Product · Team', palette),
        },
        {
            name: 'Goals',
            backgroundColor: palette.background,
            elements: createTwoColumnElements('Q1 2026 Priorities',
                ['Hit $14M revenue target', 'Launch mobile app (GA)', 'Expand to 3 new markets', 'Hire 12 roles'],
                ['Reduce churn to < 2.5%', 'Ship AI features v1', 'Complete SOC 2 audit', 'Improve NPS to 78'],
                palette),
        },
        {
            name: 'Closing',
            backgroundColor: palette.background,
            elements: createClosingElements('Discussion', 'Questions, feedback, and alignment', palette),
        },
    ],
    data: { elements: [], layers: [{ id: 'default-layer', name: 'Layer 1', visible: true, locked: false }] },
};
