import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { BOOKING_DETAILS_COPY } from '../components/admin/bookingDetails/bookingDetailsCopy';
import { mergeMaterialItems } from '../components/admin/bookingDetails/bookingDetailsUtils';
import { ORDER_POLL_MS } from '../components/chat/chatUtils';
import {
  fetchBookingDetails,
  mapBookingToAdminDetails,
  updateAdminBookingMaterials,
} from '../services/bookings';
import { showWarningToast } from '../utils/notify';
import useVisibilityPolling from './useVisibilityPolling';

const useAdminBookingDetails = () => {
  const { bookingId } = useParams();
  const [chatBookingId, setChatBookingId] = useState(null);
  const [isAddMaterialOpen, setIsAddMaterialOpen] = useState(false);
  const [bookingRecord, setBookingRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(bookingId));

  const loadBooking = useCallback(async ({ silent = false } = {}) => {
    if (!bookingId) {
      setBookingRecord(null);
      setIsLoading(false);
      return;
    }
    if (!silent) {
      setIsLoading(true);
    }
    const result = await fetchBookingDetails(bookingId);
    if (result.error) {
      if (!silent) {
        setBookingRecord(null);
      }
      setIsLoading(false);
      return;
    }
    setBookingRecord(result.booking);
    setIsLoading(false);
  }, [bookingId]);

  useEffect(() => {
    setIsAddMaterialOpen(false);
    setChatBookingId(null);
    loadBooking();
  }, [loadBooking]);

  const isTerminalBooking =
    bookingRecord?.status === 'COMPLETED' || bookingRecord?.status === 'CANCELLED';

  useVisibilityPolling(
    () => loadBooking({ silent: true }),
    ORDER_POLL_MS,
    { enabled: Boolean(bookingId) && !isTerminalBooking },
  );

  const booking = useMemo(
    () => (bookingRecord ? mapBookingToAdminDetails(bookingRecord) : null),
    [bookingRecord],
  );

  const handleChatWithCustomer = useCallback((nextBookingId) => {
    if (!nextBookingId) {
      return;
    }

    setChatBookingId(nextBookingId);
  }, []);

  const handleCloseChatWithCustomer = useCallback(() => {
    setChatBookingId(null);
    loadBooking({ silent: true });
  }, [loadBooking]);

  const handleOpenAddMaterial = useCallback(() => {
    setIsAddMaterialOpen(true);
  }, []);

  const handleCloseAddMaterial = useCallback(() => {
    setIsAddMaterialOpen(false);
  }, []);

  const handleAddMaterial = useCallback(
    async (nextMaterial) => {
      const merged = mergeMaterialItems(booking?.materialItems ?? [], nextMaterial.materialItems);
      const result = await updateAdminBookingMaterials(bookingId, merged.materialItems);
      if (result.error) {
        showWarningToast(result.error);
        return;
      }
      setBookingRecord(result.booking);
    },
    [booking?.materialItems, bookingId],
  );

  return {
    copy: BOOKING_DETAILS_COPY,
    booking,
    isLoading,
    chatBookingId,
    isAddMaterialOpen,
    onChatWithCustomer: handleChatWithCustomer,
    onCloseChatWithCustomer: handleCloseChatWithCustomer,
    onOpenAddMaterial: handleOpenAddMaterial,
    onCloseAddMaterial: handleCloseAddMaterial,
    onAddMaterial: handleAddMaterial,
  };
};

export default useAdminBookingDetails;
