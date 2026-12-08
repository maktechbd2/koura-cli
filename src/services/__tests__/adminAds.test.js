import { ADMIN_SERVICE_FORM_FIELDS } from '../../components/admin/serviceForm/adminServiceFormData';
import { API_ENDPOINTS } from '../httpEndpoint';
import { httpMethods } from '../httpMethods';
import {
  buildAdminAdFormData,
  createAdminAd,
  deleteAdminAd,
  deleteAdminAdImage,
  fetchAdminAdById,
  fetchAdminAds,
  mapAdminFormValuesToAdPayload,
  mapApiAdToCard,
  mapApiAdToDetails,
  updateAdminAd,
} from '../adminAds';

jest.mock('../httpMethods', () => ({
  httpMethods: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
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

  it('maps form values onto the create ad payload', () => {
    const payload = mapAdminFormValuesToAdPayload({
      [ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID]: 'cmwu8pcic000ew5dsbdbg70z4',
      [ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID]: 'cmwu8pcjp000gw5ds18yloxx9',
      [ADMIN_SERVICE_FORM_FIELDS.TITLE]: 'Camera Installation',
      [ADMIN_SERVICE_FORM_FIELDS.SHORT_DESCRIPTION]:
        'Professional security camera service',
      [ADMIN_SERVICE_FORM_FIELDS.LONG_DESCRIPTION]:
        'Secure mounting, reliable wiring, and a careful finish.',
      [ADMIN_SERVICE_FORM_FIELDS.DURATION]: '1-2 hrs',
      [ADMIN_SERVICE_FORM_FIELDS.STANDARD_PRICE]: '$75.00',
      [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_PRICE]: '$100.00',
      [ADMIN_SERVICE_FORM_FIELDS.STANDARD_FEATURED]: [
        { id: 'sf1', value: 'Secure fixture mounting' },
      ],
      [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_FEATURED]: [
        { id: 'pf1', value: 'Priority scheduling' },
      ],
      [ADMIN_SERVICE_FORM_FIELDS.INCLUDED]: [
        { id: 'in1', value: 'Qualified technician for the booked service' },
      ],
      [ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED]: [
        { id: 'ex1', value: 'Cost of materials, fixtures, or replacement parts' },
      ],
    });

    expect(payload).toEqual({
      categoryId: 'cmwu8pcic000ew5dsbdbg70z4',
      subCategoryId: 'cmwu8pcjp000gw5ds18yloxx9',
      title: 'Camera Installation',
      shortDescription: 'Professional security camera service',
      longDescription: 'Secure mounting, reliable wiring, and a careful finish.',
      durationLabel: '1-2 hrs',
      standardPrice: 75,
      premiumPrice: 100,
      isActive: true,
      features: [
        { tier: 'STANDARD', text: 'Secure fixture mounting' },
        { tier: 'PREMIUM', text: 'Priority scheduling' },
      ],
      included: ['Qualified technician for the booked service'],
      excluded: ['Cost of materials, fixtures, or replacement parts'],
    });
  });

  it('creates an ad via POST /api/ads form-data', async () => {
    httpMethods.post.mockResolvedValue({
      data: { success: true, ad: API_AD_DETAILS },
      error: null,
    });

    const bannerFile = new File(['banner'], 'banner.png', { type: 'image/png' });
    const galleryFile = new File(['gallery'], 'gallery.png', { type: 'image/png' });
    const formData = buildAdminAdFormData({
      payload: { title: 'Camera Installation' },
      bannerFile,
      imageFiles: [galleryFile],
    });

    expect(formData.get('data')).toBe(JSON.stringify({ title: 'Camera Installation' }));
    expect(formData.get('banner')).toBe(bannerFile);
    expect(formData.getAll('images')).toEqual([galleryFile]);

    const result = await createAdminAd({
      formValues: {
        [ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID]: 'cmwu8pcic000ew5dsbdbg70z4',
        [ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID]: 'cmwu8pcjp000gw5ds18yloxx9',
        [ADMIN_SERVICE_FORM_FIELDS.TITLE]: 'Camera Installation',
        [ADMIN_SERVICE_FORM_FIELDS.SHORT_DESCRIPTION]: 'Short',
        [ADMIN_SERVICE_FORM_FIELDS.LONG_DESCRIPTION]: 'Long',
        [ADMIN_SERVICE_FORM_FIELDS.DURATION]: '1-2 hrs',
        [ADMIN_SERVICE_FORM_FIELDS.STANDARD_PRICE]: '75',
        [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_PRICE]: '100',
        [ADMIN_SERVICE_FORM_FIELDS.STANDARD_FEATURED]: [],
        [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_FEATURED]: [],
        [ADMIN_SERVICE_FORM_FIELDS.INCLUDED]: [{ id: 'in1', value: 'Included' }],
        [ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED]: [{ id: 'ex1', value: 'Excluded' }],
      },
      bannerFile,
      imageFiles: [galleryFile],
    });

    expect(httpMethods.post).toHaveBeenCalledWith(
      API_ENDPOINTS.ADS.LIST,
      expect.any(FormData),
    );
    expect(result.error).toBeNull();
    expect(result.details.service.id).toBe(API_AD_DETAILS.id);
  });

  it('updates an ad via PATCH /api/ads/:id JSON when no files change', async () => {
    httpMethods.patch.mockResolvedValue({
      data: {
        success: true,
        ad: {
          ...API_AD_DETAILS,
          title: 'Camera Replacement',
          standardPrice: '90',
          premiumPrice: '140',
        },
      },
      error: null,
    });

    const result = await updateAdminAd(API_AD_DETAILS.id, {
      formValues: {
        [ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID]: 'cmwu8pcic000ew5dsbdbg70z4',
        [ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID]: 'cmwu8pcjp000gw5ds18yloxx9',
        [ADMIN_SERVICE_FORM_FIELDS.TITLE]: 'Camera Replacement',
        [ADMIN_SERVICE_FORM_FIELDS.SHORT_DESCRIPTION]: 'Short',
        [ADMIN_SERVICE_FORM_FIELDS.LONG_DESCRIPTION]: 'Long',
        [ADMIN_SERVICE_FORM_FIELDS.DURATION]: '1-2 hrs',
        [ADMIN_SERVICE_FORM_FIELDS.STANDARD_PRICE]: '90',
        [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_PRICE]: '140',
        [ADMIN_SERVICE_FORM_FIELDS.STANDARD_FEATURED]: [
          { id: 'sf1', value: 'Basic wiring connection' },
        ],
        [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_FEATURED]: [],
        [ADMIN_SERVICE_FORM_FIELDS.INCLUDED]: [{ id: 'in1', value: 'Included' }],
        [ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED]: [{ id: 'ex1', value: 'Excluded' }],
      },
      removeImageIds: ['cm-image-id'],
    });

    expect(httpMethods.patch).toHaveBeenCalledWith(
      API_ENDPOINTS.ADS.BY_ID(API_AD_DETAILS.id),
      expect.objectContaining({
        title: 'Camera Replacement',
        standardPrice: 90,
        premiumPrice: 140,
        features: [{ tier: 'STANDARD', text: 'Basic wiring connection' }],
        removeImageIds: ['cm-image-id'],
      }),
    );
    expect(result.error).toBeNull();
    expect(result.details.service.title).toBe('Camera Replacement');
  });

  it('updates an ad via multipart PATCH when a new banner is uploaded', async () => {
    httpMethods.patch.mockResolvedValue({
      data: { success: true, ad: API_AD_DETAILS },
      error: null,
    });

    const bannerFile = new File(['banner'], 'banner.png', { type: 'image/png' });

    await updateAdminAd(API_AD_DETAILS.id, {
      formValues: {
        [ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID]: 'cmwu8pcic000ew5dsbdbg70z4',
        [ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID]: 'cmwu8pcjp000gw5ds18yloxx9',
        [ADMIN_SERVICE_FORM_FIELDS.TITLE]: 'Camera Installation',
        [ADMIN_SERVICE_FORM_FIELDS.SHORT_DESCRIPTION]: 'Short',
        [ADMIN_SERVICE_FORM_FIELDS.LONG_DESCRIPTION]: 'Long',
        [ADMIN_SERVICE_FORM_FIELDS.DURATION]: '1-2 hrs',
        [ADMIN_SERVICE_FORM_FIELDS.STANDARD_PRICE]: '75',
        [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_PRICE]: '100',
        [ADMIN_SERVICE_FORM_FIELDS.STANDARD_FEATURED]: [],
        [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_FEATURED]: [],
        [ADMIN_SERVICE_FORM_FIELDS.INCLUDED]: [{ id: 'in1', value: 'Included' }],
        [ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED]: [{ id: 'ex1', value: 'Excluded' }],
      },
      bannerFile,
    });

    expect(httpMethods.patch).toHaveBeenCalledWith(
      API_ENDPOINTS.ADS.BY_ID(API_AD_DETAILS.id),
      expect.any(FormData),
    );
  });

  it('deletes an ad via DELETE /api/ads/:id', async () => {
    httpMethods.delete.mockResolvedValue({ data: { success: true }, error: null });

    const result = await deleteAdminAd(API_AD.id);

    expect(httpMethods.delete).toHaveBeenCalledWith(API_ENDPOINTS.ADS.BY_ID(API_AD.id));
    expect(result).toEqual({ success: true, error: null });
  });

  it('deletes an ad image via DELETE /api/ads/images/:imageId', async () => {
    httpMethods.delete.mockResolvedValue({ data: { success: true }, error: null });

    const result = await deleteAdminAdImage('img-gallery');

    expect(httpMethods.delete).toHaveBeenCalledWith(
      API_ENDPOINTS.ADS.IMAGE_BY_ID('img-gallery'),
    );
    expect(result).toEqual({ success: true, error: null });
  });
});
