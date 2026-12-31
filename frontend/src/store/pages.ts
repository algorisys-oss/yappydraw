/**
 * Pages for a plain drawing. Paging has one model, the `Slide` record: Add Pages turns an
 * `infinite` drawing into a `design` document over the same artwork, and Remove Pages turns a
 * design document back into a drawing with an artboard where each page was. Neither moves
 * existing artwork, and each is one undo step.
 */
import { batch } from 'solid-js';
import type { Artboard, DrawingElement } from '../types';
import { createDefaultSlide, type DocType, type Slide } from '../types/slide-types';
import { DEFAULT_DESIGN_PAGE_SIZE } from '../config/page-size-presets';
import { elementsBounds } from '../utils/element-bounds';
import { hasFields, resolveFieldText } from '../utils/slide-fields';
import { ownerSlideIndex, projectMasterPosition } from '../utils/slide-utils';
import { documentScale, scalesInUse } from '../utils/measure-settings';
import { formatScale } from '../utils/units';
import { idBatch } from '../utils/id-generator';
import { t } from '../i18n';
import { showToast } from '../components/toast';
import {
    store, setStore, pushToHistory, bumpDirtyRevision, enterSlide, zoomToFitSlide, cloneElementsAt, setDocType, setDrawingScale,
} from './app-store';

export interface PageSize { width: number; height: number }

type NextId = ReturnType<typeof idBatch>;

const newPage = (name: string, x: number, y: number, size: PageSize, backgroundColor: string, nextId: NextId): Slide => ({
    ...createDefaultSlide(nextId('slide'), name, x, y, size),
    backgroundColor,
});

/** The drawing's artwork as a frame, on whole pixels, or null when there is nothing to frame. */
const artworkFrame = () => {
    if (!store.elements.length) return null;
    const b = elementsBounds(store.elements);
    const x = Math.floor(b.minX), y = Math.floor(b.minY);
    const width = Math.ceil(b.maxX) - x, height = Math.ceil(b.maxY) - y;
    return [x, y, width, height].every(Number.isFinite) && (width > 0 || height > 0)
        ? { x, y, width: Math.max(16, width), height: Math.max(16, height) } : null;
};

/**
 * Give a plain drawing pages. Its artboards become the pages, in place. With no artboards it gets
 * one page: of `size`, centred on the artwork, or fitted to the artwork when no size is given.
 * Artwork outside every page stays where it is, on the pasteboard. Returns false, changing
 * nothing, for a document that already has pages (or a game or animation). `docType` 'slides'
 * makes it a presentation instead of a design document.
 */
export const addPages = (size?: PageSize, docType: 'design' | 'slides' = 'design'): boolean => {
    if (store.docType !== 'infinite') return false;
    const colour = store.canvasBackgroundColor || '#ffffff';
    const nextId = idBatch();
    let pages: Slide[];
    let active = 0;
    if (store.artboards.length) {
        pages = store.artboards.map(a => newPage(a.name, a.x, a.y, { width: a.width, height: a.height },
            !a.background || a.background === 'none' || a.background === 'transparent' ? colour : a.background, nextId));
        active = Math.max(0, store.artboards.findIndex(a => a.id === store.activeArtboardId));
    } else if (store.slides.length > 1) {
        // A deck switched to Infinite Canvas still holds its frames (drawn dashed): use those.
        pages = store.slides.map(s => ({ ...s }));
        active = Math.max(0, Math.min(store.activeSlideIndex, pages.length - 1));
    } else {
        const art = artworkFrame();
        const valid = size && Number.isFinite(size.width) && Number.isFinite(size.height);
        const dims = valid ? { width: Math.max(16, Math.round(size.width)), height: Math.max(16, Math.round(size.height)) }
            : art ? { width: art.width, height: art.height } : { ...DEFAULT_DESIGN_PAGE_SIZE };
        const x = art ? Math.round(art.x + (art.width - dims.width) / 2) : 0;
        const y = art ? Math.round(art.y + (art.height - dims.height) / 2) : 0;
        pages = [newPage(docType === 'slides' ? 'Slide 1' : 'Page 1', x, y, dims, colour, nextId)];
    }
    pages.forEach((p, i) => { p.order = i; });

    pushToHistory();
    batch(() => {
        setStore('selection', []);
        setStore('artboards', []);
        setStore('activeArtboardId', null);
        setStore('artboardToolActive', false);
        setStore('slides', pages);
        setStore('docType', docType);
        setStore('showSlideNavigator', true);
        enterSlide(active);
    });
    zoomToFitSlide();
    bumpDirtyRevision();
    showToast(t('pages.added', { n: pages.length }), 'success');
    return true;
};

/** A page background an artboard can't hold (gradient, pattern, picture) as an object. */
const backgroundObject = (p: Slide, layerId: string, nextId: NextId): DrawingElement | null => {
    const fill = p.fillStyle || 'solid';
    const picture = fill === 'image' && !!p.backgroundImage;
    const gradient = ['linear', 'radial', 'conic'].includes(fill) && !!p.gradientStops?.length;
    const pattern = ['hachure', 'cross-hatch', 'zigzag', 'dots', 'dashed', 'zigzag-line'].includes(fill);
    if (!picture && !gradient && !pattern) return null;
    return {
        id: nextId(picture ? 'image' : 'rectangle'), type: picture ? 'image' : 'rectangle',
        ...p.spatialPosition, ...p.dimensions,
        ...(picture ? { dataURL: p.backgroundImage, status: 'loaded' } : {}),
        ...(gradient ? { gradientStops: p.gradientStops!.map(s => ({ ...s })), gradientDirection: p.gradientDirection } : {}),
        // A page's pattern is drawn in black over the page colour, which the artboard keeps.
        backgroundColor: pattern ? '#000000' : 'transparent', fillStyle: picture ? 'solid' : fill,
        strokeColor: 'transparent', strokeWidth: 0, strokeStyle: 'solid',
        opacity: picture ? Math.round((p.backgroundOpacity ?? 1) * 100) : 100,
        angle: 0, roughness: 0, renderStyle: 'architectural', locked: false, link: null, layerId,
        seed: Math.floor(Math.random() * 2 ** 31), roundness: null,
    } as unknown as DrawingElement;
};

/**
 * Turn a design document back into a plain drawing: an artboard where each page was. What only a
 * page can do becomes ordinary artwork, so every artboard looks as its page did: master artwork
 * is copied to each one, text fields keep the page number they showed, and a gradient, pattern or
 * picture background becomes an object at the back. Returns false for anything but a design
 * document (a slide deck would lose its notes, transitions and sections).
 */
export const removePages = (): boolean => {
    if (store.docType !== 'design') return false;
    const pages = store.slides.map(s => ({ ...s }));
    const masters = new Set(store.layers.filter(l => l.isMaster).map(l => l.id));
    const withFields = (el: DrawingElement, page: number): DrawingElement =>
        page >= 0 && hasFields(el.text) ? { ...el, text: resolveFieldText(el.text, { slideNumber: page + 1, totalSlides: pages.length }) } : el;

    const nextId = idBatch();
    const artwork: DrawingElement[] = [];
    const masterArt = store.elements.filter(el => masters.has(el.layerId));
    for (const el of store.elements) artwork.push(hasFields(el.text) ? withFields(el, ownerSlideIndex(el, pages)) : el);
    pages.forEach((p, i) => {
        // Grouped by offset, so a group or connector on the master is copied whole.
        const byOffset = new Map<string, { dx: number; dy: number; els: DrawingElement[] }>();
        for (const el of masterArt) {
            if (ownerSlideIndex(el, pages) === i) continue;
            const to = projectMasterPosition(el, p, pages);
            const dx = to.x - el.x, dy = to.y - el.y;
            const key = `${dx},${dy}`;
            if (!byOffset.has(key)) byOffset.set(key, { dx, dy, els: [] });
            byOffset.get(key)!.els.push(el);
        }
        for (const { dx, dy, els } of byOffset.values()) {
            artwork.push(...cloneElementsAt(els, dx, dy, nextId).map(c => withFields(c, i)));
        }
    });
    const lowest = [...store.layers].sort((a, b) => a.order - b.order)[0]?.id ?? 'default-layer';
    const backgrounds = pages.map(p => backgroundObject(p, lowest, nextId)).filter((e): e is DrawingElement => !!e);
    const artboards: Artboard[] = pages.map(p => ({
        id: nextId('ab'), name: p.name, x: p.spatialPosition.x, y: p.spatialPosition.y,
        width: p.dimensions.width, height: p.dimensions.height,
        background: !p.backgroundColor || p.backgroundColor === 'transparent' ? '#ffffff' : p.backgroundColor,
    }));
    const active = Math.max(0, Math.min(store.activeSlideIndex, pages.length - 1));
    // Artboards have no scale of their own: one that every page shares becomes the drawing's.
    const scales = scalesInUse();

    pushToHistory();
    batch(() => {
        setStore('selection', []);
        setStore('elements', [...backgrounds, ...artwork]);
        if (masters.size) setStore('layers', l => masters.has(l.id), 'isMaster' as any, false as any);
        setStore('artboards', artboards);
        setStore('activeArtboardId', artboards[active]?.id ?? null);
        setStore('slides', [createDefaultSlide()]);
        setStore('docType', 'infinite');
        setStore('showSlideNavigator', false);
        enterSlide(0);
        setStore('canvasBackgroundColor', '#ffffff');
    });
    // The view stays put: the artboard is exactly where the page was.
    bumpDirtyRevision();
    if (scales.length === 1 && scales[0] !== documentScale()) setDrawingScale(scales[0]);
    showToast(t('pages.removed', { n: artboards.length }), 'success');
    if (scales.length > 1) showToast(t('pages.oneScale', { scale: formatScale(documentScale()) }), 'info', 6000);
    return true;
};

/**
 * Document Type in the canvas properties: change the type and carry the frames along. A drawing's
 * artboards become pages or slides, and a design document's pages become artboards. A deck
 * switched to a drawing keeps its slide frames, with their notes, so it can be switched back.
 */
export const changeDocType = (type: DocType) => {
    if (type === store.docType) return;
    if (store.docType === 'infinite' && type === 'slides') addPages({ width: 1920, height: 1080 }, 'slides');
    else if (store.docType === 'infinite' && type === 'design') addPages();
    else if (store.docType === 'design' && type === 'infinite') removePages();
    else setDocType(type);
};
