import { useCallback, useMemo, useState } from 'react';
import { FIRST_PAGE_INDEX, paginateItems } from '../components/catalog/catalogData';
import { buildSubcategoryCards } from '../components/catalog/subcategoryData';
import { scrollPageToTop } from './useScrollToTop';

const findPriceRange = (priceRanges, selectedValue) =>
  priceRanges.find(({ value }) => value === selectedValue) ?? priceRanges[0];

const filterServices = ({
  services,
  selectedCategory,
  selectedPriceRange,
  priceRanges,
  allCategory,
  minimumRating,
  sortOrder,
}) => {
  if (!selectedCategory) {
    return [];
  }

  const priceRange = findPriceRange(priceRanges, selectedPriceRange);

  const matching = services.filter(
    (service) =>
      (selectedCategory === allCategory || service.category === selectedCategory) &&
      service.price >= priceRange.minimum &&
      service.price <= priceRange.maximum &&
      (minimumRating === 0 || Number.parseFloat(service.rating) >= minimumRating),
  );
  const comparators = {
    'price-low': (a, b) => a.price - b.price,
    'price-high': (a, b) => b.price - a.price,
    rating: (a, b) => (Number.parseFloat(b.rating) || 0) - (Number.parseFloat(a.rating) || 0),
  };
  return comparators[sortOrder] ? matching.sort(comparators[sortOrder]) : matching;
};

const useServiceCatalog = ({ services, allCategory, priceRanges, pageSize, browseAll = false }) => {
  const [selectedCategory, setSelectedCategory] = useState(browseAll ? allCategory : null);
  const [selectedPriceRange, setSelectedPriceRange] = useState(priceRanges[0].value);
  const [minimumRating, setMinimumRating] = useState(0);
  const [sortOrder, setSortOrder] = useState('recommended');
  const [pageIndex, setPageIndex] = useState(FIRST_PAGE_INDEX);

  const subcategoryCards = useMemo(
    () => buildSubcategoryCards(services, allCategory),
    [allCategory, services],
  );

  const isBrowsingServices = Boolean(selectedCategory);

  const filteredServices = useMemo(
    () =>
      filterServices({
        services,
        selectedCategory,
        selectedPriceRange,
        priceRanges,
        allCategory,
        minimumRating,
        sortOrder,
      }),
    [
      allCategory,
      minimumRating,
      priceRanges,
      selectedCategory,
      selectedPriceRange,
      services,
      sortOrder,
    ],
  );

  const pagination = useMemo(
    () => paginateItems(filteredServices, pageIndex, pageSize),
    [filteredServices, pageIndex, pageSize],
  );

  const handleSubcategorySelect = useCallback((category) => {
    setSelectedCategory(category);
    setPageIndex(FIRST_PAGE_INDEX);
    scrollPageToTop();
  }, []);

  const handleBackToSubcategories = useCallback(() => {
    setSelectedCategory(null);
    setSelectedPriceRange(priceRanges[0].value);
    setPageIndex(FIRST_PAGE_INDEX);
    scrollPageToTop();
  }, [priceRanges]);

  const handleCategoryChange = useCallback(
    (category) => {
      setSelectedCategory(category);
      setPageIndex(FIRST_PAGE_INDEX);
      if (!browseAll) scrollPageToTop();
    },
    [browseAll],
  );

  const handlePriceRangeChange = useCallback((priceRange) => {
    setSelectedPriceRange(priceRange);
    setPageIndex(FIRST_PAGE_INDEX);
  }, []);

  const showPage = useCallback((nextPageIndex) => {
    setPageIndex(nextPageIndex);
  }, []);

  const handleRatingChange = useCallback((rating) => {
    setMinimumRating(rating);
    setPageIndex(FIRST_PAGE_INDEX);
  }, []);
  const handleSortChange = useCallback((value) => {
    setSortOrder(value);
    setPageIndex(FIRST_PAGE_INDEX);
  }, []);
  const clearFilters = useCallback(() => {
    setSelectedCategory(allCategory);
    setSelectedPriceRange(priceRanges[0].value);
    setMinimumRating(0);
    setPageIndex(FIRST_PAGE_INDEX);
  }, [allCategory, priceRanges]);

  const showPreviousPage = useCallback(() => {
    setPageIndex((currentPageIndex) => Math.max(currentPageIndex - 1, FIRST_PAGE_INDEX));
  }, []);

  const showNextPage = useCallback(() => {
    setPageIndex((currentPageIndex) => currentPageIndex + 1);
  }, []);

  return {
    selectedCategory,
    selectedPriceRange,
    minimumRating,
    sortOrder,
    resultCount: filteredServices.length,
    handleRatingChange,
    handleSortChange,
    clearFilters,
    subcategoryCards,
    isBrowsingServices,
    visibleServices: pagination.items,
    pageIndex: pagination.pageIndex,
    pageCount: isBrowsingServices ? pagination.pageCount : 0,
    handleSubcategorySelect,
    handleBackToSubcategories,
    handleCategoryChange,
    handlePriceRangeChange,
    showPage,
    showPreviousPage,
    showNextPage,
  };
};

export default useServiceCatalog;
