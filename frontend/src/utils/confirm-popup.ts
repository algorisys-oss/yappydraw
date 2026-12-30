import type { SweetAlertOptions } from 'sweetalert2';
import { showToast } from '../components/toast';
import { t } from '../i18n';

/** Ask a yes/no question in a SweetAlert pop-up. The library is loaded when first asked, so it
 *  stays out of start-up; if it can't be loaded the answer is no, with a message. */
export async function confirmPopup(options: SweetAlertOptions): Promise<boolean> {
    let Swal;
    try {
        Swal = (await import('sweetalert2')).default;
    } catch (err) {
        console.error('[yappy] The confirmation could not be loaded:', err);
        showToast(t('common.loadFailed'), 'error');
        return false;
    }
    return (await Swal.fire(options)).isConfirmed;
}
