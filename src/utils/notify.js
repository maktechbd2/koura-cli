import toast from 'react-hot-toast';
import WarningToast from '../components/toast/WarningToast';
import { TOAST_CONFIG } from '../config';

const showToast = (message, variant) => {
  if (!message) {
    return undefined;
  }

  return toast.custom(
    (t) => (
      <WarningToast
        t={t}
        message={message}
        variant={variant}
        duration={TOAST_CONFIG.DURATION}
      />
    ),
    {
      toasterId: TOAST_CONFIG.TOASTER_ID,
      duration: TOAST_CONFIG.DURATION,
    },
  );
};

export const showWarningToast = (message) => showToast(message, 'warning');

export const showSuccessToast = (message) => showToast(message, 'success');

export default showWarningToast;
