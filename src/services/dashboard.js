import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';

const extractErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const toNumber = (value) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
};

const formatCurrencyStat = (value) => {
  const amount = toNumber(value);
  const hasCents = !Number.isInteger(amount);
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  })}`;
};

const formatCurrencyTooltip = (value) =>
  `$${toNumber(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatMessageTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isSameDay) {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
};

export const buildEmptyOverviewStats = () => [
  {
    id: 'total-revenue',
    label: 'Total Revenue',
    value: '$0',
    iconVariant: 'orange',
  },
  {
    id: 'todays-revenue',
    label: "Today's Revenue",
    value: '$0',
    iconVariant: 'green',
  },
  {
    id: 'pending-orders',
    label: 'Pending Orders',
    value: '0',
    iconVariant: 'amber',
  },
  {
    id: 'active-customers',
    label: 'Active Customers',
    value: '0',
    iconVariant: 'blue',
  },
];

const mapStats = (rawStats = {}) => [
  {
    id: 'total-revenue',
    label: 'Total Revenue',
    value: formatCurrencyStat(rawStats.totalRevenue),
    iconVariant: 'orange',
  },
  {
    id: 'todays-revenue',
    label: "Today's Revenue",
    value: formatCurrencyStat(rawStats.todaysRevenue),
    iconVariant: 'green',
  },
  {
    id: 'pending-orders',
    label: 'Pending Orders',
    value: toNumber(rawStats.pendingOrders).toLocaleString('en-US'),
    iconVariant: 'amber',
  },
  {
    id: 'active-customers',
    label: 'Active Customers',
    value: toNumber(rawStats.activeCustomers).toLocaleString('en-US'),
    iconVariant: 'blue',
  },
];

const mapRevenueMonths = (rawMonths) => {
  if (!Array.isArray(rawMonths)) return [];
  return rawMonths.map((entry) => {
    const numericValue = toNumber(entry.value);
    return {
      month: entry.month,
      value: numericValue,
      highlighted: Boolean(entry.highlighted),
      tooltipMonth: entry.tooltipMonth,
      tooltipValue: formatCurrencyTooltip(numericValue),
    };
  });
};

const mapCategories = (rawCategories) => {
  if (!Array.isArray(rawCategories)) return [];
  return rawCategories.map((category) => ({
    id: category.id,
    name: category.name,
    value: toNumber(category.value),
    color: category.color || '#fc6f32',
  }));
};

const mapReviews = (rawReviews) => {
  if (!Array.isArray(rawReviews)) return [];
  return rawReviews.map((review) => {
    const name = review.name || 'Customer';
    return {
      id: review.id,
      name,
      initial: review.initial || name.charAt(0).toUpperCase(),
      rating: toNumber(review.rating),
      comment: review.comment || '',
    };
  });
};

const mapMessages = (rawMessages) => {
  if (!Array.isArray(rawMessages)) return [];
  return rawMessages.map((msg) => {
    const name = msg.name || 'Customer';
    return {
      id: msg.id,
      conversationId: msg.conversationId,
      name,
      initial: msg.initial || name.charAt(0).toUpperCase(),
      message: msg.message || '',
      time: formatMessageTime(msg.createdAt),
      isOnline: Boolean(msg.isOnline),
    };
  });
};

export const fetchAdminOverview = async ({ period = 'this-year' } = {}) => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.DASHBOARD.OVERVIEW, {
    params: { period },
  });

  if (error) {
    return {
      stats: buildEmptyOverviewStats(),
      revenueMonths: [],
      categories: [],
      reviews: [],
      messages: [],
      error: extractErrorMessage(error, 'Could not load dashboard overview.'),
    };
  }

  return {
    stats: mapStats(data?.stats),
    revenueMonths: mapRevenueMonths(data?.revenueMonths),
    categories: mapCategories(data?.categories),
    reviews: mapReviews(data?.reviews),
    messages: mapMessages(data?.messages),
    error: null,
  };
};
