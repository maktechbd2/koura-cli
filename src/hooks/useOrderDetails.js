import { useCallback, useEffect, useMemo, useState } from 'react';
import { ORDER_POLL_MS } from '../components/chat/chatUtils';
import { ORDER_DETAILS_CONTENT } from '../components/orderDetails/orderDetailsCopy';
import {
  fetchBookingDetails,
  mapBookingToOrderDetails,
  payBooking,
} from '../services/bookings';
import { createOrderReview } from '../services/reviews';
import { showWarningToast, showSuccessToast } from '../utils/notify';
import useVisibilityPolling from './useVisibilityPolling';

const SECTION_IDS = {
  bookingSummary: 'bookingSummary',
  timeline: 'timeline',
  serviceInfo: 'serviceInfo',
  materials: 'materials',
  bookingPayment: 'bookingPayment',
};

const DEFAULT_OPEN_SECTIONS = {
  [SECTION_IDS.bookingSummary]: true,
  [SECTION_IDS.timeline]: true,
  [SECTION_IDS.serviceInfo]: true,
  [SECTION_IDS.materials]: true,
  [SECTION_IDS.bookingPayment]: true,
};

const cachedOrderDetails = new Map();

const useOrderDetails = (orderId) => {
  const initialCache = orderId ? cachedOrderDetails.get(orderId) ?? null : null;
  const [booking, setBooking] = useState(initialCache);
  const [isLoading, setIsLoading] = useState(Boolean(orderId && !initialCache));
  const [openSections, setOpenSections] = useState(DEFAULT_OPEN_SECTIONS);

  const loadBooking = useCallback(
    async ({ silent = false } = {}) => {
      if (!orderId) {
        setBooking(null);
        setIsLoading(false);
        return;
      }

      const cached = cachedOrderDetails.get(orderId) ?? null;
      if (!silent) {
        if (cached) {
          setBooking(cached);
          setIsLoading(false);
        } else {
          setBooking(null);
          setIsLoading(true);
        }
      }

      const result = await fetchBookingDetails(orderId);
      if (result.error) {
        if (!silent && !cached) {
          setBooking(null);
        }
        setIsLoading(false);
        return;
      }

      if (result.booking) {
        cachedOrderDetails.set(orderId, result.booking);
      }
      setBooking(result.booking);
      setIsLoading(false);
    },
    [orderId],
  );

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  const isTerminalBooking =
    booking?.status === 'COMPLETED' || booking?.status === 'CANCELLED';

  useVisibilityPolling(
    () => loadBooking({ silent: true }),
    ORDER_POLL_MS,
    { enabled: Boolean(orderId) && !isTerminalBooking },
  );

  const order = useMemo(
    () => (booking ? mapBookingToOrderDetails(booking) : null),
    [booking],
  );

  const toggleSection = useCallback((sectionId) => {
    setOpenSections((current) => ({
      ...current,
      [sectionId]: !current[sectionId],
    }));
  }, []);

  const handlePayMaterials = useCallback(async () => {
    if (!orderId) return;
    const result = await payBooking(orderId);
    if (result.error) {
      showWarningToast(result.error);
      return;
    }
    showSuccessToast(ORDER_DETAILS_CONTENT.toasts.payMaterials);
    loadBooking();
  }, [loadBooking, orderId]);

  const handlePayNow = useCallback(async () => {
    if (!orderId) return;
    const result = await payBooking(orderId);
    if (result.error) {
      showWarningToast(result.error);
      return;
    }
    showSuccessToast('Payment recorded.');
    loadBooking();
  }, [loadBooking, orderId]);

  const handleSubmitFeedback = useCallback(
    async ({ rating, review }) => {
      if (!rating) {
        showWarningToast(ORDER_DETAILS_CONTENT.toasts.feedbackRatingRequired);
        return false;
      }

      const targetBookingId = booking?.id || orderId;
      if (!targetBookingId) {
        return false;
      }

      const { review: createdReview, error } = await createOrderReview({
        bookingId: targetBookingId,
        rating,
        comment: review,
      });

      if (error) {
        showWarningToast(
          error?.data?.message ??
            error?.message ??
            ORDER_DETAILS_CONTENT.toasts.feedbackSubmitFailed,
        );
        if (error?.status === 409) {
          loadBooking();
        }
        return false;
      }

      if (createdReview) {
        setBooking((current) => {
          if (!current) {
            return current;
          }
          const updated = {
            ...current,
            review: {
              id: createdReview.id,
              rating: createdReview.rating,
              comment: createdReview.comment,
              state: createdReview.state,
              createdAt: createdReview.createdAt,
            },
          };
          if (orderId) {
            cachedOrderDetails.set(orderId, updated);
          }
          return updated;
        });
      }

      showSuccessToast(ORDER_DETAILS_CONTENT.toasts.feedbackSubmitted);
      loadBooking({ silent: true });
      return true;
    },
    [booking?.id, loadBooking, orderId],
  );

  return {
    order,
    isLoading,
    openSections,
    sectionIds: SECTION_IDS,
    toggleSection,
    handlePayMaterials,
    handlePayNow,
    handleSubmitFeedback,
  };
};

export default useOrderDetails;
