/**
 * User templates — "Save as Template" persistence.
 *
 * Each user template is a full document snapshot stored in IndexedDB
 * (works offline / without the backend). Loading one restores the snapshot
 * as a new document of its original docType.
 */
import type { UserTemplate } from '../types/template-types';
import type { SlideDocument } from '../types/slide-types';
import { store } from '../store/app-store';
import { buildSlideDocument } from '../utils/document-io';
import { exportPageToPng } from '../utils/export';
import { templatePreviewDataUrl } from './template-preview';
import { isPagedDocType } from '../types/slide-types';
import { createSavedList } from '../storage/saved-list';


const saved = createSavedList<UserTemplate>('yappy:user-templates', t => t.metadata.id);

/** `registry.ts` waits for this to list them. */
export const userTemplatesReady: Promise<void> = saved.ready;

export function listUserTemplates(): UserTemplate[] {
    return saved.all();
}

/** Snapshot the current document into a saved user template. */
export function saveCurrentAsTemplate(name: string, description = ''): UserTemplate | null {
    // The same document a save writes (syncs the active slide first).
    const built = buildSlideDocument(name);
    const doc: SlideDocument = { ...built, metadata: { ...built.metadata, createdAt: built.metadata.updatedAt } };

    // Small thumbnail from the active page. `exportPageToPng` is a true render, so it's
    // the preferred capture — but it needs a page, and the default doc type isn't paged.
    // Without a fallback every template saved from a plain drawing showed the generic
    // placeholder icon in the browser forever, so fall back to the simplified-marks
    // preview drawn from the elements themselves.
    let thumbnail: string | undefined;
    if (isPagedDocType(store.docType) && store.slides.length > 0) {
        try {
            const active = store.slides[store.activeSlideIndex] || store.slides[0];
            const thumbScale = Math.min(1, 320 / Math.max(1, active.dimensions.width));
            thumbnail = exportPageToPng(store.activeSlideIndex, thumbScale, false);
        } catch { /* thumbnail is optional */ }
    }
    if (!thumbnail) {
        try {
            thumbnail = templatePreviewDataUrl({ data: { elements: doc.elements } }) || undefined;
        } catch { /* thumbnail is optional */ }
    }

    const template: UserTemplate = {
        metadata: {
            id: `user-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
            name,
            category: 'my-templates',
            description: description || `Saved ${new Date().toLocaleDateString()}`,
            tags: ['user', store.docType],
            thumbnail,
            pageSize: isPagedDocType(store.docType) && store.slides[0]
                ? { ...store.slides[0].dimensions }
                : undefined,
        },
        doc,
        data: { elements: [], layers: [] },
    };

    saved.put(template);
    return template;
}

export function deleteUserTemplate(id: string): boolean {
    return saved.remove(id);
}
