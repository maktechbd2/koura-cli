import { act, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import toast from 'react-hot-toast';
import { SERVICES_COPY } from '../../components/admin/services/servicesCopy';
import {
  SERVICES_ALL_FILTER_ID,
  SERVICES_PAGE_SIZE,
} from '../../components/admin/services/servicesData';
import { buildAdminServiceEditRoute, buildAdminServiceNewRoute } from '../../config';
import { API_ENDPOINTS } from '../../services/httpEndpoint';
import { httpMethods } from '../../services/httpMethods';
import useAdminServices from '../useAdminServices';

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

jest.mock('../../services/httpMethods', () => ({
  httpMethods: {
    get: jest.fn(),
    delete: jest.fn(),
  },
}));

const API_SERVICES = [
  {
    id: 'cmwvr7qpk000lw5lcdhoomkqo',
    title: 'Camera Installation',
    slug: 'camera-installation',
    shortDescription: 'Professional security camera service',
    durationLabel: '1-2 hrs',
    standardPrice: '75',
    premiumPrice: '100',
    ratingAvg: '0',
    ratingCount: 0,
    isActive: true,
    category: {
      id: 'cmwu8pc690001w5dsk09v4b87',
      name: 'Lighting',
      slug: 'lighting',
    },
    subCategory: {
      id: 'cmwu8pc8r0003w5dsqvw4yq95',
      name: 'Indoor Lighting',
      slug: 'indoor-lighting',
    },
    bannerUrl:
      'https://koura-api.maktechgroup.tech/uploads/services/1795588806986-38fa97cba4bb16e9.jpg',
    createdAt: '2026-11-25T06:40:07.160Z',
  },
  {
    id: 'cmwvr7qpk000lw5lcdhoomkq2',
    title: 'Deck Repair',
    slug: 'deck-repair',
    shortDescription: 'Deck repair service',
    durationLabel: '2-3 hrs',
    standardPrice: '120',
    premiumPrice: '180',
    ratingAvg: '4.8',
    ratingCount: 20,
    isActive: true,
    category: {
      id: 'deck-cat',
      name: 'Deck',
      slug: 'deck',
    },
    subCategory: {
      id: 'deck-sub',
      name: 'Deck Repair',
      slug: 'deck-repair',
    },
    bannerUrl: null,
    createdAt: '2026-11-25T06:40:07.160Z',
  },
];

const renderUseAdminServices = () =>
  renderHook(() => useAdminServices(), {
    wrapper: ({ children }) => <MemoryRouter>{children}</MemoryRouter>,
  });

describe('useAdminServices', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    httpMethods.get.mockResolvedValue({
      data: {
        success: true,
        page: 1,
        limit: SERVICES_PAGE_SIZE,
        total: 2,
        services: API_SERVICES,
      },
      error: null,
    });
  });

  it('loads services from /api/services', async () => {
    const { result } = renderUseAdminServices();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.SERVICES.LIST, {
      params: { page: 1, limit: SERVICES_PAGE_SIZE },
    });
    expect(result.current.services).toHaveLength(2);
    expect(result.current.services[0]).toMatchObject({
      id: 'cmwvr7qpk000lw5lcdhoomkqo',
      title: 'Camera Installation',
      description: 'Professional security camera service',
      duration: '1-2 hrs',
      price: '75',
      catalogTitle: 'Lighting',
      category: 'Indoor Lighting',
    });
    expect(result.current.summarySubtitle).toBe('2 services');
    expect(result.current.selectedCategoryId).toBe(SERVICES_ALL_FILTER_ID);
  });

  it('filters by category on the loaded page', async () => {
    const { result } = renderUseAdminServices();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onCategoryFilterChange({ target: { value: 'Lighting' } });
    });

    expect(result.current.selectedCategoryId).toBe('Lighting');
    expect(result.current.selectedSubcategoryId).toBe(SERVICES_ALL_FILTER_ID);
    expect(result.current.pagination.currentPage).toBe(1);
    expect(
      result.current.services.every((service) => service.catalogTitle === 'Lighting'),
    ).toBe(true);
  });

  it('filters by subcategory within a category', async () => {
    const { result } = renderUseAdminServices();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onCategoryFilterChange({ target: { value: 'Lighting' } });
    });

    act(() => {
      result.current.onSubcategoryFilterChange({
        target: { value: 'Indoor Lighting' },
      });
    });

    expect(
      result.current.services.every((service) => service.category === 'Indoor Lighting'),
    ).toBe(true);
  });

  it('deletes a service via DELETE /api/services/:id', async () => {
    httpMethods.delete.mockResolvedValue({ data: { success: true }, error: null });

    const { result } = renderUseAdminServices();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.onDeleteService('cmwvr7qpk000lw5lcdhoomkqo');
    });

    expect(httpMethods.delete).toHaveBeenCalledWith(
      API_ENDPOINTS.SERVICES.BY_ID('cmwvr7qpk000lw5lcdhoomkqo'),
    );
    expect(toast.success).toHaveBeenCalledWith(SERVICES_COPY.toasts.deleteService);
    expect(
      result.current.services.every((service) => service.id !== 'cmwvr7qpk000lw5lcdhoomkqo'),
    ).toBe(true);
    expect(result.current.summarySubtitle).toBe('1 services');
  });

  it('keeps the service and shows an error toast when delete fails', async () => {
    httpMethods.delete.mockResolvedValue({
      data: null,
      error: { message: 'Delete failed' },
    });

    const { result } = renderUseAdminServices();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.onDeleteService('cmwvr7qpk000lw5lcdhoomkqo');
    });

    expect(toast.error).toHaveBeenCalledWith('Delete failed');
    expect(
      result.current.services.some((service) => service.id === 'cmwvr7qpk000lw5lcdhoomkqo'),
    ).toBe(true);
  });

  it('navigates to the add service form', async () => {
    const { result } = renderUseAdminServices();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onAddNewService();
    });

    expect(mockNavigate).toHaveBeenCalledWith(buildAdminServiceNewRoute());
  });

  it('navigates to the edit service form for a card', async () => {
    const { result } = renderUseAdminServices();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onEditService('cmwvr7qpk000lw5lcdhoomkqo');
    });

    expect(mockNavigate).toHaveBeenCalledWith(
      buildAdminServiceEditRoute('cmwvr7qpk000lw5lcdhoomkqo'),
    );
  });

  it('shows an error toast when the list request fails', async () => {
    httpMethods.get.mockResolvedValue({
      data: null,
      error: { message: 'Network error' },
    });

    const { result } = renderUseAdminServices();

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.services).toHaveLength(0);
    expect(toast.error).toHaveBeenCalledWith('Network error');
  });
});
