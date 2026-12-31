import {
  BOOKINGS_CARD_CLASS,
  BOOKINGS_CARDS_CLASS,
  BOOKINGS_CARDS_EMPTY_CLASS,
} from './bookingsData';
import BookingsCard from './BookingsCard';

const BOOKINGS_CARD_SKELETONS = [0, 1, 2];

const BookingsCards = ({
  copy,
  emptyMessage = copy.emptyResults,
  bookings,
  isLoading,
  openActionMenuId,
  onToggleActionMenu,
  onCloseActionMenu,
  onSeeDetails,
  onChatWithCustomer,
  onStatusChange,
}) => (
  <div data-testid="bookings-cards" className={BOOKINGS_CARDS_CLASS}>
    {isLoading ? (
      BOOKINGS_CARD_SKELETONS.map((index) => (
        <div key={index} className={BOOKINGS_CARD_CLASS} aria-hidden="true">
          <div className="flex items-center justify-between border-b border-[#f0f0f0] pb-3">
            <div className="space-y-2">
              <div className="h-4 w-32 animate-pulse rounded bg-[#eef2f6]" />
              <div className="h-3.5 w-24 animate-pulse rounded bg-[#eef2f6]" />
            </div>
            <div className="size-6 animate-pulse rounded bg-[#eef2f6]" />
          </div>
          <div className="mt-3 space-y-2.5">
            <div className="h-3.5 w-full animate-pulse rounded bg-[#eef2f6]" />
            <div className="h-3.5 w-5/6 animate-pulse rounded bg-[#eef2f6]" />
            <div className="h-3.5 w-2/3 animate-pulse rounded bg-[#eef2f6]" />
          </div>
        </div>
      ))
    ) : bookings.length === 0 ? (
      <p className={BOOKINGS_CARDS_EMPTY_CLASS}>{emptyMessage}</p>
    ) : (
      bookings.map((booking) => (
        <BookingsCard
          key={booking.id}
          booking={booking}
          copy={copy}
          isActionMenuOpen={openActionMenuId === booking.id}
          onToggleActionMenu={onToggleActionMenu}
          onCloseActionMenu={onCloseActionMenu}
          onSeeDetails={onSeeDetails}
          onChatWithCustomer={onChatWithCustomer}
          onStatusChange={onStatusChange}
        />
      ))
    )}
  </div>
);

export default BookingsCards;
