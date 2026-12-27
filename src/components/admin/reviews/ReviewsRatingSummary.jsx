import { memo } from 'react';
import {
  REVIEWS_DISTRIBUTION_FILL_CLASS,
  REVIEWS_DISTRIBUTION_LABEL_CLASS,
  REVIEWS_DISTRIBUTION_LIST_CLASS,
  REVIEWS_DISTRIBUTION_ROW_CLASS,
  REVIEWS_DISTRIBUTION_STAR_SIZE_PX,
  REVIEWS_DISTRIBUTION_TRACK_CLASS,
  REVIEWS_RATING_LABEL_CLASS,
  REVIEWS_RATING_SCORE_CLASS,
  REVIEWS_RATING_SECTION_CLASS,
  REVIEWS_RATING_SUMMARY_CLASS,
  REVIEWS_SUMMARY_STAR_SIZE_PX,
} from './reviewsData';
import ReviewsStarRow from './ReviewsStarRow';

const ReviewsDistributionRow = memo(({ row }) => (
  <div className={REVIEWS_DISTRIBUTION_ROW_CLASS}>
    <ReviewsStarRow filledCount={row.stars} size={REVIEWS_DISTRIBUTION_STAR_SIZE_PX} />
    <div className={REVIEWS_DISTRIBUTION_TRACK_CLASS}>
      <div
        className={REVIEWS_DISTRIBUTION_FILL_CLASS}
        style={{ width: `${Math.min(100, Math.max(0, Number(row.percent) || 0))}%` }}
      />
    </div>
    <p className={REVIEWS_DISTRIBUTION_LABEL_CLASS}>
      <span className="font-medium text-[#191c1f]">{row.percent}%</span>
      <span className="font-normal text-[#77878f]"> {row.countLabel}</span>
    </p>
  </div>
));

ReviewsDistributionRow.displayName = 'ReviewsDistributionRow';

const ReviewsRatingSummarySkeleton = ({ regionLabel }) => (
  <section
    role="region"
    aria-label={regionLabel}
    aria-busy="true"
    className={`${REVIEWS_RATING_SECTION_CLASS} animate-pulse`}
  >
    <div className={`${REVIEWS_RATING_SUMMARY_CLASS} min-h-[168px] min-[1440px]:w-[296px]`}>
      <div className="h-12 w-24 rounded bg-[#ece3b6]" />
      <div className="h-5 w-32 rounded bg-[#ece3b6]" />
      <div className="h-4 w-40 rounded bg-[#ece3b6]" />
    </div>
    <div className={REVIEWS_DISTRIBUTION_LIST_CLASS}>
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className={REVIEWS_DISTRIBUTION_ROW_CLASS}>
          <div className="h-4 w-24 rounded bg-[#e5e7eb]" />
          <div className="h-1.5 flex-1 rounded-full bg-[#e5e7eb] min-[1440px]:max-w-[424px]" />
          <div className="h-4 w-16 rounded bg-[#e5e7eb]" />
        </div>
      ))}
    </div>
  </section>
);

const ReviewsRatingSummary = memo(
  ({ copy, ratingSummary, ratingDistribution, isLoading = false }) => {
    if (isLoading) {
      return <ReviewsRatingSummarySkeleton regionLabel={copy.rating.regionLabel} />;
    }

    return (
      <section
        role="region"
        aria-label={copy.rating.regionLabel}
        className={REVIEWS_RATING_SECTION_CLASS}
      >
        <div className={REVIEWS_RATING_SUMMARY_CLASS}>
          <p className={REVIEWS_RATING_SCORE_CLASS}>
            {Number(ratingSummary.score || 0).toFixed(1)}
          </p>
          <ReviewsStarRow
            filledCount={ratingSummary.filledStars}
            size={REVIEWS_SUMMARY_STAR_SIZE_PX}
            hasHalfStar={ratingSummary.hasHalfStar}
          />
          <p className={REVIEWS_RATING_LABEL_CLASS}>
            <span className="font-medium text-[#191c1f]">{copy.rating.customerRatingLabel} </span>
            <span className="font-normal text-[#475156]">{ratingSummary.totalLabel}</span>
          </p>
        </div>

        <div
          role="list"
          aria-label={copy.rating.distributionLabel}
          className={REVIEWS_DISTRIBUTION_LIST_CLASS}
        >
          {ratingDistribution.map((row) => (
            <div key={row.id} role="listitem">
              <ReviewsDistributionRow row={row} />
            </div>
          ))}
        </div>
      </section>
    );
  },
);

ReviewsRatingSummary.displayName = 'ReviewsRatingSummary';

export default ReviewsRatingSummary;
