import React from 'react';
import useCheckoutPending from '../../hooks/useCheckoutPending';

const CheckoutButton = ({ children, className = '', disabled = false, bookingId, ...props }) => {
  const pendingId = useCheckoutPending();
  const isPending = disabled || (Boolean(pendingId) && (!bookingId || pendingId === bookingId));

  return (
    <button
      type="button"
      {...props}
      disabled={isPending || Boolean(pendingId)}
      aria-busy={isPending}
      className={`${className} disabled:cursor-wait disabled:opacity-60`}
    >
      {isPending ? 'Processing…' : children}
    </button>
  );
};

export default CheckoutButton;
