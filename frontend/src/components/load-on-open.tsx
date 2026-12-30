/**
 * Dialogs and panels whose code is downloaded the first time they open.
 *
 * Not `lazy()`: that starts downloading as soon as the component is rendered, open or not, and it
 * suspends. The editor sits in one <Suspense>, so a dialog suspending there takes the whole editor
 * off the screen, and a failed download replaces it with the error page. Here the dialog appears
 * when its code arrives, and a failure is a message. The message says to reload because Chrome
 * remembers a failed import until the page is reloaded; asking again would never work.
 *
 * Once loaded, a dialog stays rendered while closed, so what it remembers between openings is kept.
 *
 * Don't use this for a dialog people type into the moment it opens (Find, the command palette):
 * until the code arrives, those keys go to the canvas.
 */
import { createEffect, createSignal, Show, untrack, type Component } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { showToast } from './toast';
import { t } from '../i18n';

const reportFailure = (err: unknown) => {
    console.error('[yappy] A dialog could not be loaded:', err);
    showToast(t('common.loadFailed'), 'error');
};

/** Until a dialog's code arrives there is nothing of its own to hear Escape, so listen for it here. */
function onEscapeWhile(loading: Promise<unknown>, cancel: () => void) {
    const onKey = (e: KeyboardEvent) => {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        e.stopPropagation();
        cancel();
    };
    window.addEventListener('keydown', onKey, true);
    const stop = () => window.removeEventListener('keydown', onKey, true);
    loading.then(stop, stop);
}

/** For a dialog whose open state lives outside it (a prop or the store). `close` resets that state
 *  when loading fails, or on Escape before the code arrives. */
export function loadOnOpen<P extends object = {}>(
    load: () => Promise<{ default: Component<P> }>,
    isOpen: (props: P) => boolean,
    close: (props: P) => void,
): Component<P> {
    let loaded: Component<P> | undefined;   // kept, so a remount (leaving Zen mode) is immediate
    return (props) => {
        const [body, setBody] = createSignal<Component<P> | undefined>(loaded);
        createEffect(() => {
            if (!isOpen(props) || untrack(body)) return;
            const loading = load();
            onEscapeWhile(loading, () => close(props));
            loading.then(
                m => { loaded = m.default; setBody(() => loaded); },
                err => { reportFailure(err); close(props); },
            );
        });
        return <Show when={body()}>{C => <Dynamic component={C()} {...props} />}</Show>;
    };
}

/** For a dialog that keeps its own open state: `run` loads the module, renders the dialog closed,
 *  then calls into it, which is the order it always had. */
export function loadOnCall<M>(load: () => Promise<M>, component: (m: M) => Component) {
    const [mod, setMod] = createSignal<M | undefined>();
    return {
        Host: (() => <Show when={mod()}>{m => <Dynamic component={component(m())} />}</Show>) as Component,
        run: (call: (m: M) => void) => {
            const loading = load();
            let cancelled = false;
            // Already loaded: the dialog hears Escape itself.
            if (!untrack(mod)) onEscapeWhile(loading, () => { cancelled = true; });
            loading.then(m => { setMod(() => m); if (!cancelled) call(m); }, reportFailure);
        },
    };
}
