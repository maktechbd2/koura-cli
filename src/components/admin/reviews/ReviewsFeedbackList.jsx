import { memo } from 'react';
import {
  REVIEWS_EMPTY_CLASS,
  REVIEWS_FEEDBACK_DIVIDER_CLASS,
  REVIEWS_FEEDBACK_LIST_CLASS,
  REVIEWS_FEEDBACK_SECTION_CLASS,
  REVIEWS_FEEDBACK_TITLE_CLASS,
} from './reviewsData';
import ReviewsFeedbackItem from './ReviewsFeedbackItem';

const SKELETON_ROW_COUNT = 3;

const ReviewsFeedbackSkeleton = () => (
  <div className={REVIEWS_FEEDBACK_LIST_CLASS} aria-busy="true">
    {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
      <div key={index} className="min-w-0 animate-pulse">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="size-12 shrink-0 rounded-full bg-[#e5e7eb]" />
            <div className="flex flex-col gap-2">
              <div className="h-4 w-48 rounded bg-[#e5e7eb]" />
              <div className="h-3.5 w-36 rounded bg-[#f1f5f9]" />
            </div>
          </div>
          <div className="h-9 w-20 rounded-lg bg-[#e5e7eb]" />
        </div>
        <div className="mt-3 h-4 w-5/6 rounded bg-[#f1f5f9]" />
        {index < SKELETON_ROW_COUNT - 1 ? (
          <hr className={`${REVIEWS_FEEDBACK_DIVIDER_CLASS} mt-5`} />
        ) : null}
      </div>
    ))}
  </div>
);

const ReviewsFeedbackList = memo(({ copy, reviews, isLoading = false, onDeleteReview }) => (
  <section className={REVIEWS_FEEDBACK_SECTION_CLASS}>
    <h2 className={REVIEWS_FEEDBACK_TITLE_CLASS}>{copy.feedback.title}</h2>
    {isLoading ? (
      <ReviewsFeedbackSkeleton />
    ) : reviews.length === 0 ? (
      <p className={REVIEWS_EMPTY_CLASS}>{copy.feedback.empty}</p>
    ) : (
      <div className={REVIEWS_FEEDBACK_LIST_CLASS}>
        {reviews.map((review, reviewIndex) => (
          <div key={review.id} className="min-w-0">
            <ReviewsFeedbackItem
              review={review}
              copy={copy}
              onDeleteReview={onDeleteReview}
            />
            {reviewIndex < reviews.length - 1 ? (
              <hr className={`${REVIEWS_FEEDBACK_DIVIDER_CLASS} mt-5`} />
            ) : null}
          </div>
        ))}
      </div>
    )}
  </section>
));

ReviewsFeedbackList.displayName = 'ReviewsFeedbackList';

export default ReviewsFeedbackList;
