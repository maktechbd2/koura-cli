import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../config';
import { OVERVIEW_COPY } from '../components/admin/overview/overviewCopy';
import { OVERVIEW_PERIOD_OPTIONS } from '../components/admin/overview/overviewData';
import { buildEmptyOverviewStats, fetchAdminOverview } from '../services/dashboard';
import useVisibilityPolling from './useVisibilityPolling';

const OVERVIEW_POLL_MS = 60000;

const cachedOverviewByPeriod = new Map();

const DEFAULT_EMPTY_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
].map((month) => ({ month, value: 0 }));

const getInitialCached = (periodId) => cachedOverviewByPeriod.get(periodId) ?? null;

const useAdminOverview = () => {
  const navigate = useNavigate();
  const initialPeriodId = OVERVIEW_PERIOD_OPTIONS[0].id;
  const initialCached = getInitialCached(initialPeriodId);

  const [selectedPeriodId, setSelectedPeriodId] = useState(initialPeriodId);
  const [stats, setStats] = useState(() => initialCached?.stats ?? buildEmptyOverviewStats());
  const [revenueMonths, setRevenueMonths] = useState(
    () => initialCached?.revenueMonths ?? DEFAULT_EMPTY_MONTHS,
  );
  const [categories, setCategories] = useState(() => initialCached?.categories ?? []);
  const [reviews, setReviews] = useState(() => initialCached?.reviews ?? []);
  const [messages, setMessages] = useState(() => initialCached?.messages ?? []);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(() => Boolean(initialCached));
  const [isLoading, setIsLoading] = useState(() => !initialCached);
  const [isPeriodSwitching, setIsPeriodSwitching] = useState(false);
  const [error, setError] = useState(null);

  const applyOverviewData = useCallback((periodId, result) => {
    const normalized = {
      stats: result.stats,
      revenueMonths: result.revenueMonths.length ? result.revenueMonths : DEFAULT_EMPTY_MONTHS,
      categories: result.categories,
      reviews: result.reviews,
      messages: result.messages,
    };
    cachedOverviewByPeriod.set(periodId, normalized);
    setStats(normalized.stats);
    setRevenueMonths(normalized.revenueMonths);
    setCategories(normalized.categories);
    setReviews(normalized.reviews);
    setMessages(normalized.messages);
    setHasLoadedOnce(true);
    setError(null);
  }, []);

  const loadOverview = useCallback(
    async ({ silent = false } = {}) => {
      const result = await fetchAdminOverview({ period: selectedPeriodId });
      if (result.error) {
        if (!silent) {
          setError(result.error);
          setIsLoading(false);
          setIsPeriodSwitching(false);
        }
        return;
      }
      applyOverviewData(selectedPeriodId, result);
      setIsLoading(false);
      setIsPeriodSwitching(false);
    },
    [applyOverviewData, selectedPeriodId],
  );

  useEffect(() => {
    let isActive = true;
    const cached = getInitialCached(selectedPeriodId);

    if (cached) {
      setStats(cached.stats);
      setRevenueMonths(cached.revenueMonths);
      setCategories(cached.categories);
      setReviews(cached.reviews);
      setMessages(cached.messages);
      setIsLoading(false);
      setIsPeriodSwitching(false);
      setError(null);
    } else if (hasLoadedOnce) {
      setIsPeriodSwitching(true);
    } else {
      setIsLoading(true);
    }

    const run = async () => {
      const result = await fetchAdminOverview({ period: selectedPeriodId });
      if (!isActive) return;

      if (result.error) {
        if (!cached) {
          setError(result.error);
        }
        setIsLoading(false);
        setIsPeriodSwitching(false);
        return;
      }

      applyOverviewData(selectedPeriodId, result);
      setIsLoading(false);
      setIsPeriodSwitching(false);
    };

    run();

    return () => {
      isActive = false;
    };
  }, [applyOverviewData, hasLoadedOnce, selectedPeriodId]);

  useVisibilityPolling(() => loadOverview({ silent: true }), OVERVIEW_POLL_MS);

  const handlePeriodChange = useCallback((event) => {
    setSelectedPeriodId(event.target.value);
  }, []);

  const handleViewAllReviews = useCallback(() => {
    navigate(ROUTES.ADMIN_REVIEWS);
  }, [navigate]);

  const handleViewAllMessages = useCallback(() => {
    navigate(ROUTES.ADMIN_MESSAGES);
  }, [navigate]);

  return {
    copy: OVERVIEW_COPY,
    stats,
    revenueMonths,
    categories,
    reviews,
    messages,
    periodOptions: OVERVIEW_PERIOD_OPTIONS,
    selectedPeriodId,
    onPeriodChange: handlePeriodChange,
    onViewAllReviews: handleViewAllReviews,
    onViewAllMessages: handleViewAllMessages,
    isLoading,
    isPeriodSwitching,
    error,
  };
};

export default useAdminOverview;
