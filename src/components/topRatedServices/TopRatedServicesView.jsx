import React, { memo } from 'react';
import { X } from 'lucide-react';
import { buildServiceDetailsRoute } from '../../config';
import ServiceCard from '../home/ServiceCard';
import TopRatedServicesPagination from './TopRatedServicesPagination';
import { TOP_RATED_SERVICES_CONTENT } from './topRatedServicesCopy';
import {
  TOP_RATED_EMPTY_CLASS,
  TOP_RATED_GRID_CLASS,
  TOP_RATED_HEADER_CLASS,
  TOP_RATED_PAGINATION_WRAP_CLASS,
  TOP_RATED_SUBTITLE_CLASS,
  TOP_RATED_TITLE_CLASS,
} from './topRatedServicesData';

const TopRatedServicesHeader = memo(({ copy, searchQuery, totalMatches, onClearSearch }) => (
  <div className={TOP_RATED_HEADER_CLASS}>
    <div>
      <h1 className={TOP_RATED_TITLE_CLASS}>
        {searchQuery ? `Search results for "${searchQuery}"` : copy.title}
      </h1>
      <p className={TOP_RATED_SUBTITLE_CLASS}>
        {searchQuery
          ? `${totalMatches} ${totalMatches === 1 ? 'service' : 'services'} found`
          : copy.subtitle}
      </p>
    </div>
    {searchQuery && onClearSearch ? (
      <button
        type="button"
        onClick={onClearSearch}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:border-brand-orange hover:text-brand-orange"
      >
        <X size={14} aria-hidden="true" />
        Clear search
      </button>
    ) : null}
  </div>
));

TopRatedServicesHeader.displayName = 'TopRatedServicesHeader';

const TopRatedServicesGrid = memo(({ services, emptyState, onAddService }) => {
  if (services.length === 0) {
    return <p className={TOP_RATED_EMPTY_CLASS}>{emptyState}</p>;
  }

  return (
    <div className={TOP_RATED_GRID_CLASS}>
      {services.map((service) => (
        <ServiceCard
          key={service.id}
          service={service}
          onAdd={onAddService}
          detailsPath={buildServiceDetailsRoute(service.id, service.category)}
        />
      ))}
    </div>
  );
});

TopRatedServicesGrid.displayName = 'TopRatedServicesGrid';

const TopRatedServicesView = memo(
  ({
    copy = TOP_RATED_SERVICES_CONTENT,
    services,
    isLoading = false,
    searchQuery = '',
    totalMatches = 0,
    onClearSearch,
    pageIndex,
    pageCount,
    onAddService,
    onPreviousPage,
    onNextPage,
    onSelectPage,
  }) => (
    <section aria-label={copy.title}>
      <TopRatedServicesHeader
        copy={copy}
        searchQuery={searchQuery}
        totalMatches={totalMatches}
        onClearSearch={onClearSearch}
      />
      {isLoading ? (
        <p className={TOP_RATED_EMPTY_CLASS}>{copy.loading}</p>
      ) : (
        <TopRatedServicesGrid
          services={services}
          emptyState={copy.noResults}
          onAddService={onAddService}
        />
      )}
      {pageCount > 1 ? (
        <div className={TOP_RATED_PAGINATION_WRAP_CLASS}>
          <TopRatedServicesPagination
            pageIndex={pageIndex}
            pageCount={pageCount}
            labels={copy.pagination}
            onPrevious={onPreviousPage}
            onNext={onNextPage}
            onSelectPage={onSelectPage}
          />
        </div>
      ) : null}
    </section>
  ),
);

TopRatedServicesView.displayName = 'TopRatedServicesView';

export default TopRatedServicesView;
