/**
 * Startup Launch — 9-slide energetic launch template
 */
import type { PresentationTemplate, SlidePalette } from '../../../types/template-types';
import {
    createTitleSlideElements, createContentSlideElements,
    createTwoColumnElements, createQuoteElements,
    createSectionBreakElements, createClosingElements,
    createImageTextElements,
} from '../../../utils/slide-element-factory';

const palette: SlidePalette = {
    primary: '#f97316', secondary: '#7c2d12', accent: '#3b82f6',
    background: '#fffbeb', text: '#1e293b',
};

export const startup: PresentationTemplate = {
    metadata: {
        id: 'startup',
        name: 'Startup Launch',
        category: 'presentations',
        description: 'Energetic template for product launches and announcements',
        tags: ['startup', 'launch', 'product', 'announcement'],
        order: 7,
    },
    palette,
    slides: [
        {
            name: 'Launch',
            backgroundColor: palette.secondary,
            elements: createTitleSlideElements('Product Launch', 'Introducing the next big thing', palette),
        },
        {
            name: 'The Vision',
            backgroundColor: palette.background,
            elements: createQuoteElements(
                'We\'re building the future of how people work together.',
                'Our Founding Vision',
                palette),
        },
        {
            name: 'Problem',
            backgroundColor: palette.background,
            elements: createContentSlideElements('The Problem We Solve', [
                'Teams waste 30% of their time on coordination overhead',
                'Information silos prevent effective collaboration',
                'Existing tools are complex and fragmented',
                'Remote work amplifies these challenges',
            ], undefined, palette),
        },
        {
            name: 'Solution',
            backgroundColor: palette.background,
            elements: createImageTextElements('Meet Our Product',
                'An intelligent workspace that brings your team, tools, and data together in one place. Powered by AI, designed for humans. Setup in 5 minutes, productivity gains from day one.',
                palette),
        },
        {
            name: 'How It Works',
            backgroundColor: palette.background,
            elements: createContentSlideElements('How It Works', [
                'Connect — Link your existing tools and data sources',
                'Organize — AI automatically structures your workflows',
                'Collaborate — Real-time shared workspaces for every team',
                'Analyze — Actionable insights from your activity data',
            ], undefined, palette),
        },
        {
            name: 'Early Results',
            backgroundColor: palette.background,
            elements: createTwoColumnElements('Early Results',
                ['500 beta users', '92% daily active rate', '4.9★ satisfaction', '45 min saved/day'],
                ['30+ integrations', '< 2 min onboarding', '99.9% uptime', 'SOC 2 compliant'],
                palette),
        },
        {
            name: 'Pricing',
            backgroundColor: palette.background,
            elements: createTwoColumnElements('Simple Pricing',
                ['Free — Up to 5 users', 'Unlimited projects', 'Core integrations', 'Community support'],
                ['Pro — $12/user/month', 'Unlimited everything', 'Advanced AI features', 'Priority support + SLA'],
                palette),
        },
        {
            name: 'Roadmap',
            backgroundColor: palette.secondary,
            elements: createSectionBreakElements('What\'s Next', 'Q2: Mobile App  ·  Q3: Enterprise  ·  Q4: API Platform', palette),
        },
        {
            name: 'Get Started',
            backgroundColor: palette.background,
            elements: createClosingElements('Try It Free Today', 'product.com/start  |  hello@product.com', palette),
        },
    ],
    data: { elements: [], layers: [{ id: 'default-layer', name: 'Layer 1', visible: true, locked: false }] },
};
