/**
 * Stock photos — search and insert openly-licensed images via the
 * Openverse API (https://api.openverse.org, WordPress/CC). No API key
 * needed; results are CC-licensed / public domain. Attribution metadata is
 * kept on the inserted element (`link` → source page, `tag` → attribution).
 */
import { store, setStore, pushToHistory, bumpDirtyRevision } from '../store/app-store';
import { showToast } from '../components/toast';
import type { DrawingElement } from '../types';

export interface StockPhoto {
    id: string;
    title: string;
    /** CORS-friendly preview served from Openverse's own domain */
    thumbnail: string;
    /** Full-size image on the origin host (CORS varies) */
    url: string;
    width: number;
    height: number;
    attribution: string;
    landingUrl: string;
    creator: string;
}

const API = 'https://api.openverse.org/v1/images/';

export async function searchStockPhotos(query: string, page = 1): Promise<StockPhoto[]> {
    const params = new URLSearchParams({
        q: query,
        page: String(page),
        page_size: '24',
        license_type: 'commercial',
        filter_dead: 'true',
    });
    const res = await fetch(`${API}?${params}`, { headers: { 'Accept': 'application/json' } });
    if (!res.ok) throw new Error(`Photo search failed (${res.status})`);
    const data = await res.json();
    return (data.results || []).map((r: any): StockPhoto => ({
        id: r.id,
        title: r.title || 'Untitled',
        thumbnail: r.thumbnail,
        url: r.url,
        width: r.width || 1024,
        height: r.height || 768,
        attribution: r.attribution || '',
        landingUrl: r.foreign_landing_url || r.url,
        creator: r.creator || '',
    }));
}

const blobToDataURL = (blob: Blob): Promise<string> => new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(blob);
});

/** Fetch the photo as a data URL: full-size first, thumbnail proxy as fallback. */
async function fetchPhotoData(photo: StockPhoto): Promise<string | null> {
    for (const src of [photo.url, photo.thumbnail]) {
        if (!src) continue;
        try {
            const res = await fetch(src, { mode: 'cors' });
            if (!res.ok) continue;
            const blob = await res.blob();
            if (!blob.type.startsWith('image/')) continue;
            return await blobToDataURL(blob);
        } catch { /* CORS or network — try the next source */ }
    }
    return null;
}

/**
 * Insert a stock photo centered on the active page. Returns the element id.
 * The element's `link` points to the source page (attribution).
 */
export async function insertStockPhoto(photo: StockPhoto): Promise<string | null> {
    showToast('Adding photo…', 'info');
    const dataURL = await fetchPhotoData(photo);
    if (!dataURL) {
        showToast('Could not load that photo — try another', 'error');
        return null;
    }

    const page = store.slides[store.activeSlideIndex];
    const maxW = page ? page.dimensions.width * 0.6 : 512;
    const scale = Math.min(1, maxW / photo.width);
    const w = Math.round(photo.width * scale), h = Math.round(photo.height * scale);
    const x = page ? page.spatialPosition.x + (page.dimensions.width - w) / 2 : 120;
    const y = page ? page.spatialPosition.y + (page.dimensions.height - h) / 2 : 120;

    const el: DrawingElement = {
        id: `image-${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
        type: 'image', x, y, width: w, height: h,
        dataURL, status: 'loaded',
        link: photo.landingUrl,
        tag: photo.attribution || undefined,
        backgroundColor: 'transparent', fillStyle: 'solid',
        strokeColor: 'transparent', strokeWidth: 0, strokeStyle: 'solid',
        opacity: 100, angle: 0, roughness: 0, renderStyle: 'architectural',
        locked: false, layerId: store.activeLayerId || 'default-layer',
        seed: Math.floor(Math.random() * 2 ** 31), roundness: null,
    } as DrawingElement;

    pushToHistory();
    setStore('elements', prev => [...prev, el]);
    setStore('selection', [el.id]);
    bumpDirtyRevision();
    showToast('Photo added', 'success');
    return el.id;
}
