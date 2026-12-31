import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { confirmBookingPayment } from '../services/bookings';
import { showSuccessToast, showWarningToast } from '../utils/notify';

const SESSION_PARAM = 'stripe_session';
const CHECKOUT_PARAM = 'stripe_checkout';

const handledReturns = new Set();

const reportResult = ({ paid, error, status }) => {
  if (paid) {
    showSuccessToast('Payment successful. Your materials are paid.');
  } else if (error && status && status < 500) {
    showWarningToast(error);
  } else if (error) {
    showWarningToast('We are still confirming your payment. Your order will update shortly.');
  } else {
    showWarningToast('Payment was not completed. Please try again.');
  }
};

// Handles the redirect back from Stripe Checkout. Returns true while a payment is being confirmed.
const useStripeReturn = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const sessionId = params.get(SESSION_PARAM);
  const cancelled = params.get(CHECKOUT_PARAM) === 'cancelled';
  const [confirmedSession, setConfirmedSession] = useState(null);

  useEffect(() => {
    if (!sessionId && !cancelled) return;
    const key = location.key;
    if (handledReturns.has(key)) return;
    handledReturns.add(key);

    const leave = () => {
      const next = new URLSearchParams(location.search);
      next.delete(SESSION_PARAM);
      next.delete(CHECKOUT_PARAM);
      const search = next.toString();
      navigate(
        { pathname: location.pathname, search: search ? `?${search}` : '', hash: location.hash },
        { replace: true, state: location.state },
      );
    };

    if (!sessionId) {
      showWarningToast('Payment cancelled. You have not been charged.');
      leave();
      return;
    }

    confirmBookingPayment(sessionId).then((result) => {
      setConfirmedSession(sessionId);
      reportResult(result);
      leave();
    });
  }, [cancelled, location, navigate, sessionId]);

  return Boolean(sessionId) && confirmedSession !== sessionId;
};

export default useStripeReturn;
