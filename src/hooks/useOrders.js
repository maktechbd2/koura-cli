import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ORDERS_CONTENT } from '../components/orders/ordersCopy';
import {
  ORDER_FILTER,
  buildOrderSummary,
  filterOrders,
  formatOrderCount,
} from '../components/orders/ordersData';
import { buildOrderDetailsRoute } from '../config';
import { ORDER_POLL_MS } from '../components/chat/chatUtils';
import {
  cancelBooking,
  fetchBookingDetails,
  fetchMyBookings,
  payBooking,
} from '../services/bookings';
import store from '../store/store';
import { getAuthToken } from '../utils/authToken';
import { showSuccessToast, showWarningToast } from '../utils/notify';
import { downloadOrderReceipt } from '../utils/orderReceipt';
import useVisibilityPolling from './useVisibilityPolling';

const cachedOrdersByUser = new Map();

const getCurrentOrdersCacheKey = () => {
  const user = store.getState()?.auth?.user;
  return user?.id || user?.email || getAuthToken() || 'guest';
};

const useOrders = () => {
  const navigate = useNavigate();
  const initialKey = getCurrentOrdersCacheKey();
  const initialCached = cachedOrdersByUser.get(initialKey) ?? null;
  const [orders, setOrders] = useState(() => initialCached ?? []);
  const [selectedFilter, setSelectedFilter] = useState(ORDER_FILTER.ALL);
  const [isLoading, setIsLoading] = useState(() => !initialCached);

  const loadOrders = useCallback(async ({ silent = false } = {}) => {
    const cacheKey = getCurrentOrdersCacheKey();
    const cached = cachedOrdersByUser.get(cacheKey) ?? null;

    if (!silent) {
      if (cached) {
        setOrders(cached);
        setIsLoading(false);
      } else {
        setIsLoading(true);
      }
    }

    const result = await fetchMyBookings();

    if (result.error) {
      if (!silent && !cached) {
        showWarningToast(result.error);
        setOrders([]);
      }
      setIsLoading(false);
      return;
    }

    cachedOrdersByUser.set(cacheKey, result.orders);
    setOrders(result.orders);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useVisibilityPolling(() => loadOrders({ silent: true }), ORDER_POLL_MS);

  const summary = useMemo(() => buildOrderSummary(orders), [orders]);
  const visibleOrders = useMemo(
    () => filterOrders(orders, selectedFilter),
    [orders, selectedFilter],
  );
  const orderCountLabel = isLoading
    ? ORDERS_CONTENT.loadingState
    : formatOrderCount(
        visibleOrders.length,
        ORDERS_CONTENT.orderCountSingular,
        ORDERS_CONTENT.orderCountPlural,
      );

  const handleFilterChange = useCallback((filterId) => {
    setSelectedFilter(filterId);
  }, []);

  const handleViewDetails = useCallback(
    (order) => {
      navigate(buildOrderDetailsRoute(order.id));
    },
    [navigate],
  );

  const handlePayNow = useCallback(
    async (order) => {
      if (!order?.id) return;
      const result = await payBooking(order.id);
      if (result.redirecting) return;
      if (result.error) {
        showWarningToast(result.error);
        return;
      }
      showSuccessToast('Payment recorded.');
      loadOrders({ silent: true });
    },
    [loadOrders],
  );

  const handleCancelBooking = useCallback(
    async (order) => {
      if (!order?.id) return;
      const result = await cancelBooking(order.id);
      if (result.error) {
        showWarningToast(result.error);
        return;
      }
      showSuccessToast('Booking cancelled.');
      loadOrders({ silent: true });
    },
    [loadOrders],
  );

  const handleDownload = useCallback(async (order) => {
    if (!order) return;
    let booking = null;
    if (order.id) {
      const result = await fetchBookingDetails(order.id);
      if (!result.error && result.booking) {
        booking = result.booking;
      }
    }
    downloadOrderReceipt({ order, booking });
    showSuccessToast(ORDERS_CONTENT.toasts.download);
  }, []);

  return {
    selectedFilter,
    summary,
    visibleOrders,
    orderCountLabel,
    isLoading,
    handleFilterChange,
    handleViewDetails,
    handlePayNow,
    handleCancelBooking,
    handleDownload,
  };
};

export default useOrders;
