import AdminPagination from '../shared/AdminPagination';
import { REVIEWS_COPY } from './reviewsCopy';
import { REVIEWS_PAGE_CLASS } from './reviewsData';
import ReviewsDeleteModal from './ReviewsDeleteModal';
import ReviewsFeedbackList from './ReviewsFeedbackList';
import ReviewsHeader from './ReviewsHeader';
import ReviewsRatingSummary from './ReviewsRatingSummary';

const ReviewsView = ({
  copy = REVIEWS_COPY,
  moderationSubtitle,
  ratingSummary,
  ratingDistribution,
  reviews,
  pagination,
  deleteReviewerName = '',
  isDeleteModalOpen = false,
  isDeleting = false,
  isLoading = false,
  onDeleteReview,
  onCloseDeleteModal,
  onConfirmDeleteReview,
}) => (
  <div className={REVIEWS_PAGE_CLASS}>
    <ReviewsHeader title={copy.title} subtitle={moderationSubtitle} />
    <ReviewsRatingSummary
      copy={copy}
      ratingSummary={ratingSummary}
      ratingDistribution={ratingDistribution}
      isLoading={isLoading}
    />
    <ReviewsFeedbackList
      copy={copy}
      reviews={reviews}
      isLoading={isLoading}
      onDeleteReview={onDeleteReview}
    />

    {!isLoading && pagination?.isVisible ? (
      <AdminPagination
        copy={copy}
        {...pagination}
        regionLabel={copy.pagination.regionLabel}
        testId="reviews-pagination"
      />
    ) : null}

    {isDeleteModalOpen ? (
      <ReviewsDeleteModal
        copy={copy}
        reviewerName={deleteReviewerName}
        isDeleting={isDeleting}
        onClose={onCloseDeleteModal}
        onConfirm={onConfirmDeleteReview}
      />
    ) : null}
  </div>
);

export default ReviewsView;
