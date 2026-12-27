import React, { memo, useCallback, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import useAddService from '../../hooks/useAddService';
import useLandingSearch from '../../hooks/useLandingSearch';
import usePublicServices from '../../hooks/usePublicServices';
import useScrollToTop from '../../hooks/useScrollToTop';
import useTopRatedServices from '../../hooks/useTopRatedServices';
import LandingFooter from '../home/LandingFooter';
import LandingHeader from '../home/LandingHeader';
import TopRatedServicesView from './TopRatedServicesView';
import { TOP_RATED_SERVICES_CONTENT } from './topRatedServicesCopy';
import {
  TOP_RATED_MAIN_CLASS,
  TOP_RATED_PAGE_CLASS,
  TOP_RATED_PAGE_SIZE,
} from './topRatedServicesData';

const TopRatedServicesContent = memo(() => {
  useScrollToTop();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';

  const { services: catalogServices, isLoading } = usePublicServices();
  const topRatedServices = useMemo(
    () =>
      [...catalogServices].sort(
        (left, right) =>
          (Number.parseFloat(right.rating) || 0) - (Number.parseFloat(left.rating) || 0),
      ),
    [catalogServices],
  );

  const {
    filteredServices,
    searchValue,
    submittedQuery,
    handleSearchChange,
    handleSearchSubmit,
    clearSearch,
  } = useLandingSearch(topRatedServices, { initialQuery: urlQuery });

  const catalog = useTopRatedServices(filteredServices, TOP_RATED_PAGE_SIZE);
  const { showPage } = catalog;
  const handleAddService = useAddService();

  useEffect(() => {
    showPage(0);
  }, [showPage, submittedQuery]);

  const handleClearSearch = useCallback(() => {
    clearSearch();
    if (searchParams.has('q')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('q');
      setSearchParams(nextParams, { replace: true });
    }
  }, [clearSearch, searchParams, setSearchParams]);

  return (
    <div className={TOP_RATED_PAGE_CLASS}>
      <LandingHeader
        searchValue={searchValue}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
      />
      <main className={TOP_RATED_MAIN_CLASS}>
        <TopRatedServicesView
          copy={TOP_RATED_SERVICES_CONTENT}
          isLoading={isLoading}
          searchQuery={urlQuery.trim() || submittedQuery}
          totalMatches={filteredServices.length}
          onClearSearch={handleClearSearch}
          services={catalog.visibleServices}
          pageIndex={catalog.pageIndex}
          pageCount={catalog.pageCount}
          onAddService={handleAddService}
          onPreviousPage={catalog.showPreviousPage}
          onNextPage={catalog.showNextPage}
          onSelectPage={catalog.showPage}
        />
      </main>
      <LandingFooter />
    </div>
  );
});

TopRatedServicesContent.displayName = 'TopRatedServicesContent';

export default TopRatedServicesContent;
