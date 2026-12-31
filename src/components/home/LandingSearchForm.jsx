import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Menu, Search } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { buildServiceDetailsRoute, ROUTES } from '../../config';
import { matchesServiceTitle } from '../../hooks/useLandingSearch';
import usePublicCategories from '../../hooks/usePublicCategories';
import { fetchAllPublicServices } from '../../services/publicServices';
import { LANDING_CONTENT } from './landingContent';
import { ALL_CATEGORIES_VALUE, CATEGORY_ITEMS } from './landingData';

const MENU_ICON_SIZE = 13;
const CHEVRON_ICON_SIZE = 11;
const SEARCH_ICON_SIZE = 15;
const MAX_SUGGESTIONS = 6;
const SEARCH_ROW_CLASS =
  'flex w-full min-w-0 items-stretch gap-1.5 max-[359px]:flex-col min-[360px]:h-9';
const CATEGORY_FIELD_CLASS =
  'relative flex h-9 min-w-0 items-center rounded-md bg-white max-[359px]:w-full min-[360px]:max-w-[38%] sm:max-w-48';
const CATEGORY_SELECT_CLASS =
  'h-full w-full min-w-0 cursor-pointer appearance-none rounded-md bg-transparent py-0 pl-8 pr-6 text-xs font-medium text-brand-ink focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-orange';
const SEARCH_FIELD_CLASS =
  'flex h-full min-h-9 w-full min-w-0 items-stretch overflow-hidden rounded-md bg-white';

const getSelectedCategoryPath = (pathname) => {
  const matchingCategory = CATEGORY_ITEMS.find(({ path }) => path === pathname);
  return matchingCategory ? matchingCategory.path : ALL_CATEGORIES_VALUE;
};

const formatStartingPrice = (price) => {
  const numeric = Number(price);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return null;
  }
  return `$${numeric}`;
};

const SuggestionThumbnail = memo(({ src }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-orange-50 text-brand-orange">
        <Search size={16} aria-hidden="true" />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      onError={() => setFailed(true)}
      className="size-10 shrink-0 rounded-md bg-gray-100 object-cover"
    />
  );
});

SuggestionThumbnail.displayName = 'SuggestionThumbnail';

const LandingSearchForm = memo(
  ({ idPrefix, searchValue, onSearchChange, onSearchSubmit, className }) => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const searchId = `${idPrefix}-service-search`;
    const suggestionsId = `${searchId}-suggestions`;
    const categoryId = `${idPrefix}-service-category`;
    const selectedCategory = getSelectedCategoryPath(pathname);
    const isCategoryCatalogPage = selectedCategory !== ALL_CATEGORIES_VALUE;
    const { categories } = usePublicCategories();

    const containerRef = useRef(null);
    const [allServices, setAllServices] = useState([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    useEffect(() => {
      let isMounted = true;
      fetchAllPublicServices().then((result) => {
        if (isMounted && Array.isArray(result.services)) {
          setAllServices(result.services);
        }
      });
      return () => {
        isMounted = false;
      };
    }, []);

    useEffect(() => {
      const handleOutsideClick = (event) => {
        if (containerRef.current && !containerRef.current.contains(event.target)) {
          setIsDropdownOpen(false);
          setActiveIndex(-1);
        }
      };
      document.addEventListener('mousedown', handleOutsideClick);
      return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    useEffect(() => {
      setIsDropdownOpen(false);
      setActiveIndex(-1);
    }, [pathname]);

    const trimmedQuery = String(searchValue ?? '').trim();

    const matchingServices = useMemo(() => {
      if (!trimmedQuery) {
        return [];
      }
      return allServices.filter((service) => matchesServiceTitle(service, trimmedQuery));
    }, [allServices, trimmedQuery]);

    const visibleSuggestions = useMemo(
      () => matchingServices.slice(0, MAX_SUGGESTIONS),
      [matchingServices],
    );

    const handleCategoryChange = useCallback(
      (event) => {
        const nextPath =
          event.target.value === ALL_CATEGORIES_VALUE ? ROUTES.HOME : event.target.value;
        navigate(nextPath);
      },
      [navigate],
    );

    const navigateToResultsPage = useCallback(
      (queryText) => {
        const cleaned = String(queryText ?? '').trim();
        setIsDropdownOpen(false);
        setActiveIndex(-1);
        navigate(
          cleaned ? `${ROUTES.SERVICES}?q=${encodeURIComponent(cleaned)}` : ROUTES.SERVICES,
        );
      },
      [navigate],
    );

    const handleSelectSuggestion = useCallback(
      (service) => {
        setIsDropdownOpen(false);
        setActiveIndex(-1);
        navigate(buildServiceDetailsRoute(service.id, service.category));
      },
      [navigate],
    );

    const handleInputChange = useCallback(
      (event) => {
        onSearchChange?.(event);
        const nextValue = event.target.value;
        setIsDropdownOpen(Boolean(nextValue.trim()));
        setActiveIndex(-1);
      },
      [onSearchChange],
    );

    const handleInputFocus = useCallback(() => {
      if (trimmedQuery) {
        setIsDropdownOpen(true);
      }
    }, [trimmedQuery]);

    const handleInputKeyDown = useCallback(
      (event) => {
        if (event.key === 'Escape') {
          setIsDropdownOpen(false);
          setActiveIndex(-1);
          return;
        }
        if (!isDropdownOpen || visibleSuggestions.length === 0) {
          return;
        }
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          setActiveIndex((prev) => (prev + 1) % visibleSuggestions.length);
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          setActiveIndex((prev) =>
            prev <= 0 ? visibleSuggestions.length - 1 : prev - 1,
          );
        } else if (event.key === 'Enter' && activeIndex >= 0 && visibleSuggestions[activeIndex]) {
          event.preventDefault();
          handleSelectSuggestion(visibleSuggestions[activeIndex]);
        }
      },
      [activeIndex, handleSelectSuggestion, isDropdownOpen, visibleSuggestions],
    );

    const handleFormSubmit = useCallback(
      (event) => {
        event.preventDefault();
        setIsDropdownOpen(false);
        setActiveIndex(-1);

        if (isCategoryCatalogPage) {
          onSearchSubmit?.(event);
          return;
        }

        onSearchSubmit?.(event);
        navigateToResultsPage(trimmedQuery);
      },
      [isCategoryCatalogPage, navigateToResultsPage, onSearchSubmit, trimmedQuery],
    );

    const showSuggestionsPanel = isDropdownOpen && Boolean(trimmedQuery);
    const activeOptionId =
      showSuggestionsPanel && activeIndex >= 0 && visibleSuggestions[activeIndex]
        ? `${suggestionsId}-option-${activeIndex}`
        : undefined;

    return (
      <form
        ref={containerRef}
        role="search"
        onSubmit={handleFormSubmit}
        className={`min-w-0 ${className}`}
      >
        <div className={SEARCH_ROW_CLASS}>
          <div className={CATEGORY_FIELD_CLASS}>
            <label className="sr-only" htmlFor={categoryId}>
              {LANDING_CONTENT.header.categoryLabel}
            </label>
            <Menu
              size={MENU_ICON_SIZE}
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 text-brand-ink"
            />
            <select
              id={categoryId}
              value={selectedCategory}
              onChange={handleCategoryChange}
              className={CATEGORY_SELECT_CLASS}
            >
              <option value={ALL_CATEGORIES_VALUE}>{LANDING_CONTENT.header.allCategories}</option>
              {categories.map(({ id, title, path }) => (
                <option key={id} value={path}>
                  {title}
                </option>
              ))}
            </select>
            <ChevronDown
              size={CHEVRON_ICON_SIZE}
              aria-hidden="true"
              className="pointer-events-none absolute right-2 text-brand-ink"
            />
          </div>

          <div className="relative flex min-w-0 flex-1">
            <div className={SEARCH_FIELD_CLASS}>
              <label className="sr-only" htmlFor={searchId}>
                {LANDING_CONTENT.header.searchLabel}
              </label>
              <input
                id={searchId}
                type="search"
                role="combobox"
                autoComplete="off"
                value={searchValue}
                onChange={handleInputChange}
                onFocus={handleInputFocus}
                onKeyDown={handleInputKeyDown}
                placeholder={LANDING_CONTENT.header.searchPlaceholder}
                aria-expanded={showSuggestionsPanel}
                aria-autocomplete="list"
                aria-controls={suggestionsId}
                aria-activedescendant={activeOptionId}
                className="min-w-0 flex-1 bg-transparent px-3 text-sm text-brand-ink placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-orange"
              />
              <button
                type="submit"
                aria-label={LANDING_CONTENT.header.searchSubmit}
                className="flex w-9 shrink-0 cursor-pointer items-center justify-center bg-brand-orange text-white transition-colors duration-200 ease-in-out hover:bg-brand-orange-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
              >
                <Search size={SEARCH_ICON_SIZE} aria-hidden="true" />
              </button>
            </div>

            {showSuggestionsPanel ? (
              <div className="absolute top-full right-0 left-0 z-[70] mt-1.5 overflow-hidden rounded-lg border border-gray-200 bg-white text-brand-ink shadow-xl">
                {visibleSuggestions.length === 0 ? (
                  <p id={suggestionsId} className="px-4 py-3 text-sm text-gray-500">
                    No services found matching &ldquo;{trimmedQuery}&rdquo;.
                  </p>
                ) : (
                  <>
                    <div
                      id={suggestionsId}
                      role="listbox"
                      aria-label="Matching services"
                      className="max-h-72 divide-y divide-gray-100 overflow-y-auto"
                    >
                      {visibleSuggestions.map((service, index) => {
                        const priceLabel = formatStartingPrice(service.price);
                        const isActive = index === activeIndex;
                        return (
                          <button
                            key={service.id}
                            id={`${suggestionsId}-option-${index}`}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => handleSelectSuggestion(service)}
                            className={`flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                              isActive ? 'bg-orange-50' : 'hover:bg-gray-50'
                            }`}
                          >
                            <SuggestionThumbnail src={service.image} />
                            <span className="block min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-gray-900">
                                {service.title}
                              </span>
                              {service.category ? (
                                <span className="block truncate text-xs text-gray-500">
                                  {service.category}
                                </span>
                              ) : null}
                            </span>
                            {priceLabel ? (
                              <span className="shrink-0 text-xs font-semibold text-brand-orange">
                                {priceLabel}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => navigateToResultsPage(trimmedQuery)}
                      className="flex w-full cursor-pointer items-center justify-center border-t border-gray-100 bg-gray-50 px-3 py-2 text-xs font-semibold text-brand-orange transition-colors hover:bg-orange-50"
                    >
                      View all {matchingServices.length}{' '}
                      {matchingServices.length === 1 ? 'result' : 'results'} for &ldquo;
                      {trimmedQuery}&rdquo;
                    </button>
                  </>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </form>
    );
  },
);

LandingSearchForm.displayName = 'LandingSearchForm';

export default LandingSearchForm;
