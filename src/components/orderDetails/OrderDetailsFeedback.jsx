import React, { memo, useCallback, useState } from 'react';
import { Star } from 'lucide-react';
import {
  ORDER_DETAILS_FEEDBACK_CARD_CLASS,
  ORDER_DETAILS_FEEDBACK_DONE_CLASS,
  ORDER_DETAILS_FEEDBACK_FIELD_CLASS,
  ORDER_DETAILS_FEEDBACK_LABEL_CLASS,
  ORDER_DETAILS_FEEDBACK_SECTION_CLASS,
  ORDER_DETAILS_FEEDBACK_STAR_ACTIVE_CLASS,
  ORDER_DETAILS_FEEDBACK_STAR_BUTTON_CLASS,
  ORDER_DETAILS_FEEDBACK_STAR_COUNT,
  ORDER_DETAILS_FEEDBACK_STAR_IDLE_CLASS,
  ORDER_DETAILS_FEEDBACK_STAR_SIZE,
  ORDER_DETAILS_FEEDBACK_STARS_CLASS,
  ORDER_DETAILS_FEEDBACK_SUBMIT_CLASS,
  ORDER_DETAILS_FEEDBACK_SUBTITLE_CLASS,
  ORDER_DETAILS_FEEDBACK_TEXTAREA_CLASS,
  ORDER_DETAILS_FEEDBACK_TITLE_CLASS,
} from './orderDetailsData';

const OrderDetailsFeedback = memo(({ orderId, copy, existingReview = null, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReview, setSubmittedReview] = useState(null);
  const reviewFieldId = `order-details-feedback-review-${orderId}`;
  const activeReview = existingReview || submittedReview;

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      if (activeReview || isSubmitting) {
        return;
      }

      const trimmedReview = review.trim();
      setIsSubmitting(true);
      const didSubmit = await onSubmit?.({ rating, review: trimmedReview });
      setIsSubmitting(false);

      if (didSubmit === false) {
        return;
      }

      setSubmittedReview({
        rating,
        comment: trimmedReview,
      });
    },
    [activeReview, isSubmitting, onSubmit, rating, review],
  );

  if (activeReview) {
    const activeRating = Number(activeReview.rating) || 0;
    const activeComment = String(activeReview.comment || '').trim();

    return (
      <section className={ORDER_DETAILS_FEEDBACK_CARD_CLASS} aria-live="polite">
        <div className={ORDER_DETAILS_FEEDBACK_SECTION_CLASS}>
          <div>
            <p className={ORDER_DETAILS_FEEDBACK_DONE_CLASS}>{copy.submitted}</p>
            <p className={ORDER_DETAILS_FEEDBACK_SUBTITLE_CLASS}>{copy.submittedSubtitle}</p>
          </div>
          <div
            className={ORDER_DETAILS_FEEDBACK_STARS_CLASS}
            aria-label={copy.starLabel(activeRating)}
          >
            {Array.from({ length: ORDER_DETAILS_FEEDBACK_STAR_COUNT }, (_, index) => {
              const value = index + 1;
              const isActive = value <= activeRating;

              return (
                <span
                  key={value}
                  className={
                    isActive
                      ? ORDER_DETAILS_FEEDBACK_STAR_ACTIVE_CLASS
                      : ORDER_DETAILS_FEEDBACK_STAR_IDLE_CLASS
                  }
                >
                  <Star
                    size={ORDER_DETAILS_FEEDBACK_STAR_SIZE}
                    fill="currentColor"
                    strokeWidth={isActive ? 0 : 1.5}
                    aria-hidden="true"
                  />
                </span>
              );
            })}
          </div>
          {activeComment ? (
            <p className="text-sm leading-6 text-[#314158]">{activeComment}</p>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className={ORDER_DETAILS_FEEDBACK_CARD_CLASS} aria-label={copy.title}>
      <form className={ORDER_DETAILS_FEEDBACK_SECTION_CLASS} onSubmit={handleSubmit} noValidate>
        <div>
          <h2 className={ORDER_DETAILS_FEEDBACK_TITLE_CLASS}>{copy.title}</h2>
          <p className={ORDER_DETAILS_FEEDBACK_SUBTITLE_CLASS}>{copy.subtitle}</p>
        </div>

        <div className={ORDER_DETAILS_FEEDBACK_FIELD_CLASS}>
          <p className={ORDER_DETAILS_FEEDBACK_LABEL_CLASS}>{copy.rateLabel}</p>
          <div
            className={ORDER_DETAILS_FEEDBACK_STARS_CLASS}
            role="group"
            aria-label={copy.rateLabel}
          >
            {Array.from({ length: ORDER_DETAILS_FEEDBACK_STAR_COUNT }, (_, index) => {
              const value = index + 1;
              const isActive = value <= rating;

              return (
                <button
                  key={value}
                  type="button"
                  disabled={isSubmitting}
                  aria-label={copy.starLabel(value)}
                  aria-pressed={isActive}
                  className={`${ORDER_DETAILS_FEEDBACK_STAR_BUTTON_CLASS} ${
                    isActive
                      ? ORDER_DETAILS_FEEDBACK_STAR_ACTIVE_CLASS
                      : ORDER_DETAILS_FEEDBACK_STAR_IDLE_CLASS
                  }`}
                  onClick={() => setRating(value)}
                >
                  <Star
                    size={ORDER_DETAILS_FEEDBACK_STAR_SIZE}
                    fill="currentColor"
                    strokeWidth={isActive ? 0 : 1.5}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className={ORDER_DETAILS_FEEDBACK_FIELD_CLASS}>
          <label htmlFor={reviewFieldId} className={ORDER_DETAILS_FEEDBACK_LABEL_CLASS}>
            {copy.reviewLabel}
          </label>
          <textarea
            id={reviewFieldId}
            name="review"
            value={review}
            disabled={isSubmitting}
            placeholder={copy.reviewPlaceholder}
            onChange={(event) => setReview(event.target.value)}
            className={ORDER_DETAILS_FEEDBACK_TEXTAREA_CLASS}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className={`${ORDER_DETAILS_FEEDBACK_SUBMIT_CLASS} disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {isSubmitting ? copy.submitting : copy.submit}
        </button>
      </form>
    </section>
  );
});

OrderDetailsFeedback.displayName = 'OrderDetailsFeedback';

export default OrderDetailsFeedback;
