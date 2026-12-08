import { act, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ADS_COPY } from '../../components/admin/ads/adsCopy';
import { ADS_ALL_FILTER_ID, ADS_PAGE_SIZE } from '../../components/admin/ads/adsData';
import {
  buildAdminAdsEditRoute,
  buildAdminAdsNewRoute,
} from '../../config';
import { deleteAdminAd, fetchAdminAds } from '../../services/adminAds';
import useAdminAds from '../useAdminAds';

const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock('../../services/adminAds', () => ({
  fetchAdminAds: jest.fn(),
  deleteAdminAd: jest.fn(),
}));

const API_ADS = [
  {
    id: 'ad-1',
    title: 'Camera Installation',
    description: 'Professional security camera service',
    duration: '1-2 hrs',
    price: '75',
    rating: '0 (0)',
    image: 'https://example.com/ad-1.jpg',
    catalogTitle: 'Security',
    category: 'Security Camera Services',
  },
  {
    id: 'ad-2',
    title: 'Indoor Lighting',
    description: 'Lighting install',
    duration: '1 hr',
    price: '50',
    rating: '0 (0)',
    image: 'https://example.com/ad-2.jpg',
    catalogTitle: 'Lighting',
    category: 'Indoor Lighting',
  },
];

const renderUseAdminAds = () =>
  renderHook(() => useAdminAds(), {
    wrapper: ({ children }) => <MemoryRouter>{children}</MemoryRouter>,
  });

describe('useAdminAds', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    fetchAdminAds.mockResolvedValue({
      ads: API_ADS,
      total: API_ADS.length,
      page: 1,
      limit: ADS_PAGE_SIZE,
      error: null,
    });
  });

  it('loads ads from the API', async () => {
    const { result } = renderUseAdminAds();

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(fetchAdminAds).toHaveBeenCalledWith({
      page: 1,
      limit: ADS_PAGE_SIZE,
    });
    expect(result.current.ads).toHaveLength(2);
    expect(result.current.copy.title).toBe(ADS_COPY.title);
    expect(result.current.selectedCategoryId).toBe(ADS_ALL_FILTER_ID);
  });

  it('filters by category and resets subcategory plus page', async () => {
    const { result } = renderUseAdminAds();

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    act(() => {
      result.current.onCategoryFilterChange({ target: { value: 'Lighting' } });
    });

    expect(result.current.selectedCategoryId).toBe('Lighting');
    expect(result.current.selectedSubcategoryId).toBe(ADS_ALL_FILTER_ID);
    expect(result.current.pagination.currentPage).toBe(1);
    expect(result.current.ads.every((ad) => ad.catalogTitle === 'Lighting')).toBe(true);
  });

  it('opens delete confirmation instead of deleting immediately', async () => {
    const { result } = renderUseAdminAds();

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const adId = result.current.ads[0].id;

    act(() => {
      result.current.onDeleteAd(adId);
    });

    expect(result.current.isDeleteModalOpen).toBe(true);
    expect(result.current.deleteAdTitle).toBe(result.current.ads[0].title);
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('confirms delete via DELETE /api/ads/:id and closes the modal', async () => {
    deleteAdminAd.mockResolvedValue({ success: true, error: null });

    const { result } = renderUseAdminAds();

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const adId = API_ADS[0].id;

    act(() => {
      result.current.onDeleteAd(adId);
    });

    await act(async () => {
      await result.current.onConfirmDeleteAd();
    });

    expect(deleteAdminAd).toHaveBeenCalledWith(adId);
    expect(result.current.isDeleteModalOpen).toBe(false);
    expect(toast.success).toHaveBeenCalledWith(ADS_COPY.toasts.deleted);
    expect(result.current.ads.every((ad) => ad.id !== adId)).toBe(true);
  });

  it('navigates to Add New Ads and card Edit Ads routes', async () => {
    const { result } = renderUseAdminAds();

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const adId = API_ADS[0].id;

    act(() => {
      result.current.onAddNewAd();
    });

    act(() => {
      result.current.onEditAd(adId);
    });

    expect(mockNavigate).toHaveBeenCalledWith(buildAdminAdsNewRoute());
    expect(mockNavigate).toHaveBeenCalledWith(buildAdminAdsEditRoute(adId));
  });
});
