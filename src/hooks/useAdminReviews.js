import { useCallback, useEffect, useMemo, useState } from 'react';
import { REVIEWS_COPY } from '../components/admin/reviews/reviewsCopy';
import { REVIEWS_PAGE_SIZE } from '../components/admin/reviews/reviewsData';
import {
  clampPage,
  getModerationSubtitle,
  getPaginationItems,
  getTotalPages,
  shouldShowReviewsPagination,
} from '../components/admin/reviews/reviewsUtils';
import {
  buildRatingDistributionFromStats,
  buildRatingSummaryFromStats,
  deleteAdminReview,
  fetchAdminReviews,
} from '../services/reviews';
import { showSuccessToast, showWarningToast } from '../utils/notify';

const cachedReviewPages = new Map();

const EMPTY_SUMMARY = buildRatingSummaryFromStats(null);
const EMPTY_DISTRIBUTION = buildRatingDistributionFromStats(null);

const useAdminReviews = () => {
  const initialCache = cachedReviewPages.get(1);
  const [reviews, setReviews] = useState(() => initialCache?.reviews ?? []);
  const [totalReviews, setTotalReviews] = useState(() => initialCache?.total ?? 0);
  const [pendingCount, setPendingCount] = useState(() => initialCache?.pendingCount ?? 0);
  const [ratingSummary, setRatingSummary] = useState(
    () => initialCache?.ratingSummary ?? EMPTY_SUMMARY,
  );
  const [ratingDistribution, setRatingDistribution] = useState(
    () => initialCache?.ratingDistribution ?? EMPTY_DISTRIBUTION,
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [reloadTick, setReloadTick] = useState(0);
  const [pendingDeleteReviewId, setPendingDeleteReviewId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(() => !initialCache);

  useEffect(() => {
    let isActive = true;
    const cached = cachedReviewPages.get(currentPage);

    if (cached) {
      setReviews(cached.reviews);
      setTotalReviews(cached.total);
      setPendingCount(cached.pendingCount);
      setRatingSummary(cached.ratingSummary);
      setRatingDistribution(cached.ratingDistribution);
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }

    const loadReviews = async () => {
      const result = await fetchAdminReviews({
        page: currentPage,
        limit: REVIEWS_PAGE_SIZE,
      });

      if (!isActive) {
        return;
      }

      if (result.error) {
        if (!cached) {
          setReviews([]);
          setTotalReviews(0);
          setPendingCount(0);
          setRatingSummary(EMPTY_SUMMARY);
          setRatingDistribution(EMPTY_DISTRIBUTION);
          showWarningToast(
            result.error?.data?.message ??
              result.error?.message ??
              REVIEWS_COPY.toasts.loadFailed,
          );
        }
        setIsLoading(false);
        return;
      }

      const snapshot = {
        reviews: result.reviews,
        total: result.total,
        pendingCount: result.pendingCount,
        ratingSummary: result.ratingSummary,
        ratingDistribution: result.ratingDistribution,
      };
      cachedReviewPages.set(currentPage, snapshot);
      setReviews(snapshot.reviews);
      setTotalReviews(snapshot.total);
      setPendingCount(snapshot.pendingCount);
      setRatingSummary(snapshot.ratingSummary);
      setRatingDistribution(snapshot.ratingDistribution);
      setIsLoading(false);
    };

    loadReviews();

    return () => {
      isActive = false;
    };
  }, [currentPage, reloadTick]);

  const moderationSubtitle = useMemo(
    () =>
      isLoading
        ? REVIEWS_COPY.loadingSubtitle
        : getModerationSubtitle(pendingCount, totalReviews),
    [isLoading, pendingCount, totalReviews],
  );

  const totalPages = useMemo(
    () => getTotalPages(totalReviews, REVIEWS_PAGE_SIZE),
    [totalReviews],
  );

  const activePage = useMemo(
    () => clampPage(currentPage, totalPages),
    [currentPage, totalPages],
  );

  const pendingDeleteReview = useMemo(
    () => reviews.find((review) => review.id === pendingDeleteReviewId) ?? null,
    [pendingDeleteReviewId, reviews],
  );

  const pagination = useMemo(
    () => ({
      isVisible: shouldShowReviewsPagination(totalReviews, REVIEWS_PAGE_SIZE),
      currentPage: activePage,
      totalPages,
      pageItems: getPaginationItems(activePage, totalPages),
      canGoPrevious: activePage > 1,
      canGoNext: activePage < totalPages,
      onPrevious: () => setCurrentPage((page) => clampPage(page - 1, totalPages)),
      onNext: () => setCurrentPage((page) => clampPage(page + 1, totalPages)),
      onPageChange: (page) => setCurrentPage(clampPage(page, totalPages)),
    }),
    [activePage, totalPages, totalReviews],
  );

  const handleDeleteReview = useCallback((reviewId) => {
    setPendingDeleteReviewId(reviewId);
  }, []);

  const handleCloseDeleteModal = useCallback(() => {
    if (isDeleting) {
      return;
    }

    setPendingDeleteReviewId(null);
  }, [isDeleting]);

  const handleConfirmDeleteReview = useCallback(async () => {
    if (!pendingDeleteReviewId || isDeleting) {
      return;
    }

    setIsDeleting(true);
    const { success, error } = await deleteAdminReview(pendingDeleteReviewId);
    setIsDeleting(false);

    if (!success || error) {
      showWarningToast(
        error?.data?.message ??
          error?.message ??
          REVIEWS_COPY.toasts.deleteFailed,
      );
      return;
    }

    const deletedId = pendingDeleteReviewId;
    const remainingOnPage = reviews.filter((review) => review.id !== deletedId).length;

    cachedReviewPages.clear();
    setPendingDeleteReviewId(null);
    showSuccessToast(REVIEWS_COPY.toasts.deleted);

    if (remainingOnPage === 0 && currentPage > 1) {
      setCurrentPage((page) => Math.max(1, page - 1));
      return;
    }

    setReloadTick((tick) => tick + 1);
  }, [currentPage, isDeleting, pendingDeleteReviewId, reviews]);

  return {
    copy: REVIEWS_COPY,
    moderationSubtitle,
    ratingSummary,
    ratingDistribution,
    reviews,
    pagination,
    deleteReviewerName: pendingDeleteReview?.name ?? '',
    isDeleteModalOpen: Boolean(pendingDeleteReviewId),
    isDeleting,
    isLoading,
    onDeleteReview: handleDeleteReview,
    onCloseDeleteModal: handleCloseDeleteModal,
    onConfirmDeleteReview: handleConfirmDeleteReview,
  };
};

export default useAdminReviews;
