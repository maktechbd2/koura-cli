import OverviewPanelCard from './OverviewPanelCard';
import MessageListItem from './MessageListItem';

const RecentMessagesSkeleton = () => (
  <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading recent messages">
    {Array.from({ length: 3 }, (_, index) => (
      <div
        key={index}
        className="flex gap-3 border-b border-[rgba(236,236,236,0.5)] pb-4 last:border-b-0 last:pb-0"
      >
        <span className="size-9 shrink-0 animate-pulse rounded-full bg-gray-100" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="h-4 w-32 animate-pulse rounded bg-gray-100" />
            <span className="h-3 w-14 animate-pulse rounded bg-gray-100" />
          </div>
          <span className="h-3.5 w-4/5 animate-pulse rounded bg-gray-100" />
        </div>
      </div>
    ))}
  </div>
);

const RecentMessagesCard = ({ title, viewAllLabel, messages, onViewAll, isLoading = false }) => (
  <OverviewPanelCard title={title} actionLabel={viewAllLabel} onAction={onViewAll}>
    {isLoading ? (
      <RecentMessagesSkeleton />
    ) : messages.length === 0 ? (
      <p className="py-4 text-center text-sm text-[#6b7280]">No customer messages yet.</p>
    ) : (
      <div className="flex flex-col gap-4">
        {messages.map((message) => (
          <MessageListItem key={message.id} message={message} />
        ))}
      </div>
    )}
  </OverviewPanelCard>
);

export default RecentMessagesCard;
