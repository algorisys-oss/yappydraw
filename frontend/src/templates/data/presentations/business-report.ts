/**
 * Business Report — 8-slide professional report template
 */
import type { PresentationTemplate, SlidePalette } from '../../../types/template-types';
import {
    createTitleSlideElements, createContentSlideElements,
    createTwoColumnElements, createSectionBreakElements,
    createClosingElements,
} from '../../../utils/slide-element-factory';

const palette: SlidePalette = {
    primary: '#1e3a5f', secondary: '#0f1d30', accent: '#2ecc71',
    background: '#f8fafc', text: '#1e293b',
};

export const businessReport: PresentationTemplate = {
    metadata: {
        id: 'business-report',
        name: 'Business Report',
        category: 'presentations',
        description: 'Professional quarterly or annual business report',
        tags: ['business', 'report', 'corporate', 'quarterly'],
        order: 2,
    },
    palette,
    slides: [
        {
            name: 'Cover',
            backgroundColor: palette.secondary,
            elements: createTitleSlideElements('Annual Business Report', 'FY 2025 — Performance & Strategy', palette),
        },
        {
            name: 'Agenda',
            backgroundColor: palette.background,
            elements: createContentSlideElements('Agenda', [
                'Executive Summary',
                'Financial Performance',
                'Key Achievements',
                'Market Analysis',
                'Strategic Priorities',
                'Outlook & Next Steps',
            ], undefined, palette),
        },
        {
            name: 'Executive Summary',
            backgroundColor: palette.background,
            elements: createContentSlideElements('Executive Summary', undefined,
                'This fiscal year delivered strong results across all key metrics. Revenue grew 35% year-over-year, driven by new product launches and geographic expansion. Customer retention remained above 95%, and we successfully entered two new markets. Our focus on operational efficiency improved gross margins by 400 basis points.',
                palette),
        },
        {
            name: 'Financial Performance',
            backgroundColor: palette.background,
            elements: createTwoColumnElements('Financial Performance',
                ['Revenue: $48M (+35%)', 'Gross Margin: 78%', 'Operating Income: $8.5M', 'Free Cash Flow: $6.2M'],
                ['Customers: 2,400 (+45%)', 'ARR per Customer: $20K', 'Churn Rate: 4.8%', 'Net Retention: 125%'],
                palette),
        },
        {
            name: 'Key Achievements',
            backgroundColor: palette.background,
            elements: createContentSlideElements('Key Achievements', [
                'Launched 3 new product lines generating $8M revenue',
                'Expanded to European and APAC markets',
                'Achieved SOC 2 Type II certification',
                'Grew engineering team from 45 to 80',
                'Won "Best Innovation" at industry awards',
            ], undefined, palette),
        },
        {
            name: 'Market Analysis',
            backgroundColor: palette.background,
            elements: createTwoColumnElements('Market Analysis',
                ['Market size: $25B (2025)', 'Growth rate: 18% CAGR', 'Our market share: 3.2%', 'Top 3 competitor threat: Moderate'],
                ['Emerging opportunity: AI/ML', 'Regulatory tailwind: Favorable', 'Customer demand: Strong', 'Pricing power: Increasing'],
                palette),
        },
        {
            name: 'Strategic Priorities',
            backgroundColor: palette.secondary,
            elements: createSectionBreakElements('Strategic Priorities for FY 2026', 'Growth · Innovation · Efficiency', palette),
        },
        {
            name: 'Closing',
            backgroundColor: palette.background,
            elements: createClosingElements('Questions?', 'Thank you for your time and support', palette),
        },
    ],
    data: { elements: [], layers: [{ id: 'default-layer', name: 'Layer 1', visible: true, locked: false }] },
};
