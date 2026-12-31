import {
  BOOKINGS_TABLE_CARD_CLASS,
  BOOKINGS_TABLE_CLASS,
  BOOKINGS_TABLE_COLUMN_COUNT,
  BOOKINGS_TABLE_COLUMN_WIDTHS,
  BOOKINGS_EMPTY_ROW_CLASS,
  BOOKINGS_TABLE_ACTION_HEAD_CELL_CLASS,
  BOOKINGS_TABLE_STATUS_HEAD_CELL_CLASS,
  BOOKINGS_TABLE_STATUS_OFFSET_CLASS,
  BOOKINGS_TABLE_PREFERRED_CONTACT_HEAD_CELL_CLASS,
  BOOKINGS_TABLE_HEAD_CELL_CLASS,
  BOOKINGS_TABLE_HEAD_CLASS,
  BOOKINGS_TABLE_SCROLL_CLASS,
} from './bookingsData';
import BookingsCards from './BookingsCards';
import BookingsPagination from './BookingsPagination';
import BookingsTableRow from './BookingsTableRow';
import useBookingsCompactLayout from './useBookingsCompactLayout';

const BOOKINGS_SKELETON_ROWS = [0, 1, 2, 3, 4];

const BookingsTable = ({
  copy,
  emptyMessage = copy.emptyResults,
  bookings,
  isLoading,
  openActionMenuId,
  pagination,
  onToggleActionMenu,
  onCloseActionMenu,
  onSeeDetails,
  onChatWithCustomer,
  onStatusChange,
}) => {
  const isCompactLayout = useBookingsCompactLayout();

  return (
    <section
      className={BOOKINGS_TABLE_CARD_CLASS}
      data-testid="bookings-table-card"
      aria-label={copy.tableLabel}
    >
      {isCompactLayout ? (
        <BookingsCards
          copy={copy}
          emptyMessage={emptyMessage}
          bookings={bookings}
          isLoading={isLoading}
          openActionMenuId={openActionMenuId}
          onToggleActionMenu={onToggleActionMenu}
          onCloseActionMenu={onCloseActionMenu}
          onSeeDetails={onSeeDetails}
          onChatWithCustomer={onChatWithCustomer}
          onStatusChange={onStatusChange}
        />
      ) : (
        <div data-testid="bookings-table-scroll" className={BOOKINGS_TABLE_SCROLL_CLASS}>
          <table className={BOOKINGS_TABLE_CLASS} aria-label={copy.tableLabel}>
            <colgroup>
              {BOOKINGS_TABLE_COLUMN_WIDTHS.map((width, index) => (
                <col key={index} style={{ width }} />
              ))}
            </colgroup>
            <thead className={BOOKINGS_TABLE_HEAD_CLASS}>
              <tr>
                {Object.values(copy.columns).map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className={
                      column === copy.columns.action
                        ? BOOKINGS_TABLE_ACTION_HEAD_CELL_CLASS
                        : column === copy.columns.status
                          ? BOOKINGS_TABLE_STATUS_HEAD_CELL_CLASS
                          : column === copy.columns.preferredContact
                            ? BOOKINGS_TABLE_PREFERRED_CONTACT_HEAD_CELL_CLASS
                            : BOOKINGS_TABLE_HEAD_CELL_CLASS
                    }
                  >
                    {column === copy.columns.status ? (
                      <span className={BOOKINGS_TABLE_STATUS_OFFSET_CLASS}>{column}</span>
                    ) : (
                      column
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                BOOKINGS_SKELETON_ROWS.map((rowIndex) => (
                  <tr key={rowIndex} className="border-b border-[#e4e4e4]" aria-hidden="true">
                    {BOOKINGS_TABLE_COLUMN_WIDTHS.map((_, colIndex) => (
                      <td key={colIndex} className="px-2 py-5 min-[768px]:py-6">
                        <div className="h-4 w-3/4 animate-pulse rounded bg-[#eef2f6]" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={BOOKINGS_TABLE_COLUMN_COUNT} className={BOOKINGS_EMPTY_ROW_CLASS}>
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                bookings.map((booking) => (
                  <BookingsTableRow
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
            </tbody>
          </table>
        </div>
      )}
      <BookingsPagination copy={copy} {...pagination} />
    </section>
  );
};

export default BookingsTable;
