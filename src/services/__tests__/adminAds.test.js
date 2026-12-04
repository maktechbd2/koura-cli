import { API_ENDPOINTS } from '../httpEndpoint';
import { httpMethods } from '../httpMethods';
import {
  fetchAdminAdById,
  fetchAdminAds,
  mapApiAdToCard,
  mapApiAdToDetails,
} from '../adminAds';

jest.mock('../httpMethods', () => ({
  httpMethods: {
    get: jest.fn(),
  },
}));

const API_AD = {
  id: 'cmwxasm6e0001w5xs1b5ftb23',
  title: 'Camera Installation',
  shortDescription: 'Professional security camera service',
  durationLabel: '1-2 hrs',
  standardPrice: '75',
  premiumPrice: '100',
  isActive: true,
  category: {
    id: 'cmwu8pcic000ew5dsbdbg70z4',
    name: 'Security',
    slug: 'security',
  },
  subCategory: {
    id: 'cmwu8pcjp000gw5ds18yloxx9',
    name: 'Security Camera Services',
    slug: 'security-camera-services',
  },
  bannerUrl: 'https://example.com/ad.jpg',
  createdAt: '2026-11-26T08:35:59.941Z',
};

const API_AD_DETAILS = {
  ...API_AD,
  longDescription: 'Secure mounting, reliable wiring, and a careful finish.',
  features: [
    { id: 'f1', tier: 'STANDARD', text: 'Secure fixture mounting' },
    { id: 'f2', tier: 'PREMIUM', text: 'Priority scheduling' },
  ],
  included: ['Qualified technician for the booked service'],
  excluded: ['Cost of materials, fixtures, or replacement parts'],
  images: [
    { id: 'img-banner', kind: 'BANNER', url: 'https://example.com/ad.jpg' },
    { id: 'img-gallery', kind: 'GALLERY', url: 'https://example.com/gallery.jpg' },
  ],
};

describe('adminAds', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('maps API ads onto the admin card shape', () => {
    expect(mapApiAdToCard(API_AD)).toMatchObject({
      id: 'cmwxasm6e0001w5xs1b5ftb23',
      title: 'Camera Installation',
      description: 'Professional security camera service',
      duration: '1-2 hrs',
      price: '75',
      catalogTitle: 'Security',
      category: 'Security Camera Services',
      image: 'https://example.com/ad.jpg',
      bannerUrl: 'https://example.com/ad.jpg',
      isActive: true,
    });
  });

  it('fetches ads from /api/ads with page and limit', async () => {
    httpMethods.get.mockResolvedValue({
      data: {
        success: true,
        page: 1,
        limit: 8,
        total: 1,
        ads: [API_AD],
      },
      error: null,
    });

    const result = await fetchAdminAds({ page: 1, limit: 8 });

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.ADS.LIST, {
      params: { page: 1, limit: 8 },
    });
    expect(result.error).toBeNull();
    expect(result.total).toBe(1);
    expect(result.ads).toEqual([
      expect.objectContaining({
        id: API_AD.id,
        title: 'Camera Installation',
        catalogTitle: 'Security',
      }),
    ]);
  });

  it('maps API ad details onto the admin form shape', () => {
    const details = mapApiAdToDetails(API_AD_DETAILS);

    expect(details.service.title).toBe('Camera Installation');
    expect(details.overview).toBe('Secure mounting, reliable wiring, and a careful finish.');
    expect(details.packages).toEqual([
      expect.objectContaining({
        id: 'standard',
        price: 75,
        features: ['Secure fixture mounting'],
      }),
      expect.objectContaining({
        id: 'premium',
        price: 100,
        features: ['Priority scheduling'],
      }),
    ]);
    expect(details.includedItems).toEqual([
      'Qualified technician for the booked service',
    ]);
    expect(details.excludedItems).toEqual([
      'Cost of materials, fixtures, or replacement parts',
    ]);
    expect(details.otherImages[0].previewUrl).toBe('https://example.com/gallery.jpg');
  });

  it('fetches ad details from /api/ads/:id', async () => {
    httpMethods.get.mockResolvedValue({
      data: { success: true, ad: API_AD_DETAILS },
      error: null,
    });

    const result = await fetchAdminAdById(API_AD_DETAILS.id);

    expect(httpMethods.get).toHaveBeenCalledWith(
      API_ENDPOINTS.ADS.BY_ID(API_AD_DETAILS.id),
    );
    expect(result.error).toBeNull();
    expect(result.details.service.id).toBe(API_AD_DETAILS.id);
    expect(result.details.overview).toContain('Secure mounting');
  });
});
