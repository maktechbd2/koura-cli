import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BOOKINGS_COPY } from '../components/admin/bookings/bookingsCopy';
import {
  BOOKINGS_PAGE_SIZE,
  BOOKINGS_STATUS_OPTIONS,
} from '../components/admin/bookings/bookingsData';
import {
  filterBookingsByOrderId,
  filterBookingsByStatus,
  getBookingsSummary,
  getPaginationRangeLabel,
  getTotalPages,
  paginateBookings,
} from '../components/admin/bookings/bookingsUtils';
import { buildAdminBookingDetailsRoute } from '../config';
import { fetchAdminBookings, updateAdminBookingStatus } from '../services/bookings';
import { showSuccessToast, showWarningToast } from '../utils/notify';

let cachedAdminBookings = null;

const useAdminBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState(() => cachedAdminBookings ?? []);
  const [isLoading, setIsLoading] = useState(() => cachedAdminBookings === null);
  const [selectedStatusId, setSelectedStatusId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionMenuId, setOpenActionMenuId] = useState(null);
  const [chatBookingId, setChatBookingId] = useState(null);

  const loadBookings = useCallback(async ({ silent = false } = {}) => {
    if (!silent && cachedAdminBookings === null) {
      setIsLoading(true);
    }
    const result = await fetchAdminBookings();
    setIsLoading(false);
    if (result.error) {
      if (!silent) {
        showWarningToast(result.error);
      }
      if (cachedAdminBookings === null) {
        setBookings([]);
      }
      return;
    }
    cachedAdminBookings = result.bookings;
    setBookings(result.bookings);
  }, []);

  useEffect(() => {
    loadBookings({ silent: cachedAdminBookings !== null });
  }, [loadBookings]);

  const filteredBookings = useMemo(
    () => filterBookingsByOrderId(filterBookingsByStatus(bookings, selectedStatusId), searchQuery),
    [bookings, searchQuery, selectedStatusId],
  );

  const totalPages = useMemo(
    () => getTotalPages(filteredBookings.length, BOOKINGS_PAGE_SIZE),
    [filteredBookings.length],
  );

  const paginatedBookings = useMemo(
    () => paginateBookings(filteredBookings, currentPage, BOOKINGS_PAGE_SIZE),
    [filteredBookings, currentPage],
  );

  const summarySubtitle = useMemo(
    () => (isLoading ? BOOKINGS_COPY.loadingSubtitle : getBookingsSummary(bookings).subtitle),
    [bookings, isLoading],
  );

  const pagination = useMemo(
    () => ({
      rangeLabel: isLoading
        ? BOOKINGS_COPY.loadingResults
        : getPaginationRangeLabel(currentPage, BOOKINGS_PAGE_SIZE, filteredBookings.length),
      canGoPrevious: !isLoading && currentPage > 1,
      canGoNext: !isLoading && currentPage < totalPages,
      onPrevious: () => setCurrentPage((page) => Math.max(1, page - 1)),
      onNext: () => setCurrentPage((page) => Math.min(totalPages, page + 1)),
    }),
    [currentPage, filteredBookings.length, isLoading, totalPages],
  );

  const handleStatusFilterChange = useCallback((event) => {
    setSelectedStatusId(event.target.value);
    setCurrentPage(1);
  }, []);

  const handleSearchChange = useCallback((query) => {
    setSearchQuery(query);
    setCurrentPage(1);
    setOpenActionMenuId(null);
  }, []);

  const handleToggleActionMenu = useCallback((bookingId) => {
    setOpenActionMenuId((currentId) => (currentId === bookingId ? null : bookingId));
  }, []);

  const handleCloseActionMenu = useCallback(() => {
    setOpenActionMenuId(null);
  }, []);

  const handleSeeDetails = useCallback(
    (bookingId) => {
      setOpenActionMenuId(null);
      navigate(buildAdminBookingDetailsRoute(bookingId));
    },
    [navigate],
  );

  const handleChatWithCustomer = useCallback((bookingId) => {
    setOpenActionMenuId(null);
    setChatBookingId(bookingId);
  }, []);

  const handleCloseChatWithCustomer = useCallback(() => {
    setChatBookingId(null);
    loadBookings({ silent: true });
  }, [loadBookings]);

  const handleStatusChange = useCallback(
    async (bookingId, statusId) => {
      const result = await updateAdminBookingStatus(bookingId, statusId);
      setOpenActionMenuId(null);
      if (result.error) {
        showWarningToast(result.error);
        return;
      }
      showSuccessToast(BOOKINGS_COPY.toasts.statusUpdated);
      loadBookings({ silent: true });
    },
    [loadBookings],
  );

  return {
    copy: BOOKINGS_COPY,
    bookings: paginatedBookings,
    isLoading,
    summarySubtitle,
    statusOptions: BOOKINGS_STATUS_OPTIONS,
    selectedStatusId,
    onStatusFilterChange: handleStatusFilterChange,
    searchQuery,
    onSearchChange: handleSearchChange,
    emptyMessage: searchQuery.trim() ? BOOKINGS_COPY.search.emptyResults : BOOKINGS_COPY.emptyResults,
    pagination,
    openActionMenuId,
    onToggleActionMenu: handleToggleActionMenu,
    onCloseActionMenu: handleCloseActionMenu,
    onSeeDetails: handleSeeDetails,
    chatBookingId,
    onChatWithCustomer: handleChatWithCustomer,
    onCloseChatWithCustomer: handleCloseChatWithCustomer,
    onStatusChange: handleStatusChange,
  };
};

export default useAdminBookings;
