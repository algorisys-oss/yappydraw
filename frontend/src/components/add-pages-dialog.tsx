/**
 * Add Pages: gives a plain drawing pages (store/pages.ts). With artboards there is nothing to
 * ask, since they become the pages; otherwise this asks for the page size.
 */
import { createSignal, type Component } from 'solid-js';
import { store, addSlide } from '../store/app-store';
import { addPages } from '../store/pages';
import { t } from '../i18n';
import DesignSizeDialog from './design-size-dialog';

const [isOpen, setIsOpen] = createSignal(false);

/** Menu → Add Pages…, Ctrl+M on a plain drawing, and the command palette. In a document that
 *  already has pages, this is the plain "add a page". */
export const openAddPages = () => {
    if (store.docType === 'slides' || store.docType === 'design') { addSlide(); return; }
    if (store.docType !== 'infinite') return;
    if (store.artboards.length || store.slides.length > 1) { addPages(); return; }
    setIsOpen(true);
};

export const AddPagesDialog: Component = () => (
    <DesignSizeDialog
        title={t('pages.dialogTitle')}
        isOpen={isOpen()}
        onClose={() => setIsOpen(false)}
        onPick={(size) => addPages(size)}
        fit={store.elements.length ? { label: t('pages.fit'), onPick: () => addPages() } : undefined}
    />
);
