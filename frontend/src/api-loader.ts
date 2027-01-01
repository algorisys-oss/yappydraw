/**
 * Start-up code reaches the script API through here, so that api.ts stays out of the entry chunk
 * (see api-boot.ts; `tests/bundle-lazy-load.spec.ts` checks the built result).
 */
import { showToast } from './components/toast';
import { t } from './i18n';
import { isVSCode } from './vscode/vscode-host';

type API = typeof import('./api-boot')['YappyAPI'];

let api: API | undefined;
let loading: Promise<API> | undefined;

export function loadAPI(): Promise<API> {
    return loading ??= import('./api-boot').then(m => (api = m.YappyAPI));
}

/** Run a menu action that needs the API: at once when it is there, else as soon as it arrives. */
export function withAPI(run: (api: API) => void): void {
    if (api) { run(api); return; }
    loadAPI().then(run, err => {
        console.error('[yappy] The script API could not be loaded:', err);
        showToast(t('common.loadFailed'), 'error');
    });
}

/**
 * Start the download once the editor is mounted.
 *
 * Pages that embed the editor, and automation, use `window.Yappy` as soon as the `load` event fires.
 * An `import()` does not hold that event back, but a module script in the document does. The script
 * and the import have the same URL, so the module runs once. vite.config.ts writes the URL into the
 * page. VS Code's content policy allows only its own scripts, and nothing waits for `load` there.
 */
export function startAPI(): void {
    const url = document.querySelector<HTMLMetaElement>('meta[name="yappy-api"]')?.content;
    if (url && document.readyState !== 'complete' && !isVSCode()) {
        const script = document.createElement('script');
        script.type = 'module';
        script.src = url;
        document.head.append(script);
    }
    // A missing chunk is left to the stale-build handler, which reloads into the current build.
    void loadAPI();
}
