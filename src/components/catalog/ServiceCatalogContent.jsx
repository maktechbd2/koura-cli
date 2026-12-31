import React, { memo, useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, SlidersHorizontal, X, SearchX } from 'lucide-react';
import { ROUTES } from '../../config';
import useLandingSearch from '../../hooks/useLandingSearch';
import usePublicCategories from '../../hooks/usePublicCategories';
import usePublicServices from '../../hooks/usePublicServices';
import useScrollToTop from '../../hooks/useScrollToTop';
import useServiceCatalog from '../../hooks/useServiceCatalog';
import { orderNamesByPreferredList } from '../../services/publicCategories';
import LandingFooter from '../home/LandingFooter';
import LandingHeader from '../home/LandingHeader';
import { CATEGORY_ITEMS } from '../home/landingData';
import CatalogSidebar from './CatalogSidebar';
import CatalogPromotion from './CatalogPromotion';
import { CATALOG_COLLECTIONS, resolveCatalogPathForSeedServices } from './catalogRegistry';
import ServiceCatalogGrid from './ServiceCatalogGrid';
import ServiceCatalogPagination from './ServiceCatalogPagination';
import '../home/homeMarketplace.css';
import './catalogStorefront.css';

const ServiceCatalogContent = memo(
  ({ services, categories, priceRanges, allCategory, pageSize, content }) => {
    useScrollToTop();
    const [filtersOpen, setFiltersOpen] = useState(false);
    const catalogPath = resolveCatalogPathForSeedServices(services);
    const catalogTitle =
      CATALOG_COLLECTIONS.find((collection) => collection.path === catalogPath)?.title ??
      '';
    const { services: apiServices, isLoading } = usePublicServices(catalogTitle);
    const { categories: publicCategories } = usePublicCategories();
    const servicesWithPosted = apiServices;
    const orderedCategories = useMemo(() => {
      const matchingCategory = publicCategories.find(
        (category) =>
          category.title === catalogTitle || category.path === catalogPath,
      );
      const preferredNames = (matchingCategory?.subCategories || []).map(
        (subCategory) => subCategory.name,
      );
      const subcategoryNames = categories.filter((category) => category !== allCategory);

      return [
        allCategory,
        ...orderNamesByPreferredList(subcategoryNames, preferredNames),
      ];
    }, [allCategory, catalogPath, catalogTitle, categories, publicCategories]);
    const {
      filteredServices,
      searchValue,
      handleSearchChange,
      handleSearchSubmit,
      submittedQuery,
      clearSearch,
    } = useLandingSearch(servicesWithPosted);
    const catalog = useServiceCatalog({
      services: filteredServices,
      allCategory,
      priceRanges,
      pageSize,
      browseAll: true,
    });
    const handleCatalogSearch = useCallback(
      (event) => {
        handleSearchSubmit(event);
        catalog.showPage(0);
      },
      [handleSearchSubmit, catalog.showPage],
    );
    const resetResults = useCallback(() => {
      catalog.clearFilters();
      clearSearch();
    }, [catalog.clearFilters, clearSearch]);
    const categoryInfo =
      CATEGORY_ITEMS.find((item) => item.path === resolveCatalogPathForSeedServices(services)) ??
      CATEGORY_ITEMS.find((item) =>
        content.hero.title.toLowerCase().includes(item.title.toLowerCase()),
      );
    const categoryName = categoryInfo?.title ?? 'Home';
    const counts = useMemo(
      () =>
        filteredServices.reduce(
          (result, service) => {
            result[service.category] = (result[service.category] ?? 0) + 1;
            return result;
          },
          { [allCategory]: filteredServices.length },
        ),
      [allCategory, filteredServices],
    );
    const activePrice = priceRanges.find((range) => range.value === catalog.selectedPriceRange);
    const hasFilters =
      catalog.selectedCategory !== allCategory ||
      catalog.selectedPriceRange !== priceRanges[0].value ||
      catalog.minimumRating > 0;
    const resultStart = catalog.resultCount ? catalog.pageIndex * pageSize + 1 : 0;
    const resultEnd = Math.min((catalog.pageIndex + 1) * pageSize, catalog.resultCount);

    return (
      <div className="home-marketplace catalog-storefront min-h-screen overflow-x-clip">
        <LandingHeader
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          onSearchSubmit={handleCatalogSearch}
        />
        <main className="catalog-main">
          <nav className="catalog-breadcrumb" aria-label="Breadcrumb">
            <Link to={ROUTES.HOME}>Home</Link>
            <ChevronRight size={12} aria-hidden="true" />
            <span>{categoryName}</span>
          </nav>
          <CatalogPromotion
            category={categoryName}
            image={categoryInfo?.image ?? servicesWithPosted[0]?.image}
            startingPrice={servicesWithPosted.reduce(
              (minimum, service) =>
                Number.isFinite(service.price) ? Math.min(minimum, service.price) : minimum,
              Infinity,
            )}
          />
          <div className="catalog-page-heading">
            <h1>{content.hero.title}</h1>
            <p>{content.hero.description}</p>
          </div>
          <nav className="catalog-category-strip" aria-label="Browse service types">
            {orderedCategories.map((category) => (
              <button
                type="button"
                key={category}
                aria-pressed={catalog.selectedCategory === category}
                onClick={() => catalog.handleCategoryChange(category)}
              >
                {category === allCategory ? 'All services' : category}
              </button>
            ))}
          </nav>
          <div className="catalog-layout">
            <aside
              className={`catalog-sidebar ${filtersOpen ? 'is-open' : ''}`}
              id="catalog-filters"
              aria-label="Service filters"
            >
              <button
                className="catalog-filter-close"
                type="button"
                onClick={() => setFiltersOpen(false)}
              >
                Close filters
                <X size={15} aria-hidden="true" />
              </button>
              <CatalogSidebar
                categories={orderedCategories}
                allCategory={allCategory}
                catalog={catalog}
                counts={counts}
              />
            </aside>
            <section
              className="catalog-results"
              id="catalog-results"
              aria-label={content.hero.title}
            >
              <div className="catalog-results-toolbar">
                <div>
                  <h2>
                    {catalog.selectedCategory === allCategory
                      ? 'All services'
                      : catalog.selectedCategory}
                  </h2>
                  <p role="status">
                    {resultStart}–{resultEnd} of {catalog.resultCount} services
                    {submittedQuery ? ` matching “${submittedQuery}”` : ''}
                  </p>
                </div>
                <div className="catalog-results-actions">
                  <button
                    type="button"
                    className="catalog-mobile-filter-button"
                    aria-expanded={filtersOpen}
                    aria-controls="catalog-filters"
                    onClick={() => setFiltersOpen((open) => !open)}
                  >
                    <SlidersHorizontal size={15} />
                    Filters
                  </button>
                  <label className="catalog-sort">
                    Sort by
                    <select
                      aria-label="Sort services"
                      value={catalog.sortOrder}
                      onChange={(event) => catalog.handleSortChange(event.target.value)}
                    >
                      <option value="recommended">Recommended</option>
                      <option value="price-low">Price: low to high</option>
                      <option value="price-high">Price: high to low</option>
                      <option value="rating">Highest rated</option>
                    </select>
                  </label>
                </div>
              </div>
              {hasFilters ? (
                <div className="catalog-active-filters">
                  {catalog.selectedCategory !== allCategory ? (
                    <button
                      type="button"
                      onClick={() => catalog.handleCategoryChange(allCategory)}
                      aria-label="Remove service type filter"
                    >
                      {catalog.selectedCategory}
                      <X size={12} />
                    </button>
                  ) : null}
                  {catalog.selectedPriceRange !== priceRanges[0].value ? (
                    <button
                      type="button"
                      onClick={() => catalog.handlePriceRangeChange(priceRanges[0].value)}
                      aria-label="Remove price filter"
                    >
                      {activePrice?.label}
                      <X size={12} />
                    </button>
                  ) : null}
                  {catalog.minimumRating > 0 ? (
                    <button
                      type="button"
                      onClick={() => catalog.handleRatingChange(0)}
                      aria-label="Remove review filter"
                    >
                      {catalog.minimumRating}+ stars
                      <X size={12} />
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="catalog-clear-link"
                    onClick={catalog.clearFilters}
                  >
                    Clear filters
                  </button>
                </div>
              ) : null}
              {isLoading ? (
                <p className="rounded-2xl bg-gray-50 p-10 text-center text-gray-500">
                  Loading services...
                </p>
              ) : catalog.resultCount ? (
                <ServiceCatalogGrid
                  services={catalog.visibleServices}
                  emptyState={content.emptyState}
                  selectedCategory={
                    catalog.selectedCategory === allCategory ? undefined : catalog.selectedCategory
                  }
                />
              ) : (
                <div className="catalog-empty">
                  <SearchX size={32} aria-hidden="true" />
                  <h3>No matching services</h3>
                  <p>{content.emptyState}</p>
                  <button type="button" onClick={resetResults}>
                    Reset results
                  </button>
                </div>
              )}
              {catalog.pageCount > 1 ? (
                <div className="catalog-pagination">
                  <ServiceCatalogPagination
                    pageIndex={catalog.pageIndex}
                    pageCount={catalog.pageCount}
                    labels={content.pagination}
                    onPrevious={catalog.showPreviousPage}
                    onNext={catalog.showNextPage}
                    onSelectPage={catalog.showPage}
                  />
                </div>
              ) : null}
            </section>
          </div>
        </main>
        <LandingFooter />
      </div>
    );
  },
);
ServiceCatalogContent.displayName = 'ServiceCatalogContent';
export default ServiceCatalogContent;
