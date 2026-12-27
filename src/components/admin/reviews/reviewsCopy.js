export const REVIEWS_COPY = {
  title: 'Review Management',
  loadingSubtitle: 'Loading reviews...',
  rating: {
    regionLabel: 'Customer rating summary',
    customerRatingLabel: 'Customer Rating',
    distributionLabel: 'Rating distribution',
  },
  feedback: {
    title: 'Customer Feedback',
    empty: 'No customer reviews yet.',
    metaSeparator: '•',
    deleteLabel: (name) => `Delete review by ${name}`,
  },
  pagination: {
    previous: 'Prev',
    next: 'Next',
    ellipsis: '...',
    pageLabel: (page) => `Go to page ${page}`,
    regionLabel: 'Customer feedback pagination',
  },
  deleteModal: {
    regionLabel: 'Delete review',
    title: 'Delete Review',
    description: (reviewerName) =>
      `Are you sure you want to delete the review by "${reviewerName}"? This action cannot be undone.`,
    closeLabel: 'Close delete confirmation',
    cancel: 'Cancel',
    confirm: 'Delete',
    deleting: 'Deleting...',
  },
  toasts: {
    deleted: 'Review deleted.',
    deleteFailed: 'Failed to delete review.',
    loadFailed: 'Failed to load reviews.',
  },
};

export const getModerationSubtitleText = (pendingCount, totalCount = 0) => {
  if (pendingCount > 0) {
    return `${pendingCount} ${pendingCount === 1 ? 'review' : 'reviews'} awaiting moderation`;
  }

  return `${totalCount} customer ${totalCount === 1 ? 'review' : 'reviews'}`;
};
