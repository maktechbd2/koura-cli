import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import {
  CUSTOMERS_SUSPEND_ACTIONS_CLASS,
  CUSTOMERS_SUSPEND_BODY_CLASS,
  CUSTOMERS_SUSPEND_CANCEL_CLASS,
  CUSTOMERS_SUSPEND_CLOSE_CLASS,
  CUSTOMERS_SUSPEND_CLOSE_ICON_SIZE_PX,
  CUSTOMERS_SUSPEND_DIALOG_CLASS,
  CUSTOMERS_SUSPEND_HEADER_CLASS,
  CUSTOMERS_SUSPEND_OVERLAY_CLASS,
  CUSTOMERS_SUSPEND_TITLE_CLASS,
} from './customersSuspendData';

const CUSTOMERS_DELETE_SUBMIT_CLASS =
  'inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-md bg-[#f52e0b] px-4 text-xs text-white shadow-[0px_1px_1.5px_rgba(0,0,0,0.1),0px_1px_1px_rgba(0,0,0,0.1)] transition-colors hover:bg-[#d92809] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange disabled:cursor-not-allowed disabled:opacity-50 min-[376px]:w-auto';

const CustomersDeleteModal = ({ customerName, isDeleting, onClose, onConfirm }) => {
  const handleOverlayClick = (event) => {
    if (event.target === event.currentTarget && !isDeleting) {
      onClose();
    }
  };

  return createPortal(
    <div
      className={CUSTOMERS_SUSPEND_OVERLAY_CLASS}
      onClick={handleOverlayClick}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="customers-delete-title"
        className={CUSTOMERS_SUSPEND_DIALOG_CLASS}
      >
        <div className={CUSTOMERS_SUSPEND_HEADER_CLASS}>
          <h2 id="customers-delete-title" className={CUSTOMERS_SUSPEND_TITLE_CLASS}>
            Delete User
          </h2>
          <button
            type="button"
            aria-label="Close delete user dialog"
            onClick={onClose}
            disabled={isDeleting}
            className={`${CUSTOMERS_SUSPEND_CLOSE_CLASS} disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <X size={CUSTOMERS_SUSPEND_CLOSE_ICON_SIZE_PX} aria-hidden="true" />
          </button>
        </div>

        <div className={CUSTOMERS_SUSPEND_BODY_CLASS}>
          <p className="text-sm leading-5 text-[#455163] min-[376px]:text-base min-[376px]:leading-6">
            Delete {customerName || 'this user'}? This cannot be undone.
          </p>

          <div className={CUSTOMERS_SUSPEND_ACTIONS_CLASS}>
            <button
              type="button"
              className={`${CUSTOMERS_SUSPEND_CANCEL_CLASS} disabled:cursor-not-allowed disabled:opacity-50`}
              onClick={onClose}
              disabled={isDeleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className={CUSTOMERS_DELETE_SUBMIT_CLASS}
              onClick={onConfirm}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default CustomersDeleteModal;
