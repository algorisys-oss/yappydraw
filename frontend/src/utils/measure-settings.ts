/**
 * The document's measurement unit and drawing scale, read from the store in one place, so
 * every field and readout that shows a real length agrees.
 *
 * Use `lengthPerPx()` for the size and position of things. Stroke widths, corner sizes and the
 * grid belong to the page, not to what is drawn on it: those use `pagePerPx()`.
 */
import { store } from '../store/app-store';
import { isMeasurementUnit, normalizeDrawingScale, pxToUnit, type MeasurementUnit } from './units';

export const measureUnit = (): MeasurementUnit => {
    const u = store.globalSettings.measurementUnit;
    return isMeasurementUnit(u) ? u : 'px';
};

/** The document's scale (50 for 1:50). 1 in pixels, which have no real-world size. */
export const measureScale = (): number =>
    measureUnit() === 'px' ? 1 : normalizeDrawingScale(store.globalSettings.drawingScale);

/** One world px as a real length in the document's unit. */
export const lengthPerPx = (): number => pxToUnit(1, measureUnit(), measureScale());

/** One world px as a length on the page. */
export const pagePerPx = (): number => pxToUnit(1, measureUnit());
