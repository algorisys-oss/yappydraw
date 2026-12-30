/**
 * Openers for dialogs whose code is loaded the first time one is opened (see load-on-open.tsx).
 * Import these, not the dialog modules: one static import of a dialog puts it back into start-up.
 */
import { loadOnCall } from './load-on-open';

const chart = loadOnCall(() => import('./chart-data-dialog'), m => m.ChartDataDialog);
export const ChartDataDialog = chart.Host;
export const openChartData = (id: string) => chart.run(m => m.openChartData(id));

const doodle = loadOnCall(() => import('./doodle-dialog'), m => m.DoodleDialog);
export const DoodleDialog = doodle.Host;
export const openDoodleDialog = (editId?: string) => doodle.run(m => m.openDoodleDialog(editId));

const mandala = loadOnCall(() => import('./mandala-dialog'), m => m.MandalaDialog);
export const MandalaDialog = mandala.Host;
export const openMandalaDialog = () => mandala.run(m => m.openMandalaDialog());

const layoutGuides = loadOnCall(() => import('./layout-guides-dialog'), m => m.LayoutGuidesDialog);
export const LayoutGuidesDialog = layoutGuides.Host;
export const openLayoutGuidesDialog = () => layoutGuides.run(m => m.openLayoutGuidesDialog());

const repeat = loadOnCall(() => import('./repeat-dialog'), m => m.RepeatDialog);
export const RepeatDialog = repeat.Host;
export const openRepeatDialog = () => repeat.run(m => m.openRepeatDialog());
