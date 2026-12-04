import { act, renderHook } from '@testing-library/react';
import {
  LIGHTING_ALL_CATEGORY,
  LIGHTING_PRICE_RANGES,
  LIGHTING_SERVICES,
} from '../../components/lighting/lightingData';
import useServiceCatalog from '../useServiceCatalog';

describe('useServiceCatalog subcategory browse flow', () => {
  const renderCatalog = () =>
    renderHook(() =>
      useServiceCatalog({
        services: LIGHTING_SERVICES,
        allCategory: LIGHTING_ALL_CATEGORY,
        priceRanges: LIGHTING_PRICE_RANGES,
        pageSize: 20,
      }),
    );

  it('starts on the subcategory cards view with no service listing', () => {
    const { result } = renderCatalog();

    expect(result.current.isBrowsingServices).toBe(false);
    expect(result.current.selectedCategory).toBeNull();
    expect(result.current.subcategoryCards).toHaveLength(6);
    expect(result.current.visibleServices).toHaveLength(0);
  });

  it('opens child services when a subcategory card is selected', () => {
    const { result } = renderCatalog();

    act(() => {
      result.current.handleSubcategorySelect('Indoor Lighting');
    });

    expect(result.current.isBrowsingServices).toBe(true);
    expect(result.current.selectedCategory).toBe('Indoor Lighting');
    expect(result.current.visibleServices).toHaveLength(8);
    expect(
      result.current.visibleServices.every((service) => service.category === 'Indoor Lighting'),
    ).toBe(true);
  });

  it('returns to subcategory cards from the services view', () => {
    const { result } = renderCatalog();

    act(() => {
      result.current.handleSubcategorySelect('Outdoor Lighting');
    });
    act(() => {
      result.current.handleBackToSubcategories();
    });

    expect(result.current.isBrowsingServices).toBe(false);
    expect(result.current.selectedCategory).toBeNull();
    expect(result.current.visibleServices).toHaveLength(0);
  });

  it('scrolls to the top when opening or leaving a subcategory', () => {
    const { result } = renderCatalog();

    act(() => {
      result.current.handleSubcategorySelect('Indoor Lighting');
    });
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);

    window.scrollTo.mockClear();

    act(() => {
      result.current.handleBackToSubcategories();
    });
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });
});

describe('useServiceCatalog storefront filters', () => {
  const services = [
    { id: 'a', category: 'Install', price: 75, rating: '3.5 (8)' },
    { id: 'b', category: 'Install', price: 150, rating: '4.9 (20)' },
    { id: 'c', category: 'Repair', price: 90, rating: '4.5 (12)' },
    { id: 'd', category: 'Repair', price: 100, rating: undefined },
  ];
  const renderBrowse = () =>
    renderHook(() =>
      useServiceCatalog({
        services,
        allCategory: 'All',
        priceRanges: LIGHTING_PRICE_RANGES,
        pageSize: 2,
        browseAll: true,
      }),
    );
  it('combines type, price and rating filters and resets pagination', () => {
    const { result } = renderBrowse();
    act(() => result.current.showPage(1));
    act(() => result.current.handleRatingChange(4));
    expect(result.current.pageIndex).toBe(0);
    expect(result.current.visibleServices.map((service) => service.id)).toEqual(['b', 'c']);
    act(() => result.current.handlePriceRangeChange('0-99'));
    expect(result.current.visibleServices.map((service) => service.id)).toEqual(['c']);
    act(() => result.current.handleCategoryChange('Install'));
    expect(result.current.resultCount).toBe(0);
    act(() => result.current.clearFilters());
    expect(result.current.resultCount).toBe(4);
  });
  it('sorts before paginating and never mutates source data', () => {
    const { result } = renderBrowse();
    act(() => result.current.handleSortChange('price-high'));
    expect(result.current.visibleServices.map((service) => service.id)).toEqual(['b', 'd']);
    act(() => result.current.handleSortChange('rating'));
    expect(result.current.visibleServices.map((service) => service.id)).toEqual(['b', 'c']);
    expect(services.map((service) => service.id)).toEqual(['a', 'b', 'c', 'd']);
  });
});
