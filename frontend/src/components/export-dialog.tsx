import { type Component, createSignal, Show, For, createEffect, onCleanup, untrack } from "solid-js";
import { X } from "lucide-solid";
import { store, pageNoun } from "../store/app-store";
import { isPagedDocType } from "../types/slide-types";
import { exportToPng, exportToSvg, exportToPdf, exportToPptx, exportPageToPng, exportToJpg, ensureExportImages, exportPageForPlatform, type PptxMode } from "../utils/export";
import { socialTargetsForPage, type SocialTarget } from "../utils/social-export";
import { t, currentLocale } from "../i18n";
import { parsePageRange, resolvePages, type PageSelection } from "../utils/page-range";
import type { PrintProfileId } from "../utils/color-management";
import { formatFileSize } from "../i18n/format";
import { measureUnit, scalesInUse } from "../utils/measure-settings";
import { formatScale } from "../utils/units";
import type { DxfUnit } from "../utils/dxf";
import { showToast } from "./toast";
import { drawingId } from "./menu";
import { setRequestRecording } from "./canvas";
import "./export-dialog.css";

interface ExportDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

const ExportDialog: Component<ExportDialogProps> = (props) => {
    const [format, setFormat] = createSignal<'png' | 'jpg' | 'svg' | 'dxf' | 'pdf' | 'pptx' | 'webm' | 'mp4' | 'gif'>('png');
    // Vector by default: sharp, with selectable text. "Image" makes one picture per page.
    const [pdfVector, setPdfVector] = createSignal(true);
    // Print colour (vector PDF only): RGB for screens, CMYK separated through a press profile.
    const [pdfCmyk, setPdfCmyk] = createSignal(false);
    const [pdfProfile, setPdfProfile] = createSignal('fogra39' as PrintProfileId);
    const [pdfX, setPdfX] = createSignal(false);
    const [pdfTitle, setPdfTitle] = createSignal('');
    // Editable by default: real PowerPoint shapes and text. "Pictures" makes one image per slide.
    const [pptxMode, setPptxMode] = createSignal('editable' as PptxMode);
    const [scale, setScale] = createSignal<number>(2);
    // The unit an SVG says its size in: the document's own where the file can carry it.
    const [svgUnit, setSvgUnit] = createSignal<'px' | 'mm' | 'cm' | 'in'>('px');
    // DXF: the unit its numbers are in, and whether the drawing scale is applied to them.
    const [dxfUnit, setDxfUnit] = createSignal('mm' as DxfUnit);
    const [dxfSize, setDxfSize] = createSignal<'real' | 'page'>('real');
    const [hasBackground, setHasBackground] = createSignal(true);
    const [onlySelected, setOnlySelected] = createSignal(store.selection.length > 0);
    const [pageScope, setPageScope] = createSignal<'all' | 'current' | 'range'>('all');
    const [rangeText, setRangeText] = createSignal('');
    const hasPageChoice = () => isPaged() && !onlySelected() && !isVideo();
    const rangeInvalid = () => hasPageChoice() && pageScope() === 'range' && !parsePageRange(rangeText(), store.slides.length);
    /** The pages to export; undefined means all of them. */
    const chosenPages = (): PageSelection | undefined =>
        !hasPageChoice() || pageScope() === 'all' ? undefined : pageScope() === 'current' ? [store.activeSlideIndex] : rangeText();
    const [videoSeconds, setVideoSeconds] = createSignal(5);
    // Matches exportPageGif's own default and its 5–30 clamp.
    const [gifFps, setGifFps] = createSignal(12);
    const isPaged = () => isPagedDocType(store.docType) && store.slides.length > 0;
    const isVideo = () => format() === 'webm' || format() === 'mp4' || format() === 'gif';

    // Social-ready export: platforms the current page can go to as-is (same shape).
    const activePage = () => (isPaged() ? store.slides[store.activeSlideIndex] : undefined);
    const socialTargets = () => {
        const page = activePage();
        return page ? socialTargetsForPage(page.dimensions.width, page.dimensions.height) : [];
    };
    const [socialBusy, setSocialBusy] = createSignal<string | null>(null);
    const exportForSocial = async (target: SocialTarget) => {
        if (socialBusy()) return;
        setSocialBusy(target.presetId);
        try {
            const r = await exportPageForPlatform(target.presetId, { docName: drawingId() });
            if (!r.ok) {
                showToast(t('socialExport.failed', { name: target.name }), 'error');
                return;
            }
            if (!r.saved) return; // the user cancelled the save dialog
            const size = formatFileSize(currentLocale(), r.bytes);
            if (r.overBudget && target.maxBytes) {
                showToast(t('socialExport.overBudget', { name: target.name, limit: formatFileSize(currentLocale(), target.maxBytes), size }), 'error', 6000);
            } else {
                showToast(t('socialExport.saved', { name: target.name, width: r.width, height: r.height, size }), 'success');
            }
            props.onClose();
        } finally {
            setSocialBusy(null);
        }
    };

    // Reset "only selected" to match the CURRENT selection each time the dialog OPENS.
    // (untrack the selection read so this runs on the open-transition only, not on every
    // selection change while open.) Without the reset it stuck at `true` from a prior export,
    // so re-opening with nothing selected made the export a silent no-op — "works once".
    createEffect(() => {
        if (props.isOpen) {
            setOnlySelected(untrack(() => store.selection.length) > 0);
            setPageScope('all');
            setRangeText('');
            setSvgUnit(untrack(() => ({ px: 'px', mm: 'mm', cm: 'cm', m: 'cm', in: 'in', ft: 'in' } as const)[measureUnit()]));
            setDxfUnit(untrack(() => { const u = measureUnit(); return u === 'px' ? 'mm' : u; }));
            setDxfSize('real');
            // Animation docs: default to GIF at the timeline's own length and rate
            // (frameCount/fps), so "Export" means "export my animation" verbatim.
            untrack(() => {
                const tl = store.animTimeline;
                if (store.docType === 'animation' && tl) {
                    setFormat(f => (f === 'png' ? 'gif' : f));
                    setVideoSeconds(Math.max(1, Math.round((tl.frameCount / tl.fps) * 10) / 10));
                    setGifFps(Math.min(30, tl.fps));
                }
            });
        }
    });

    // Handle Escape key to close dialog
    createEffect(() => {
        if (props.isOpen) {
            const handleKeyDown = (e: KeyboardEvent) => {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    props.onClose();
                }
            };
            window.addEventListener('keydown', handleKeyDown);
            onCleanup(() => window.removeEventListener('keydown', handleKeyDown));
        }
    });

    const handleExport = async () => {
        if (rangeInvalid()) return;
        const pages = chosenPages();
        // One page on its own is drawn at its exact size and saved under its own name.
        const list = resolvePages(pages, store.slides.length);
        const singlePage = list?.length === 1 ? list[0] : undefined;
        // Decode all images first so nothing exports blank (esp. exportPageToPng, which is sync).
        await ensureExportImages();
        if (format() === 'png') {
            if (singlePage !== undefined) {
                exportPageToPng(singlePage, scale());
            } else {
                exportToPng(scale(), hasBackground(), onlySelected(), pages);
            }
        } else if (format() === 'jpg') {
            if (singlePage !== undefined) {
                exportPageToPng(singlePage, scale(), true, 'jpeg');
            } else {
                exportToJpg(scale(), onlySelected(), pages);
            }
        } else if (format() === 'svg') {
            exportToSvg(onlySelected(), { pages, unit: svgUnit() });
        } else if (format() === 'dxf') {
            try {
                const { exportToDxf } = await import('../utils/dxf-export');
                const r = await exportToDxf(onlySelected(), { pages, unit: dxfUnit(), size: dxfSize() });
                const left = [
                    r?.pictures ? t('dxfExport.pictures', { n: r.pictures }) : '',
                    r?.clipped ? t('dxfExport.clipped', { n: r.clipped }) : '',
                ].filter(Boolean).join(' ');
                if (left) showToast(left, 'info', 8000);
            } catch (err) {
                showToast(t('dxfExport.failed', { message: err instanceof Error ? err.message : String(err) }), 'error', 10000);
            }
        } else if (format() === 'pdf') {
            try {
                await exportToPdf(scale(), hasBackground(), onlySelected(), {
                    pages,
                    vector: pdfVector(),
                    colorMode: pdfVector() && pdfCmyk() ? 'cmyk' : 'rgb',
                    profile: pdfProfile(),
                    pdfx: pdfVector() && pdfCmyk() && pdfX(),
                    title: pdfTitle(),
                });
            } catch (err) {
                // A PDF/X file that fails its own check is refused, not saved — say what failed.
                showToast(t('pdfExport.failed', { message: err instanceof Error ? err.message : String(err) }), 'error', 10000);
            }
        } else if (format() === 'pptx') {
            try {
                await exportToPptx(scale(), hasBackground(), onlySelected(), pptxMode(), true, pages);
            } catch (err) {
                showToast(t('pptxExport.failed', { message: err instanceof Error ? err.message : String(err) }), 'error', 10000);
            }
        } else if (format() === 'gif') {
            const m = await import('../utils/recording-manager');
            if (isPaged()) {
                m.exportPageGif({ seconds: videoSeconds(), fps: gifFps() });
            } else {
                // Infinite canvas has no page bounds to frame an offline render
                // to, so capture the live canvas instead — the same fallback the
                // video formats below take. Open-ended rather than timed: the
                // Stop is on the capture overlay, and stopping by hand is what
                // lands a clean loop seam.
                void m.startCanvasGif({ fps: gifFps() });
            }
        } else if (format() === 'webm' || format() === 'mp4') {
            const videoFormat = format() as 'webm' | 'mp4';
            if (isPaged()) {
                // Offline page-scoped export: renders JUST the page for N seconds
                // (animations included) — not a live capture of the screen.
                const { exportPageVideo } = await import('../utils/recording-manager');
                exportPageVideo({ seconds: videoSeconds(), format: videoFormat });
            } else {
                // Infinite canvas has no page bounds — record the live canvas.
                setRequestRecording({ start: true, format: videoFormat });
            }
        }
        props.onClose();
    };

    return (
        <Show when={props.isOpen}>
            <div class="export-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget && !window.getSelection()?.toString()) props.onClose(); }}>
                <div class="export-modal" role="dialog" aria-modal="true" aria-labelledby="export-dialog-title" onClick={(e) => e.stopPropagation()}>
                    <div class="export-header">
                        <h3 id="export-dialog-title">{t('exportDialog.title')}</h3>
                        <button class="close-btn" aria-label={t('exportDialog.close')} title={t('exportDialog.close')} onClick={props.onClose}>
                            <X size={20} />
                        </button>
                    </div>

                    <div class="export-options">
                        <Show when={activePage()}>
                            {(page) => (
                                <div class="option-group social-export">
                                    <label>{t('socialExport.heading')}</label>
                                    <Show when={socialTargets().length > 0} fallback={
                                        <span class="hint">{t('socialExport.noMatch', { width: page().dimensions.width, height: page().dimensions.height })}</span>
                                    }>
                                        <span class="hint">{t('socialExport.hint')}</span>
                                        <div class="social-targets">
                                            <For each={socialTargets()}>
                                                {(target) => (
                                                    <button class="social-target-btn" type="button"
                                                        data-preset={target.presetId}
                                                        disabled={socialBusy() !== null}
                                                        onClick={() => void exportForSocial(target)}>
                                                        <span class="social-target-name">{target.name}</span>
                                                        <span class="social-target-size">
                                                            {socialBusy() === target.presetId
                                                                ? t('socialExport.exporting')
                                                                : t('socialExport.size', { width: target.width, height: target.height })}
                                                            <Show when={target.maxBytes && socialBusy() !== target.presetId}>
                                                                {' · '}{t('socialExport.limit', { limit: formatFileSize(currentLocale(), target.maxBytes!) })}
                                                            </Show>
                                                        </span>
                                                    </button>
                                                )}
                                            </For>
                                        </div>
                                    </Show>
                                </div>
                            )}
                        </Show>

                        <div class="option-group">
                            <label>Format</label>
                            <div class="radio-group" style={{ "flex-wrap": "wrap", "gap": "12px" }}>
                                <label class="radio-label">
                                    <input type="radio" name="format" checked={format() === 'png'} onChange={() => setFormat('png')} />
                                    PNG
                                </label>
                                <label class="radio-label">
                                    <input type="radio" name="format" checked={format() === 'jpg'} onChange={() => setFormat('jpg')} />
                                    JPG
                                </label>
                                <label class="radio-label">
                                    <input type="radio" name="format" checked={format() === 'svg'} onChange={() => setFormat('svg')} />
                                    SVG
                                </label>
                                <label class="radio-label">
                                    <input type="radio" name="format" checked={format() === 'dxf'} onChange={() => setFormat('dxf')} />
                                    DXF
                                </label>
                                <label class="radio-label">
                                    <input type="radio" name="format" checked={format() === 'pdf'} onChange={() => setFormat('pdf')} />
                                    PDF
                                </label>
                                <label class="radio-label">
                                    <input type="radio" name="format" checked={format() === 'pptx'} onChange={() => setFormat('pptx')} />
                                    PPTX
                                </label>
                                <label class="radio-label">
                                    <input type="radio" name="format" checked={format() === 'webm'} onChange={() => setFormat('webm')} />
                                    WebM Video
                                </label>
                                <label class="radio-label">
                                    <input type="radio" name="format" checked={format() === 'mp4'} onChange={() => setFormat('mp4')} />
                                    MP4 Video
                                </label>
                                <label class="radio-label">
                                    <input type="radio" name="format" checked={format() === 'gif'} onChange={() => setFormat('gif')} />
                                    Animated GIF
                                </label>
                            </div>
                        </div>

                        <div class="option-group">
                            <label class="checkbox-label" classList={{ disabled: store.selection.length === 0 }}>
                                <input
                                    type="checkbox"
                                    checked={onlySelected()}
                                    onChange={(e) => setOnlySelected(e.currentTarget.checked)}
                                    disabled={store.selection.length === 0}
                                />
                                Export Selection Only
                                {store.selection.length === 0 && <span class="hint">(No items selected)</span>}
                            </label>
                        </div>

                        <Show when={hasPageChoice()}>
                            <div class="option-group">
                                <label>{t(store.docType === 'slides' ? 'pageExport.slides' : 'pageExport.pages')}</label>
                                <div class="scale-group">
                                    <For each={store.slides.length > 1 ? ['all', 'current', 'range'] as const : ['all', 'current'] as const}>
                                        {(scope) => (
                                            <button class={`scale-btn ${pageScope() === scope ? 'active' : ''}`} aria-pressed={pageScope() === scope}
                                                onClick={() => setPageScope(scope)}>{t(`pageExport.${scope}`)}</button>
                                        )}
                                    </For>
                                </div>
                                <Show when={pageScope() === 'range'}>
                                    <input type="text" class="pdf-title-input" aria-label={t('pageExport.range')} aria-invalid={rangeInvalid()}
                                        placeholder={t('pageExport.placeholder')} value={rangeText()}
                                        ref={(el) => queueMicrotask(() => el.focus())}
                                        onInput={(e) => setRangeText(e.currentTarget.value)} />
                                    <span class="hint">{rangeText().trim() && rangeInvalid()
                                        ? t('pageExport.invalid', { n: store.slides.length }) : t('pageExport.hint')}</span>
                                </Show>
                            </div>
                        </Show>

                        <Show when={format() === 'svg'}>
                            <div class="option-group">
                                <label>{t('svgExport.size')}</label>
                                <div class="scale-group">
                                    <For each={['px', 'mm', 'cm', 'in'] as const}>
                                        {(u) => (
                                            <button class={`scale-btn ${svgUnit() === u ? 'active' : ''}`} aria-pressed={svgUnit() === u}
                                                data-testid={`svg-unit-${u}`} onClick={() => setSvgUnit(u)}>{u}</button>
                                        )}
                                    </For>
                                </div>
                                <span class="hint">{t(svgUnit() === 'px' ? 'svgExport.hintPx' : 'svgExport.hintReal')}</span>
                            </div>
                        </Show>

                        <Show when={format() === 'dxf'}>
                            <div class="option-group">
                                <label>{t('dxfExport.unit')}</label>
                                <div class="scale-group">
                                    <For each={['mm', 'cm', 'm', 'in', 'ft'] as const}>
                                        {(u) => (
                                            <button class={`scale-btn ${dxfUnit() === u ? 'active' : ''}`} aria-pressed={dxfUnit() === u}
                                                data-testid={`dxf-unit-${u}`} onClick={() => setDxfUnit(u)}>{u}</button>
                                        )}
                                    </For>
                                </div>
                                <span class="hint">{t('dxfExport.hint')}</span>
                            </div>
                            <Show when={scalesInUse().some(s => s !== 1)}>
                                <div class="option-group">
                                    <label>{t('dxfExport.size')}</label>
                                    <div class="scale-group">
                                        <button class={`scale-btn ${dxfSize() === 'real' ? 'active' : ''}`} aria-pressed={dxfSize() === 'real'}
                                            data-testid="dxf-size-real" onClick={() => setDxfSize('real')}>{t('dxfExport.real')}</button>
                                        <button class={`scale-btn ${dxfSize() === 'page' ? 'active' : ''}`} aria-pressed={dxfSize() === 'page'}
                                            data-testid="dxf-size-page" onClick={() => setDxfSize('page')}>{t('dxfExport.page')}</button>
                                    </div>
                                    <span class="hint">{t(dxfSize() === 'page' ? 'dxfExport.pageHint' : scalesInUse().length > 1 ? 'dxfExport.realHintPages' : 'dxfExport.realHint', { scale: scalesInUse().map(formatScale).join(', ') })}</span>
                                </div>
                            </Show>
                        </Show>

                        <Show when={isVideo()}>
                            <div class="option-group">
                                <Show when={isPaged()} fallback={
                                    <span class="hint">
                                        Records the live canvas — use the capture indicator's Stop, or it keeps
                                        going until stopped.
                                        <Show when={format() === 'gif'}> A GIF capture also stops itself at 60s.</Show>
                                    </span>
                                }>
                                    <label>Duration (seconds)</label>
                                    <input type="number" min="1" max="120" step="1" value={videoSeconds()}
                                        style={{ width: '80px' }}
                                        onChange={(e) => setVideoSeconds(Math.max(1, Math.min(120, parseInt(e.currentTarget.value) || 5)))} />
                                    <span class="hint">Exports the current {pageNoun().toLowerCase()} exactly — animations play, no workspace around it.</span>
                                </Show>
                            </div>
                        </Show>

                        {/* GIF frame rate. Its own control because the trade-off is
                            GIF-specific: every frame is a full 256-colour image in
                            the file, so fps multiplies size directly — unlike the
                            video encoders, which are fixed at 60fps capture and
                            compress between frames. */}
                        <Show when={format() === 'gif'}>
                            <div class="option-group">
                                <label>Frame rate (fps)</label>
                                <input type="number" min="5" max="30" step="1" value={gifFps()}
                                    style={{ width: '80px' }}
                                    onChange={(e) => setGifFps(Math.max(5, Math.min(30, parseInt(e.currentTarget.value) || 12)))} />
                                <span class="hint">
                                    Higher is smoother but bigger — every frame is stored whole. 12 suits most
                                    animations; 20–24 is worth it for fast motion.
                                    <Show when={isPaged()}> Roughly {Math.round(videoSeconds() * gifFps())} frames.</Show>
                                </span>
                            </div>
                        </Show>

                        <Show when={format() === 'pptx'}>
                            <div class="option-group">
                                <label>{t('pptxExport.mode')}</label>
                                <div class="scale-group">
                                    <button class={`scale-btn ${pptxMode() === 'editable' ? 'active' : ''}`} aria-pressed={pptxMode() === 'editable'} onClick={() => setPptxMode('editable')}>{t('pptxExport.editable')}</button>
                                    <button class={`scale-btn ${pptxMode() === 'pictures' ? 'active' : ''}`} aria-pressed={pptxMode() === 'pictures'} onClick={() => setPptxMode('pictures')}>{t('pptxExport.pictures')}</button>
                                </div>
                                <span class="hint">{pptxMode() === 'editable' ? t('pptxExport.editableHint') : t('pptxExport.picturesHint')}</span>
                            </div>
                        </Show>

                        <Show when={format() === 'pdf'}>
                            <div class="option-group">
                                <label>{t('pdfExport.mode')}</label>
                                <div class="scale-group">
                                    <button class={`scale-btn ${pdfVector() ? 'active' : ''}`} aria-pressed={pdfVector()} onClick={() => setPdfVector(true)}>{t('pdfExport.vector')}</button>
                                    <button class={`scale-btn ${!pdfVector() ? 'active' : ''}`} aria-pressed={!pdfVector()} onClick={() => setPdfVector(false)}>{t('pdfExport.raster')}</button>
                                </div>
                                <span class="hint">{pdfVector() ? t('pdfExport.vectorHint') : t('pdfExport.rasterHint')}</span>
                            </div>
                            <Show when={pdfVector()}>
                                <div class="option-group">
                                    <label>{t('pdfExport.colorMode')}</label>
                                    <div class="scale-group">
                                        <button class={`scale-btn ${!pdfCmyk() ? 'active' : ''}`} aria-pressed={!pdfCmyk()} onClick={() => setPdfCmyk(false)}>{t('pdfExport.rgb')}</button>
                                        <button class={`scale-btn ${pdfCmyk() ? 'active' : ''}`} aria-pressed={pdfCmyk()} onClick={() => setPdfCmyk(true)}>{t('pdfExport.cmyk')}</button>
                                    </div>
                                    <Show when={pdfCmyk()}>
                                        <select aria-label={t('pdfExport.profile')} value={pdfProfile()} onChange={(e) => setPdfProfile(e.currentTarget.value as PrintProfileId)}>
                                            <option value="fogra39">{t('pdfExport.profileFogra39')}</option>
                                            <option value="gracol">{t('pdfExport.profileGracol')}</option>
                                        </select>
                                    </Show>
                                    <span class="hint">{pdfCmyk() ? t('pdfExport.cmykHint') : t('pdfExport.rgbHint')}</span>
                                    <Show when={pdfCmyk()}>
                                        <label class="checkbox-label">
                                            <input type="checkbox" checked={pdfX()} onChange={(e) => setPdfX(e.currentTarget.checked)} />
                                            {t('pdfExport.pdfx')}
                                        </label>
                                        <Show when={pdfX()}>
                                            <input type="text" class="pdf-title-input" aria-label={t('pdfExport.title')} placeholder={t('pdfExport.titlePlaceholder')}
                                                value={pdfTitle()} onInput={(e) => setPdfTitle(e.currentTarget.value)} />
                                            <span class="hint">{t('pdfExport.pdfxHint')}</span>
                                        </Show>
                                    </Show>
                                </div>
                            </Show>
                        </Show>

                        <Show when={format() === 'png' || format() === 'jpg' || format() === 'pdf' || format() === 'pptx'}>
                            <Show when={!(format() === 'pdf' && pdfVector())}>
                            <div class="option-group">
                                <label>Scale</label>
                                <div class="scale-group">
                                    <button class={`scale-btn ${scale() === 1 ? 'active' : ''}`} onClick={() => setScale(1)}>1x</button>
                                    <button class={`scale-btn ${scale() === 2 ? 'active' : ''}`} onClick={() => setScale(2)}>2x</button>
                                    <button class={`scale-btn ${scale() === 3 ? 'active' : ''}`} onClick={() => setScale(3)}>3x</button>
                                </div>
                            </div>
                            </Show>

                            <Show when={format() !== 'jpg'}>
                                <div class="option-group">
                                    <label class="checkbox-label">
                                        <input type="checkbox" checked={hasBackground()} onChange={(e) => setHasBackground(e.currentTarget.checked)} />
                                        White Background
                                    </label>
                                </div>
                            </Show>
                        </Show>
                    </div>

                    <div class="export-actions">
                        <button class="cancel-btn" onClick={props.onClose}>Cancel</button>
                        <button class="export-confirm-btn" onClick={handleExport} disabled={rangeInvalid()}>
                            Export
                        </button>
                    </div>
                </div>
            </div>
        </Show>
    );
};

export default ExportDialog;
