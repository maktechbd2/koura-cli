import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { act, renderHook, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import { ADMIN_AD_FORM_COPY } from '../../components/admin/adsForm/adsFormCopy';
import { ADMIN_SERVICE_FORM_FIELDS } from '../../components/admin/serviceForm/adminServiceFormData';
import { ROUTES } from '../../config';
import {
  createAdminAd,
  deleteAdminAdImage,
  fetchAdminAdById,
  updateAdminAd,
} from '../../services/adminAds';
import { fetchAdminCategories } from '../../services/adminServices';
import useAdminAdForm from '../useAdminAdForm';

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
  fetchAdminAdById: jest.fn(),
  createAdminAd: jest.fn(),
  updateAdminAd: jest.fn(),
  deleteAdminAdImage: jest.fn(),
}));

jest.mock('../../services/adminServices', () => ({
  fetchAdminCategories: jest.fn(),
}));

const API_DETAILS = {
  service: {
    id: 'cmwxasm6e0001w5xs1b5ftb23',
    title: 'Camera Installation',
    description: 'Professional security camera service',
    duration: '1-2 hrs',
    price: '75',
    image: 'https://example.com/ad.jpg',
    bannerUrl: 'https://example.com/ad.jpg',
    catalogTitle: 'Security',
    category: 'Security Camera Services',
    categoryId: 'cmwu8pcic000ew5dsbdbg70z4',
    subCategoryId: 'cmwu8pcjp000gw5ds18yloxx9',
  },
  packages: [
    { id: 'standard', title: 'Standard', price: 75, features: ['Secure fixture mounting'] },
    { id: 'premium', title: 'Premium', price: 100, features: ['Priority scheduling'] },
  ],
  overview: 'Secure mounting, reliable wiring, and a careful finish.',
  includedItems: ['Qualified technician for the booked service'],
  excludedItems: ['Cost of materials, fixtures, or replacement parts'],
  additionalFeatures: [],
  sizes: [],
  options: [],
  otherImages: [
    {
      id: 'img-gallery',
      name: 'image-1',
      previewUrl: 'https://example.com/gallery.jpg',
      isExisting: true,
    },
  ],
};

const renderCreateForm = () =>
  renderHook(() => useAdminAdForm(), {
    wrapper: ({ children }) => (
      <MemoryRouter initialEntries={[ROUTES.ADMIN_ADS_NEW]}>
        <Routes>
          <Route path={ROUTES.ADMIN_ADS_NEW} element={children} />
        </Routes>
      </MemoryRouter>
    ),
  });

const renderEditForm = (adId) =>
  renderHook(() => useAdminAdForm(), {
    wrapper: ({ children }) => (
      <MemoryRouter initialEntries={[`/admin/ads/${adId}/edit`]}>
        <Routes>
          <Route path="/admin/ads/:adId/edit" element={children} />
        </Routes>
      </MemoryRouter>
    ),
  });

describe('useAdminAdForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    fetchAdminCategories.mockResolvedValue({
      categories: [
        {
          id: 'cmwu8pcic000ew5dsbdbg70z4',
          label: 'Security',
          subCategories: [
            {
              id: 'cmwu8pcjp000gw5ds18yloxx9',
              label: 'Security Camera Services',
              categoryId: 'cmwu8pcic000ew5dsbdbg70z4',
            },
          ],
        },
      ],
      error: null,
    });
    global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
    global.URL.revokeObjectURL = jest.fn();
  });

  it('opens create mode with Ads page titles and list route', async () => {
    const { result } = renderCreateForm();

    await waitFor(() =>
      expect(result.current.categoryOptions[0]?.id).toBe('cmwu8pcic000ew5dsbdbg70z4'),
    );

    expect(result.current.copy.titles.create).toBe(ADMIN_AD_FORM_COPY.titles.create);
    expect(result.current.pageTitle).toBe(ADMIN_AD_FORM_COPY.titles.create);
    expect(result.current.listRoute).toBe(ROUTES.ADMIN_ADS);
    expect(result.current.isNotFound).toBe(false);
    expect(result.current.isLoadingDetails).toBe(false);
    expect(fetchAdminAdById).not.toHaveBeenCalled();
  });

  it('prefills edit mode from GET /api/ads/:id', async () => {
    fetchAdminAdById.mockResolvedValue({ details: API_DETAILS, error: null });

    const { result } = renderEditForm(API_DETAILS.service.id);

    await waitFor(() => expect(result.current.isLoadingDetails).toBe(false));

    expect(fetchAdminAdById).toHaveBeenCalledWith(API_DETAILS.service.id);
    expect(result.current.pageTitle).toBe(ADMIN_AD_FORM_COPY.titles.edit);
    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.TITLE]).toBe(
      API_DETAILS.service.title,
    );
    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID]).toBe(
      API_DETAILS.service.categoryId,
    );
    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID]).toBe(
      API_DETAILS.service.subCategoryId,
    );
    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE]?.previewUrl).toBe(
      API_DETAILS.service.image,
    );
  });

  it('creates an ad via POST /api/ads form-data', async () => {
    createAdminAd.mockResolvedValue({
      details: API_DETAILS,
      error: null,
    });

    const { result } = renderCreateForm();
    const includedId = result.current.values[ADMIN_SERVICE_FORM_FIELDS.INCLUDED][0].id;
    const notIncludedId = result.current.values[ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED][0].id;

    await waitFor(() =>
      expect(result.current.categoryOptions[0]?.id).toBe('cmwu8pcic000ew5dsbdbg70z4'),
    );

    act(() => {
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID)({
        target: { value: 'cmwu8pcic000ew5dsbdbg70z4' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID)({
        target: { value: 'cmwu8pcjp000gw5ds18yloxx9' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.DURATION)({
        target: { value: '1-2 hrs' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.STANDARD_PRICE)({
        target: { value: '$75.00' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.PREMIUM_PRICE)({
        target: { value: '$100.00' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.TITLE)({
        target: { value: 'Camera Installation' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.SHORT_DESCRIPTION)({
        target: { value: 'Professional security camera service' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.LONG_DESCRIPTION)({
        target: { value: 'Secure mounting, reliable wiring, and a careful finish.' },
      });
      result.current.onTextLineChange(ADMIN_SERVICE_FORM_FIELDS.INCLUDED)(includedId)({
        target: { value: 'Included' },
      });
      result.current.onTextLineChange(ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED)(notIncludedId)({
        target: { value: 'Excluded' },
      });
    });

    await act(async () => {
      await result.current.onBannerFilesSelected([
        new File(['banner'], 'banner.png', { type: 'image/png' }),
      ]);
    });

    await act(async () => {
      await result.current.onSubmit({ preventDefault: jest.fn() });
    });

    expect(createAdminAd).toHaveBeenCalledWith({
      formValues: expect.objectContaining({
        [ADMIN_SERVICE_FORM_FIELDS.TITLE]: 'Camera Installation',
        [ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID]: 'cmwu8pcic000ew5dsbdbg70z4',
      }),
      bannerFile: expect.any(File),
      imageFiles: [],
    });
    expect(toast.success).toHaveBeenCalledWith(ADMIN_AD_FORM_COPY.toasts.created);
    expect(mockNavigate).toHaveBeenCalledWith(ROUTES.ADMIN_ADS, { replace: true });
  });

  it('updates an ad via PATCH /api/ads/:id', async () => {
    fetchAdminAdById.mockResolvedValue({ details: API_DETAILS, error: null });
    updateAdminAd.mockResolvedValue({
      details: {
        ...API_DETAILS,
        service: { ...API_DETAILS.service, title: 'Camera Replacement' },
      },
      error: null,
    });

    const { result } = renderEditForm(API_DETAILS.service.id);

    await waitFor(() => expect(result.current.isLoadingDetails).toBe(false));

    act(() => {
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.TITLE)({
        target: { value: 'Camera Replacement' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.STANDARD_PRICE)({
        target: { value: '$90.00' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.PREMIUM_PRICE)({
        target: { value: '$140.00' },
      });
    });

    await act(async () => {
      await result.current.onSubmit({ preventDefault: jest.fn() });
    });

    expect(updateAdminAd).toHaveBeenCalledWith(API_DETAILS.service.id, {
      formValues: expect.objectContaining({
        [ADMIN_SERVICE_FORM_FIELDS.TITLE]: 'Camera Replacement',
        [ADMIN_SERVICE_FORM_FIELDS.STANDARD_PRICE]: '$90.00',
        [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_PRICE]: '$140.00',
      }),
      bannerFile: null,
      imageFiles: [],
      removeBanner: false,
      removeImageIds: [],
    });
    expect(toast.success).toHaveBeenCalledWith(ADMIN_AD_FORM_COPY.toasts.updated);
    expect(mockNavigate).toHaveBeenCalledWith(ROUTES.ADMIN_ADS, { replace: true });
  });

  it('deletes an existing gallery image via DELETE /api/ads/images/:imageId', async () => {
    fetchAdminAdById.mockResolvedValue({ details: API_DETAILS, error: null });
    deleteAdminAdImage.mockResolvedValue({ success: true, error: null });

    const { result } = renderEditForm(API_DETAILS.service.id);

    await waitFor(() => expect(result.current.isLoadingDetails).toBe(false));

    await act(async () => {
      await result.current.onRemoveOtherImage('img-gallery');
    });

    expect(deleteAdminAdImage).toHaveBeenCalledWith('img-gallery');
    expect(
      result.current.values[ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES].some(
        (image) => image.id === 'img-gallery',
      ),
    ).toBe(false);
    expect(toast.success).toHaveBeenCalledWith(ADMIN_AD_FORM_COPY.toasts.imageDeleted);
  });

  it('requires a banner before creating an ad', async () => {
    const { result } = renderCreateForm();

    await waitFor(() =>
      expect(result.current.categoryOptions[0]?.id).toBe('cmwu8pcic000ew5dsbdbg70z4'),
    );

    act(() => {
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID)({
        target: { value: 'cmwu8pcic000ew5dsbdbg70z4' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID)({
        target: { value: 'cmwu8pcjp000gw5ds18yloxx9' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.DURATION)({
        target: { value: '1-2 hrs' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.STANDARD_PRICE)({
        target: { value: '$75.00' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.PREMIUM_PRICE)({
        target: { value: '$125.00' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.TITLE)({
        target: { value: 'New Ad' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.SHORT_DESCRIPTION)({
        target: { value: 'Short' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.LONG_DESCRIPTION)({
        target: { value: 'Long' },
      });
    });

    await act(async () => {
      await result.current.onSubmit({ preventDefault: jest.fn() });
    });

    expect(result.current.errors[ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE]).toBe(
      ADMIN_AD_FORM_COPY.errors.bannerRequired,
    );
    expect(createAdminAd).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
  });
});
