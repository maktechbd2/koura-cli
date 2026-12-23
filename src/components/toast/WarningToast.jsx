import { AlertTriangle, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { TOAST_CONFIG } from '../../config';

const VARIANT_STYLES = {
  warning: {
    dismissLabel: 'Dismiss warning',
    Icon: AlertTriangle,
  },
  success: {
    dismissLabel: 'Dismiss notification',
    Icon: Check,
  },
};

const WarningToast = ({
  t,
  message,
  variant = 'warning',
  duration = TOAST_CONFIG.DURATION,
}) => {
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.warning;
  const Icon = styles.Icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-auto relative w-[min(100vw-2rem,22.5rem)] overflow-hidden rounded-lg bg-white shadow-[0_8px_24px_rgba(15,23,42,0.12)] ${
        t.visible ? 'animate-fade-in' : 'opacity-0'
      }`}
    >
      <div className="flex items-center gap-3 px-4 py-3.5 pr-10">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FC6F32]">
          <Icon className="h-3 w-3 text-white" strokeWidth={3} aria-hidden="true" />
        </span>
        <p className="min-w-0 flex-1 text-sm leading-5 text-[#6b7280]">{message}</p>
      </div>
      <button
        type="button"
        onClick={() => toast.dismiss(t.id)}
        className="absolute right-3 top-3 rounded p-0.5 text-[#c4c4c4] transition-colors hover:text-[#9ca3af]"
        aria-label={styles.dismissLabel}
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
      <div className="px-3 pb-2.5">
        <div
          className="toast-progress h-1 rounded-full bg-[#FC6F32]"
          style={{ animationDuration: `${duration}ms` }}
        />
      </div>
    </div>
  );
};

export default WarningToast;
