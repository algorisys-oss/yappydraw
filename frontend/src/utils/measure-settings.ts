/**
 * The document's measurement unit and drawing scales, read from the store in one place, so
 * every field and readout that shows a real length agrees.
 *
 * Use `lengthPerPx()` for the size and position of things. Stroke widths, corner sizes and the
 * grid belong to the page, not to what is drawn on it: those use `pagePerPx()`.
 *
 * A page can have a scale of its own (`Slide.drawingScale`); one without follows the drawing's.
 * What belongs to a place on the canvas, such as a dimension, asks `scaleAt()`. The fields,
 * rulers and readouts follow the page being worked on: `measureScale()`.
 *
 * Positions are stored from the canvas's origin and shown from the page's corner. Take
 * `measureOrigin()` off before showing one, and add it to one that was typed.
 */
import { store } from '../store/app-store';
import { isMultiPageDocType, type Slide } from '../types/slide-types';
import { nearestSlideIndex, ownerSlideIndex } from './slide-utils';
import { isMeasurementUnit, normalizeDrawingScale, pxToUnit, type MeasurementUnit } from './units';

export const measureUnit = (): MeasurementUnit => {
    const u = store.globalSettings.measurementUnit;
    return isMeasurementUnit(u) ? u : 'px';
};

interface Box { x: number; y: number; width?: number; height?: number }

/** The whole drawing's scale (50 for 1:50). 1 in pixels, which have no real-world size. */
export const documentScale = (): number =>
    measureUnit() === 'px' ? 1 : normalizeDrawingScale(store.globalSettings.drawingScale);

const hasOwnScale = (page: Slide | undefined): boolean => typeof page?.drawingScale === 'number';

/** A page's scale: its own, or else the drawing's. */
export const pageScale = (index: number): number =>
    measureUnit() !== 'px' && hasOwnScale(store.slides[index]) ? normalizeDrawingScale(store.slides[index].drawingScale) : documentScale();

/** True when some page has its own scale. Everything below is the drawing's scale otherwise. */
const pagesHaveScales = (): boolean =>
    isMultiPageDocType(store.docType) && measureUnit() !== 'px' && store.slides.some(hasOwnScale);

/** The page a thing is measured with: the one it is on, or for artwork beside the pages the nearest. */
export const pageAt = (box: Box): number => {
    if (!isMultiPageDocType(store.docType)) return -1;
    const on = ownerSlideIndex(box, store.slides);
    return on >= 0 ? on : nearestSlideIndex(box, store.slides);
};

/** The scale at a place on the canvas. */
export const scaleAt = (box: Box): number => (pagesHaveScales() ? pageScale(pageAt(box)) : documentScale());

/** The scale being worked in: that of the selection's page, or with nothing selected the current page's. */
export const measureScale = (): number => {
    if (!pagesHaveScales()) return documentScale();
    const id = store.selection[0], el = id ? store.elements.find(e => e.id === id) : undefined;
    // Master artwork shows on every page, wherever it is kept.
    const onPage = el && !store.layers.find(l => l.id === el.layerId)?.isMaster;
    return onPage ? scaleAt(el) : pageScale(store.activeSlideIndex);
};

const CANVAS_ORIGIN = { x: 0, y: 0 };

/** The corner of a page, or the canvas's origin where there are no pages. */
const pageCorner = (index: number): { x: number; y: number } =>
    isMultiPageDocType(store.docType) ? store.slides[index]?.spatialPosition ?? CANVAS_ORIGIN : CANVAS_ORIGIN;

/** Where X and Y count from: the corner of the selection's page, or with nothing selected the current page's. */
export const measureOrigin = (): { x: number; y: number } => {
    if (!isMultiPageDocType(store.docType)) return CANVAS_ORIGIN;
    const id = store.selection[0], el = id ? store.elements.find(e => e.id === id) : undefined;
    // Master artwork is measured on the page it is kept on: its place is the same on every page.
    return pageCorner(el ? pageAt(el) : store.activeSlideIndex);
};

/** Where the rulers start: as `measureOrigin()`, but master artwork is seen on the current page. */
export const rulerOrigin = (): { x: number; y: number } => {
    if (!isMultiPageDocType(store.docType)) return CANVAS_ORIGIN;
    const id = store.selection[0], el = id ? store.elements.find(e => e.id === id) : undefined;
    return el && store.layers.find(l => l.id === el.layerId)?.isMaster ? pageCorner(store.activeSlideIndex) : measureOrigin();
};

/** Every scale the drawing uses, page by page. */
export const scalesInUse = (): number[] =>
    pagesHaveScales() ? [...new Set(store.slides.map((_, i) => pageScale(i)))] : [documentScale()];

/** One world px as a real length in the document's unit. */
export const lengthPerPx = (): number => pxToUnit(1, measureUnit(), measureScale());

/** One world px as a length on the page. */
export const pagePerPx = (): number => pxToUnit(1, measureUnit());
