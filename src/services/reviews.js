import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';

const STAR_LEVELS = [5, 4, 3, 2, 1];
const STAR_ID_BY_VALUE = {
  5: 'five',
  4: 'four',
  3: 'three',
  2: 'two',
  1: 'one',
};

const formatCount = (value) =>
  new Intl.NumberFormat('en-US').format(Math.max(0, Number(value) || 0));

export const formatReviewDate = (value) => {
  if (!value) {
    return '';
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  return parsed.toISOString().slice(0, 10);
};

export const formatReviewRelativeTime = (value) => {
  if (!value) {
    return '';
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  const diffSeconds = Math.max(0, Math.floor((Date.now() - parsed.getTime()) / 1000));
  if (diffSeconds < 60) {
    return 'Just now';
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes} ${diffMinutes === 1 ? 'min' : 'mins'} ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
  }

  return formatReviewDate(value);
};

export const buildRatingSummaryFromStats = (summary) => {
  const rawAvg = Number(summary?.average);
  const average = Number.isFinite(rawAvg) ? Math.round(rawAvg * 10) / 10 : 0;
  const totalCount = Math.max(0, Number(summary?.total) || 0);
  const filledStars = Math.min(5, Math.floor(average));
  const hasHalfStar = filledStars < 5 && average - filledStars >= 0.5;

  return {
    score: totalCount > 0 ? Number(average.toFixed(1)) : 0,
    average: totalCount > 0 ? Number(average.toFixed(1)) : 0,
    totalCount,
    totalLabel: `(${formatCount(totalCount)})`,
    filledStars,
    hasHalfStar,
  };
};

export const buildRatingDistributionFromStats = (distribution) => {
  const byStar = new Map();
  if (Array.isArray(distribution)) {
    distribution.forEach((row) => {
      byStar.set(Number(row.stars), row);
    });
  }

  return STAR_LEVELS.map((stars) => {
    const row = byStar.get(stars);
    const count = Math.max(0, Number(row?.count) || 0);
    const percent = Math.min(100, Math.max(0, Number(row?.percent) || 0));

    return {
      id: STAR_ID_BY_VALUE[stars] || `${stars}-star`,
      stars,
      count,
      percent,
      countLabel: `(${formatCount(count)})`,
    };
  });
};

export const mapApiReview = (review) => {
  if (!review) {
    return null;
  }

  const name = String(review.userName || review.user?.fullName || 'Customer').trim() || 'Customer';
  const initial = name.charAt(0).toUpperCase() || 'C';

  return {
    id: review.id,
    bookingId: review.bookingId || null,
    orderCode: review.orderCode || null,
    serviceId: review.serviceId || null,
    serviceName: String(review.serviceName || review.service?.title || 'Service').trim(),
    name,
    initial,
    avatar: review.userAvatar || null,
    avatarSrc: review.userAvatar || null,
    rating: Math.min(5, Math.max(1, Number(review.rating) || 0)),
    comment: String(review.comment || '').trim(),
    body: String(review.comment || '').trim(),
    state: review.state || 'PUBLISHED',
    awaitingModeration: review.state === 'PENDING',
    dateLabel: formatReviewDate(review.createdAt),
    timeLabel: formatReviewRelativeTime(review.createdAt),
    createdAt: review.createdAt || null,
  };
};

export const fetchAdminReviews = async ({ page = 1, limit = 10, serviceId } = {}) => {
  const params = { page, limit };
  if (serviceId) {
    params.serviceId = serviceId;
  }

  const { data, error } = await httpMethods.get(API_ENDPOINTS.REVIEWS.ADMIN_LIST, {
    params,
  });

  if (error) {
    return {
      reviews: [],
      total: 0,
      pendingCount: 0,
      page,
      limit,
      ratingSummary: buildRatingSummaryFromStats(null),
      ratingDistribution: buildRatingDistributionFromStats(null),
      error,
    };
  }

  const reviews = (Array.isArray(data?.reviews) ? data.reviews : [])
    .map(mapApiReview)
    .filter(Boolean);

  return {
    reviews,
    total: Number(data?.total) || 0,
    pendingCount: Number(data?.pendingCount) || 0,
    page: Number(data?.page) || page,
    limit: Number(data?.limit) || limit,
    ratingSummary: buildRatingSummaryFromStats(data?.summary),
    ratingDistribution: buildRatingDistributionFromStats(data?.summary?.distribution),
    error: null,
  };
};

export const fetchServiceReviews = async ({ serviceId, page = 1, limit = 20 } = {}) => {
  const params = { page, limit };
  if (serviceId) {
    params.serviceId = serviceId;
  }

  const { data, error } = await httpMethods.get(API_ENDPOINTS.REVIEWS.LIST, {
    params,
  });

  if (error) {
    return {
      reviews: [],
      total: 0,
      page,
      limit,
      ratingSummary: buildRatingSummaryFromStats(null),
      ratingDistribution: buildRatingDistributionFromStats(null),
      error,
    };
  }

  const reviews = (Array.isArray(data?.reviews) ? data.reviews : [])
    .map(mapApiReview)
    .filter(Boolean);

  return {
    reviews,
    total: Number(data?.total) || 0,
    page: Number(data?.page) || page,
    limit: Number(data?.limit) || limit,
    ratingSummary: buildRatingSummaryFromStats(data?.summary),
    ratingDistribution: buildRatingDistributionFromStats(data?.summary?.distribution),
    error: null,
  };
};

export const createOrderReview = async ({ bookingId, rating, comment = '' } = {}) => {
  if (!bookingId) {
    return { review: null, error: { message: 'Missing order id' } };
  }

  const { data, error } = await httpMethods.post(API_ENDPOINTS.REVIEWS.LIST, {
    bookingId,
    rating: Number(rating),
    comment: String(comment || '').trim(),
  });

  if (error) {
    return { review: null, error };
  }

  return {
    review: mapApiReview(data?.review ?? null),
    error: null,
  };
};

export const deleteAdminReview = async (reviewId) => {
  if (!reviewId) {
    return { success: false, error: { message: 'Missing review id' } };
  }

  const { error } = await httpMethods.delete(API_ENDPOINTS.REVIEWS.BY_ID(reviewId));

  if (error) {
    return { success: false, error };
  }

  return { success: true, error: null };
};
