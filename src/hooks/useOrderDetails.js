import { useCallback, useMemo, useState } from 'react';
import { ORDER_DETAILS_CONTENT } from '../components/orderDetails/orderDetailsCopy';
import { findOrderDetails } from '../components/orderDetails/orderDetailsData';
import { showWarningToast, showSuccessToast } from '../utils/notify';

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

const useOrderDetails = (orderId) => {
  const order = useMemo(() => findOrderDetails(orderId), [orderId]);
  const [openSections, setOpenSections] = useState(DEFAULT_OPEN_SECTIONS);

  const toggleSection = useCallback((sectionId) => {
    setOpenSections((current) => ({
      ...current,
      [sectionId]: !current[sectionId],
    }));
  }, []);

  const handlePayMaterials = useCallback(() => {
    showSuccessToast(ORDER_DETAILS_CONTENT.toasts.payMaterials);
  }, []);

  const handlePayNow = useCallback(() => {
    showSuccessToast(ORDER_DETAILS_CONTENT.toasts.payNow);
  }, []);

  const handleSubmitFeedback = useCallback(({ rating }) => {
    if (!rating) {
      showWarningToast(ORDER_DETAILS_CONTENT.toasts.feedbackRatingRequired);
      return false;
    }

    showSuccessToast(ORDER_DETAILS_CONTENT.toasts.feedbackSubmitted);
    return true;
  }, []);

  return {
    order,
    openSections,
    sectionIds: SECTION_IDS,
    toggleSection,
    handlePayMaterials,
    handlePayNow,
    handleSubmitFeedback,
  };
};

export default useOrderDetails;
