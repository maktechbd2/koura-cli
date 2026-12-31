import { useRef } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import {
  BOOKINGS_FILTER_SELECT_CLASS,
  BOOKINGS_FILTER_WRAP_CLASS,
  BOOKINGS_FILTERS_CLASS,
  BOOKINGS_HEADER_CLASS,
  BOOKINGS_SEARCH_CLEAR_CLASS,
  BOOKINGS_SEARCH_INPUT_CLASS,
  BOOKINGS_SEARCH_WRAP_CLASS,
  BOOKINGS_SUBTITLE_CLASS,
  BOOKINGS_TITLE_CLASS,
} from './bookingsData';

const BookingsHeader = ({
  title,
  summarySubtitle,
  statusOptions,
  selectedStatusId,
  statusFilterLabel,
  onStatusFilterChange,
  searchCopy,
  searchQuery,
  onSearchChange,
}) => {
  const searchInputRef = useRef(null);

  const handleClearSearch = () => {
    onSearchChange('');
    searchInputRef.current?.focus();
  };

  return (
    <header className={BOOKINGS_HEADER_CLASS}>
      <div className="min-w-0 flex flex-col gap-1">
        <h1 className={BOOKINGS_TITLE_CLASS}>{title}</h1>
        <p className={BOOKINGS_SUBTITLE_CLASS}>{summarySubtitle}</p>
      </div>
      <div className={BOOKINGS_FILTERS_CLASS}>
        <div className={BOOKINGS_SEARCH_WRAP_CLASS} role="search">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-2.5 min-[768px]:left-3 -translate-y-1/2 text-[#6b7280]"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id="bookings-order-search"
            type="text"
            autoComplete="off"
            spellCheck={false}
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && searchQuery) {
                onSearchChange('');
              }
            }}
            placeholder={searchCopy.placeholder}
            aria-label={searchCopy.label}
            className={`${BOOKINGS_SEARCH_INPUT_CLASS} ${searchQuery ? 'pr-9' : 'pr-2'}`}
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label={searchCopy.clearLabel}
              className={BOOKINGS_SEARCH_CLEAR_CLASS}
            >
              <X size={16} aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <div className={BOOKINGS_FILTER_WRAP_CLASS}>
          <select
            id="bookings-status-filter"
            value={selectedStatusId}
            onChange={onStatusFilterChange}
            aria-label={statusFilterLabel}
            className={BOOKINGS_FILTER_SELECT_CLASS}
          >
            {statusOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute top-1/2 right-2.5 min-[768px]:right-3 -translate-y-1/2 text-[#4a5154]"
            aria-hidden="true"
          />
        </div>
      </div>
    </header>
  );
};

export default BookingsHeader;
