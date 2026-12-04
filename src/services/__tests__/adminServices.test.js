import { API_ENDPOINTS } from '../httpEndpoint';
import { httpMethods } from '../httpMethods';
import { POSTED_MEDIA_DEFAULT_IMAGE } from '../postedMediaStore';
import {
  ADMIN_SERVICE_FORM_FIELDS,
  ADMIN_SERVICE_FORM_FEATURE_KEYS,
  ADMIN_SERVICE_FORM_OPTION_KEYS,
  ADMIN_SERVICE_FORM_SIZE_KEYS,
  ADMIN_SERVICE_FORM_TEXT_LINE_KEYS,
} from '../../components/admin/serviceForm/adminServiceFormData';
import {
  buildAdminServiceFormData,
  createAdminService,
  deleteAdminService,
  deleteAdminServiceImage,
  fetchAdminCategories,
  fetchAdminServiceById,
  fetchAdminServices,
  mapAdminFormValuesToCreatePayload,
  mapApiServiceToCard,
  mapApiServiceToDetails,
  updateAdminService,
} from '../adminServices';

jest.mock('../httpMethods', () => ({
  httpMethods: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

const API_SERVICE_DETAILS = {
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
  bannerUrl: 'https://example.com/banner.jpg',
  createdAt: '2026-11-25T06:40:07.160Z',
  longDescription: 'Secure mounting, reliable wiring, and a careful finish.',
  features: [
    { id: 'f1', tier: 'STANDARD', text: 'Secure fixture mounting' },
    { id: 'f2', tier: 'PREMIUM', text: 'Priority scheduling' },
  ],
  extras: [
    {
      id: 'e1',
      value: '24',
      measurementUnit: 'ft',
      quantity: 1,
      standardKind: 'PERCENT',
      standardAmount: '25',
      premiumKind: 'PERCENT',
      premiumAmount: '30',
      note1: 'Optional note',
      note2: null,
    },
  ],
  sizes: [
    {
      id: 'sz1',
      value: '24',
      measurementUnit: 'inch',
      standardPrice: '200',
      premiumPrice: '300',
    },
  ],
  options: [
    {
      id: 'op1',
      name: 'Option A',
      standardPrice: '200',
      premiumPrice: '300',
    },
  ],
  included: ['Qualified technician for the booked service'],
  excluded: ['Cost of materials, fixtures, or replacement parts'],
  images: [
    {
      id: 'img1',
      kind: 'BANNER',
      url: 'https://example.com/banner.jpg',
    },
    {
      id: 'img2',
      kind: 'GALLERY',
      url: 'https://example.com/gallery.avif',
    },
  ],
};

describe('adminServices', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('maps API services onto the admin card shape', () => {
    expect(
      mapApiServiceToCard({
        id: 's1',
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
          id: 'c1',
          name: 'Lighting',
          slug: 'lighting',
        },
        subCategory: {
          id: 'sc1',
          name: 'Indoor Lighting',
          slug: 'indoor-lighting',
        },
        bannerUrl: null,
      }),
    ).toMatchObject({
      id: 's1',
      title: 'Camera Installation',
      description: 'Professional security camera service',
      duration: '1-2 hrs',
      price: '75',
      rating: '0 (0)',
      image: POSTED_MEDIA_DEFAULT_IMAGE,
      catalogTitle: 'Lighting',
      category: 'Indoor Lighting',
      subcategory: 'Indoor Lighting',
    });
  });

  it('maps API service details onto the admin details shape', () => {
    const details = mapApiServiceToDetails(API_SERVICE_DETAILS);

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
    expect(details.additionalFeatures[0]).toMatchObject({
      name: '24',
      measurementUnit: 'ft',
      standardPrice: '25%',
      premiumPrice: '30%',
    });
    expect(details.sizes[0]).toMatchObject({
      size: '24',
      standardPrice: '$200.00',
    });
    expect(details.options[0]).toMatchObject({
      name: 'Option A',
      standardPrice: '$200.00',
    });
    expect(details.otherImages[0].previewUrl).toBe('https://example.com/gallery.avif');
    expect(details.galleryImages).toContain('https://example.com/gallery.avif');
    expect(details.ratingSummary).toEqual({
      score: 0,
      totalLabel: '(0)',
      filledStars: 0,
      hasHalfStar: false,
    });
    expect(details.reviews).toEqual([]);
    expect(details.ratingDistribution.every((row) => row.percent === 0)).toBe(true);
  });

  it('fetches a service by id from /api/services/:id', async () => {
    httpMethods.get.mockResolvedValue({
      data: { success: true, service: API_SERVICE_DETAILS },
      error: null,
    });

    const result = await fetchAdminServiceById(API_SERVICE_DETAILS.id);

    expect(httpMethods.get).toHaveBeenCalledWith(
      API_ENDPOINTS.SERVICES.BY_ID(API_SERVICE_DETAILS.id),
    );
    expect(result.error).toBeNull();
    expect(result.details.service.id).toBe(API_SERVICE_DETAILS.id);
    expect(result.details.packages).toHaveLength(2);
  });

  it('fetches paginated services from /api/services', async () => {
    httpMethods.get.mockResolvedValue({
      data: {
        success: true,
        page: 1,
        limit: 8,
        total: 1,
        services: [
          {
            id: 's1',
            title: 'Camera Installation',
            shortDescription: 'Professional security camera service',
            durationLabel: '1-2 hrs',
            standardPrice: '75',
            premiumPrice: '100',
            ratingAvg: '4.5',
            ratingCount: 12,
            bannerUrl: 'https://example.com/banner.jpg',
            category: { id: 'c1', name: 'Lighting', slug: 'lighting' },
            subCategory: {
              id: 'sc1',
              name: 'Indoor Lighting',
              slug: 'indoor-lighting',
            },
          },
        ],
      },
      error: null,
    });

    const result = await fetchAdminServices({ page: 1, limit: 8 });

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.SERVICES.LIST, {
      params: { page: 1, limit: 8 },
    });
    expect(result.total).toBe(1);
    expect(result.services[0]).toMatchObject({
      id: 's1',
      title: 'Camera Installation',
      price: '75',
      image: 'https://example.com/banner.jpg',
      rating: '4.5 (12)',
    });
    expect(result.error).toBeNull();
  });

  it('fetches categories from /api/categories', async () => {
    httpMethods.get.mockResolvedValue({
      data: {
        success: true,
        categories: [
          {
            id: 'c1',
            name: 'Lighting',
            subCategories: [{ id: 'sc1', name: 'Indoor Lighting' }],
          },
        ],
      },
      error: null,
    });

    const result = await fetchAdminCategories();

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.CATEGORIES.LIST);
    expect(result.categories[0]).toMatchObject({
      id: 'c1',
      label: 'Lighting',
      subCategories: [{ id: 'sc1', label: 'Indoor Lighting', categoryId: 'c1' }],
    });
  });

  it('maps form values into the create services JSON payload', () => {
    const payload = mapAdminFormValuesToCreatePayload({
      [ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID]: 'cmwu8pc690001w5dsk09v4b87',
      [ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID]: 'cmwu8pc8r0003w5dsqvw4yq95',
      [ADMIN_SERVICE_FORM_FIELDS.TITLE]: 'Camera Installation',
      [ADMIN_SERVICE_FORM_FIELDS.SHORT_DESCRIPTION]: 'Professional security camera service',
      [ADMIN_SERVICE_FORM_FIELDS.LONG_DESCRIPTION]:
        'Secure mounting, reliable wiring, and a careful finish.',
      [ADMIN_SERVICE_FORM_FIELDS.DURATION]: '1-2 hrs',
      [ADMIN_SERVICE_FORM_FIELDS.STANDARD_PRICE]: '$75.00',
      [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_PRICE]: '$100.00',
      [ADMIN_SERVICE_FORM_FIELDS.STANDARD_FEATURED]: [
        { id: 'sf1', [ADMIN_SERVICE_FORM_TEXT_LINE_KEYS.VALUE]: 'Secure fixture mounting' },
      ],
      [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_FEATURED]: [
        { id: 'pf1', [ADMIN_SERVICE_FORM_TEXT_LINE_KEYS.VALUE]: 'Priority scheduling' },
      ],
      [ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES]: [
        {
          id: 'af1',
          [ADMIN_SERVICE_FORM_FEATURE_KEYS.NAME]: '24',
          [ADMIN_SERVICE_FORM_FEATURE_KEYS.MEASUREMENT_UNIT]: 'ft',
          [ADMIN_SERVICE_FORM_FEATURE_KEYS.QUANTITY]: '1',
          [ADMIN_SERVICE_FORM_FEATURE_KEYS.STANDARD_PRICE]: '25%',
          [ADMIN_SERVICE_FORM_FEATURE_KEYS.PREMIUM_PRICE]: '30%',
          [ADMIN_SERVICE_FORM_FEATURE_KEYS.NOTE_1]: 'Optional note',
          [ADMIN_SERVICE_FORM_FEATURE_KEYS.NOTE_2]: '',
        },
      ],
      [ADMIN_SERVICE_FORM_FIELDS.SIZES]: [
        {
          id: 'sz1',
          [ADMIN_SERVICE_FORM_SIZE_KEYS.SIZE]: '24',
          [ADMIN_SERVICE_FORM_SIZE_KEYS.MEASUREMENT_UNIT]: 'inch',
          [ADMIN_SERVICE_FORM_SIZE_KEYS.STANDARD_PRICE]: '$200.00',
          [ADMIN_SERVICE_FORM_SIZE_KEYS.PREMIUM_PRICE]: '$300.00',
        },
      ],
      [ADMIN_SERVICE_FORM_FIELDS.OPTIONS]: [
        {
          id: 'op1',
          [ADMIN_SERVICE_FORM_OPTION_KEYS.NAME]: 'Option A',
          [ADMIN_SERVICE_FORM_OPTION_KEYS.STANDARD_PRICE]: '$200.00',
          [ADMIN_SERVICE_FORM_OPTION_KEYS.PREMIUM_PRICE]: '$300.00',
        },
      ],
      [ADMIN_SERVICE_FORM_FIELDS.INCLUDED]: [
        {
          id: 'in1',
          [ADMIN_SERVICE_FORM_TEXT_LINE_KEYS.VALUE]:
            'Qualified technician for the booked service',
        },
      ],
      [ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED]: [
        {
          id: 'ex1',
          [ADMIN_SERVICE_FORM_TEXT_LINE_KEYS.VALUE]:
            'Cost of materials, fixtures, or replacement parts',
        },
      ],
    });

    expect(payload).toMatchObject({
      categoryId: 'cmwu8pc690001w5dsk09v4b87',
      subCategoryId: 'cmwu8pc8r0003w5dsqvw4yq95',
      title: 'Camera Installation',
      standardPrice: 75,
      premiumPrice: 100,
      isActive: true,
      features: [
        { tier: 'STANDARD', text: 'Secure fixture mounting' },
        { tier: 'PREMIUM', text: 'Priority scheduling' },
      ],
      extras: [
        expect.objectContaining({
          value: '24',
          standardKind: 'PERCENT',
          standardAmount: 25,
          premiumKind: 'PERCENT',
          premiumAmount: 30,
        }),
      ],
      sizes: [{ value: '24', measurementUnit: 'inch', standardPrice: 200, premiumPrice: 300 }],
      options: [{ name: 'Option A', standardPrice: 200, premiumPrice: 300 }],
    });
  });

  it('creates a service via POST /api/services form-data', async () => {
    const bannerFile = new File(['banner'], 'banner.png', { type: 'image/png' });
    const galleryFile = new File(['gallery'], 'gallery.png', { type: 'image/png' });

    httpMethods.post.mockResolvedValue({
      data: { success: true, service: API_SERVICE_DETAILS },
      error: null,
    });

    const formData = buildAdminServiceFormData({
      payload: { title: 'Camera Installation' },
      bannerFile,
      imageFiles: [galleryFile],
    });

    expect(formData.get('data')).toBe(JSON.stringify({ title: 'Camera Installation' }));
    expect(formData.get('banner')).toBe(bannerFile);
    expect(formData.getAll('images')).toEqual([galleryFile]);

    const result = await createAdminService({
      formValues: {
        [ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID]: 'c1',
        [ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID]: 'sc1',
        [ADMIN_SERVICE_FORM_FIELDS.TITLE]: 'Camera Installation',
        [ADMIN_SERVICE_FORM_FIELDS.SHORT_DESCRIPTION]: 'Short',
        [ADMIN_SERVICE_FORM_FIELDS.LONG_DESCRIPTION]: 'Long',
        [ADMIN_SERVICE_FORM_FIELDS.DURATION]: '1-2 hrs',
        [ADMIN_SERVICE_FORM_FIELDS.STANDARD_PRICE]: '75',
        [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_PRICE]: '100',
        [ADMIN_SERVICE_FORM_FIELDS.STANDARD_FEATURED]: [],
        [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_FEATURED]: [],
        [ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES]: [],
        [ADMIN_SERVICE_FORM_FIELDS.SIZES]: [],
        [ADMIN_SERVICE_FORM_FIELDS.OPTIONS]: [],
        [ADMIN_SERVICE_FORM_FIELDS.INCLUDED]: [],
        [ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED]: [],
      },
      bannerFile,
      imageFiles: [galleryFile],
    });

    expect(httpMethods.post).toHaveBeenCalledWith(
      API_ENDPOINTS.SERVICES.LIST,
      expect.any(FormData),
    );
    expect(result.error).toBeNull();
    expect(result.details.service.id).toBe(API_SERVICE_DETAILS.id);
  });

  it('updates a service via PATCH /api/services/:id form-data', async () => {
    const bannerFile = new File(['banner'], 'banner.png', { type: 'image/png' });

    httpMethods.patch.mockResolvedValue({
      data: { success: true, service: API_SERVICE_DETAILS },
      error: null,
    });

    const result = await updateAdminService(API_SERVICE_DETAILS.id, {
      formValues: {
        [ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID]: 'c1',
        [ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID]: 'sc1',
        [ADMIN_SERVICE_FORM_FIELDS.TITLE]: 'Camera Installation',
        [ADMIN_SERVICE_FORM_FIELDS.SHORT_DESCRIPTION]: 'Short',
        [ADMIN_SERVICE_FORM_FIELDS.LONG_DESCRIPTION]: 'Long',
        [ADMIN_SERVICE_FORM_FIELDS.DURATION]: '1-2 hrs',
        [ADMIN_SERVICE_FORM_FIELDS.STANDARD_PRICE]: '75',
        [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_PRICE]: '100',
        [ADMIN_SERVICE_FORM_FIELDS.STANDARD_FEATURED]: [],
        [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_FEATURED]: [],
        [ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES]: [],
        [ADMIN_SERVICE_FORM_FIELDS.SIZES]: [],
        [ADMIN_SERVICE_FORM_FIELDS.OPTIONS]: [],
        [ADMIN_SERVICE_FORM_FIELDS.INCLUDED]: [],
        [ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED]: [],
      },
      bannerFile,
      imageFiles: [],
      removeBanner: false,
    });

    expect(httpMethods.patch).toHaveBeenCalledWith(
      API_ENDPOINTS.SERVICES.BY_ID(API_SERVICE_DETAILS.id),
      expect.any(FormData),
    );
    expect(result.error).toBeNull();
    expect(result.details.service.id).toBe(API_SERVICE_DETAILS.id);
  });

  it('appends removeBanner when clearing an existing banner on update', () => {
    const formData = buildAdminServiceFormData({
      payload: { title: 'Camera Installation' },
      removeBanner: true,
    });

    expect(formData.get('removeBanner')).toBe('true');
    expect(formData.get('banner')).toBeNull();
  });

  it('deletes a service via DELETE /api/services/:id', async () => {
    httpMethods.delete.mockResolvedValue({
      data: { success: true },
      error: null,
    });

    const result = await deleteAdminService('s1');

    expect(httpMethods.delete).toHaveBeenCalledWith(API_ENDPOINTS.SERVICES.BY_ID('s1'));
    expect(result).toEqual({ success: true, error: null });
  });

  it('deletes a service image via DELETE /api/services/images/:imageId', async () => {
    httpMethods.delete.mockResolvedValue({
      data: { success: true },
      error: null,
    });

    const result = await deleteAdminServiceImage('img-gallery-1');

    expect(httpMethods.delete).toHaveBeenCalledWith(
      API_ENDPOINTS.SERVICES.IMAGE_BY_ID('img-gallery-1'),
    );
    expect(result).toEqual({ success: true, error: null });
  });
});
