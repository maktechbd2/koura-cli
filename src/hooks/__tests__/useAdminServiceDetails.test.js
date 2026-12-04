import { renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ADMIN_SERVICE_DETAILS_COPY } from '../../components/admin/serviceDetails/adminServiceDetailsCopy';
import { fetchAdminServiceById } from '../../services/adminServices';
import useAdminServiceDetails from '../useAdminServiceDetails';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    error: jest.fn(),
  },
}));

jest.mock('../../services/adminServices', () => ({
  fetchAdminServiceById: jest.fn(),
}));

const apiDetails = {
  service: {
    id: 'cmwvr7qpk000lw5lcdhoomkqo',
    title: 'Camera Installation',
    catalogTitle: 'Lighting',
    category: 'Indoor Lighting',
    duration: '1-2 hrs',
    rating: '0 (0)',
    image: 'https://example.com/banner.jpg',
    imageAlt: 'Camera Installation banner',
  },
  packages: [
    { id: 'standard', title: 'Standard Price', price: 75, features: ['Secure fixture mounting'] },
    { id: 'premium', title: 'Premium Price', price: 100, features: ['Priority scheduling'] },
  ],
  overview: 'Secure mounting, reliable wiring, and a careful finish.',
  includedItems: ['Qualified technician for the booked service'],
  excludedItems: ['Cost of materials, fixtures, or replacement parts'],
  galleryImages: [
    'https://example.com/banner.jpg',
    'https://example.com/gallery.avif',
  ],
};

const renderUseAdminServiceDetails = (serviceId) =>
  renderHook(() => useAdminServiceDetails(), {
    wrapper: ({ children }) => (
      <MemoryRouter initialEntries={[`/admin/services/${serviceId}`]}>
        <Routes>
          <Route path="/admin/services/:serviceId" element={children} />
        </Routes>
      </MemoryRouter>
    ),
  });

describe('useAdminServiceDetails', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('loads service details from GET /api/services/:id', async () => {
    fetchAdminServiceById.mockResolvedValue({ details: apiDetails, error: null });

    const { result } = renderUseAdminServiceDetails(apiDetails.service.id);

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(fetchAdminServiceById).toHaveBeenCalledWith(apiDetails.service.id);
    expect(result.current.details.service.id).toBe(apiDetails.service.id);
    expect(result.current.details.packages).toHaveLength(2);
    expect(result.current.details.gallery.hero).toBe('https://example.com/banner.jpg');
    expect(result.current.copy).toBe(ADMIN_SERVICE_DETAILS_COPY);
  });

  it('returns null details for an unknown service id', async () => {
    fetchAdminServiceById.mockResolvedValue({
      details: null,
      error: { message: 'Not found' },
    });

    const { result } = renderUseAdminServiceDetails('missing-service');

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.details).toBeNull();
    expect(toast.error).toHaveBeenCalledWith('Not found');
  });
});
