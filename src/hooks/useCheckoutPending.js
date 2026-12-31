import { useSyncExternalStore } from 'react';
import { getPendingCheckoutId, subscribeToCheckout } from '../services/bookings';

// Id of the booking whose checkout is opening, until the browser leaves for Stripe.
const useCheckoutPending = () => useSyncExternalStore(subscribeToCheckout, getPendingCheckoutId);

export default useCheckoutPending;
