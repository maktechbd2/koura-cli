import OverviewPanelCard from './OverviewPanelCard';
import ReviewListItem from './ReviewListItem';

const RecentReviewsSkeleton = () => (
  <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading recent reviews">
    {Array.from({ length: 3 }, (_, index) => (
      <div
        key={index}
        className="flex gap-3 border-b border-[rgba(236,236,236,0.5)] pb-4 last:border-b-0 last:pb-0"
      >
        <span className="size-9 shrink-0 animate-pulse rounded-full bg-gray-100" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="h-4 w-28 animate-pulse rounded bg-gray-100" />
            <span className="h-3.5 w-20 animate-pulse rounded bg-gray-100" />
          </div>
          <span className="h-3.5 w-3/4 animate-pulse rounded bg-gray-100" />
        </div>
      </div>
    ))}
  </div>
);

const RecentReviewsCard = ({ title, viewAllLabel, reviews, onViewAll, isLoading = false }) => (
  <OverviewPanelCard title={title} actionLabel={viewAllLabel} onAction={onViewAll}>
    {isLoading ? (
      <RecentReviewsSkeleton />
    ) : reviews.length === 0 ? (
      <p className="py-4 text-center text-sm text-[#6b7280]">No customer reviews yet.</p>
    ) : (
      <div className="flex flex-col gap-4">
        {reviews.map((review) => (
          <ReviewListItem key={review.id} review={review} />
        ))}
      </div>
    )}
  </OverviewPanelCard>
);

export default RecentReviewsCard;
