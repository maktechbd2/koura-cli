import { act, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ADMIN_SERVICE_FORM_COPY } from '../../components/admin/serviceForm/adminServiceFormCopy';
import {
  ADMIN_SERVICE_FORM_FEATURE_KEYS,
  ADMIN_SERVICE_FORM_FIELDS,
  ADMIN_SERVICE_FORM_MODE,
  ADMIN_SERVICE_FORM_OPTION_KEYS,
  ADMIN_SERVICE_FORM_SIZE_KEYS,
  ADMIN_SERVICE_FORM_TEXT_LINE_KEYS,
} from '../../components/admin/serviceForm/adminServiceFormData';
import { buildAdminServiceDetailsRoute, ROUTES } from '../../config';
import {
  createAdminService,
  deleteAdminServiceImage,
  fetchAdminCategories,
  fetchAdminServiceById,
  updateAdminService,
} from '../../services/adminServices';
import useAdminServiceForm from '../useAdminServiceForm';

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

jest.mock('../../services/adminServices', () => ({
  createAdminService: jest.fn(),
  deleteAdminServiceImage: jest.fn(),
  fetchAdminCategories: jest.fn(),
  fetchAdminServiceById: jest.fn(),
  updateAdminService: jest.fn(),
}));

const apiDetails = {
  service: {
    id: 'cmwvr7qpk000lw5lcdhoomkqo',
    title: 'Camera Installation',
    description: 'Professional security camera service',
    duration: '1-2 hrs',
    price: '75',
    catalogTitle: 'Lighting',
    category: 'Indoor Lighting',
    categoryId: 'cmwu8pc690001w5dsk09v4b87',
    subCategoryId: 'cmwu8pc8r0003w5dsqvw4yq95',
    image: 'https://example.com/banner.jpg',
  },
  packages: [
    {
      id: 'standard',
      title: 'Standard Price',
      price: 75,
      features: ['Secure fixture mounting'],
    },
    {
      id: 'premium',
      title: 'Premium Price',
      price: 100,
      features: ['Priority scheduling'],
    },
  ],
  overview: 'Secure mounting, reliable wiring, and a careful finish.',
  includedItems: ['Qualified technician for the booked service'],
  excludedItems: ['Cost of materials, fixtures, or replacement parts'],
  additionalFeatures: [],
  sizes: [],
  options: [],
  otherImages: [],
};

const renderFormHook = (initialPath) =>
  renderHook(() => useAdminServiceForm(), {
    wrapper: ({ children }) => (
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path={ROUTES.ADMIN_SERVICE_NEW} element={children} />
          <Route path={ROUTES.ADMIN_SERVICE_EDIT} element={children} />
          <Route path={ROUTES.ADMIN_SERVICES} element={<div>services</div>} />
          <Route path={ROUTES.ADMIN_SERVICE_DETAILS} element={<div>details</div>} />
          <Route path={ROUTES.SERVICE_DETAILS} element={<div>service-details</div>} />
        </Routes>
      </MemoryRouter>
    ),
  });

describe('useAdminServiceForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    fetchAdminCategories.mockResolvedValue({
      categories: [
        {
          id: 'cmwu8pc690001w5dsk09v4b87',
          label: 'Lighting',
          subCategories: [
            {
              id: 'cmwu8pc8r0003w5dsqvw4yq95',
              label: 'Indoor Lighting',
              categoryId: 'cmwu8pc690001w5dsk09v4b87',
            },
          ],
        },
      ],
      error: null,
    });
    global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
    global.URL.revokeObjectURL = jest.fn();
  });

  it('starts in create mode on the new route', async () => {
    const { result } = renderFormHook(ROUTES.ADMIN_SERVICE_NEW);

    await waitFor(() =>
      expect(result.current.categoryOptions[0]?.id).toBe('cmwu8pc690001w5dsk09v4b87'),
    );

    expect(result.current.mode).toBe(ADMIN_SERVICE_FORM_MODE.CREATE);
    expect(result.current.pageTitle).toBe(ADMIN_SERVICE_FORM_COPY.titles.create);
    expect(result.current.isNotFound).toBe(false);
    expect(result.current.isLoadingDetails).toBe(false);
    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.TITLE]).toBe('');
    expect(fetchAdminServiceById).not.toHaveBeenCalled();
  });

  it('prefills edit mode from GET /api/services/:id', async () => {
    fetchAdminServiceById.mockResolvedValue({ details: apiDetails, error: null });

    const { result } = renderFormHook(`/admin/services/${apiDetails.service.id}/edit`);

    await waitFor(() => expect(result.current.isLoadingDetails).toBe(false));

    expect(fetchAdminServiceById).toHaveBeenCalledWith(apiDetails.service.id);
    expect(result.current.mode).toBe(ADMIN_SERVICE_FORM_MODE.EDIT);
    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.TITLE]).toBe(
      apiDetails.service.title,
    );
    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID]).toBe(
      apiDetails.service.categoryId,
    );
    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID]).toBe(
      apiDetails.service.subCategoryId,
    );
  });

  it('creates a service via POST /api/services form-data', async () => {
    createAdminService.mockResolvedValue({
      details: apiDetails,
      error: null,
    });

    const { result } = renderFormHook(ROUTES.ADMIN_SERVICE_NEW);
    const includedId = result.current.values[ADMIN_SERVICE_FORM_FIELDS.INCLUDED][0].id;
    const notIncludedId = result.current.values[ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED][0].id;

    await waitFor(() =>
      expect(result.current.categoryOptions[0]?.id).toBe('cmwu8pc690001w5dsk09v4b87'),
    );

    act(() => {
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID)({
        target: { value: 'cmwu8pc690001w5dsk09v4b87' },
      });
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID)({
        target: { value: 'cmwu8pc8r0003w5dsqvw4yq95' },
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

    expect(createAdminService).toHaveBeenCalledWith({
      formValues: expect.objectContaining({
        [ADMIN_SERVICE_FORM_FIELDS.TITLE]: 'Camera Installation',
        [ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID]: 'cmwu8pc690001w5dsk09v4b87',
      }),
      bannerFile: expect.any(File),
      imageFiles: [],
    });
    expect(toast.success).toHaveBeenCalledWith(ADMIN_SERVICE_FORM_COPY.toasts.created);
    expect(mockNavigate).toHaveBeenCalledWith(
      buildAdminServiceDetailsRoute(apiDetails.service.id),
      { replace: true },
    );
  });

  it('updates a service via PATCH /api/services/:id form-data', async () => {
    fetchAdminServiceById.mockResolvedValue({ details: apiDetails, error: null });
    updateAdminService.mockResolvedValue({
      details: {
        ...apiDetails,
        service: { ...apiDetails.service, title: 'Updated Camera Installation' },
      },
      error: null,
    });

    const { result } = renderFormHook(`/admin/services/${apiDetails.service.id}/edit`);

    await waitFor(() => expect(result.current.isLoadingDetails).toBe(false));

    act(() => {
      result.current.onFieldChange(ADMIN_SERVICE_FORM_FIELDS.TITLE)({
        target: { value: 'Updated Camera Installation' },
      });
    });

    await act(async () => {
      await result.current.onSubmit({ preventDefault: jest.fn() });
    });

    expect(updateAdminService).toHaveBeenCalledWith(apiDetails.service.id, {
      formValues: expect.objectContaining({
        [ADMIN_SERVICE_FORM_FIELDS.TITLE]: 'Updated Camera Installation',
      }),
      bannerFile: null,
      imageFiles: [],
      removeBanner: false,
    });
    expect(toast.success).toHaveBeenCalledWith(ADMIN_SERVICE_FORM_COPY.toasts.updated);
    expect(mockNavigate).toHaveBeenCalledWith(
      buildAdminServiceDetailsRoute(apiDetails.service.id),
      { replace: true },
    );
  });

  it('deletes an existing gallery image via DELETE /api/services/images/:imageId', async () => {
    fetchAdminServiceById.mockResolvedValue({
      details: {
        ...apiDetails,
        otherImages: [
          {
            id: 'img-gallery-1',
            name: 'image-1',
            previewUrl: 'https://example.com/gallery.avif',
            isExisting: true,
          },
        ],
      },
      error: null,
    });
    deleteAdminServiceImage.mockResolvedValue({ success: true, error: null });

    const { result } = renderFormHook(`/admin/services/${apiDetails.service.id}/edit`);

    await waitFor(() => expect(result.current.isLoadingDetails).toBe(false));
    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES]).toHaveLength(1);

    await act(async () => {
      await result.current.onRemoveOtherImage('img-gallery-1');
    });

    expect(deleteAdminServiceImage).toHaveBeenCalledWith('img-gallery-1');
    expect(toast.success).toHaveBeenCalledWith(ADMIN_SERVICE_FORM_COPY.toasts.imageDeleted);
    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES]).toHaveLength(0);
  });

  it('keeps an existing gallery image when delete fails', async () => {
    fetchAdminServiceById.mockResolvedValue({
      details: {
        ...apiDetails,
        otherImages: [
          {
            id: 'img-gallery-1',
            name: 'image-1',
            previewUrl: 'https://example.com/gallery.avif',
            isExisting: true,
          },
        ],
      },
      error: null,
    });
    deleteAdminServiceImage.mockResolvedValue({
      success: false,
      error: { message: 'Delete failed' },
    });

    const { result } = renderFormHook(`/admin/services/${apiDetails.service.id}/edit`);

    await waitFor(() => expect(result.current.isLoadingDetails).toBe(false));

    await act(async () => {
      await result.current.onRemoveOtherImage('img-gallery-1');
    });

    expect(toast.error).toHaveBeenCalledWith('Delete failed');
    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES]).toHaveLength(1);
  });

  it('marks missing edit targets as not found', async () => {
    fetchAdminServiceById.mockResolvedValue({
      details: null,
      error: { message: 'Not found' },
    });

    const { result } = renderFormHook('/admin/services/missing-service/edit');

    await waitFor(() => expect(result.current.isLoadingDetails).toBe(false));

    expect(result.current.isNotFound).toBe(true);
    expect(toast.error).toHaveBeenCalledWith('Not found');
  });

  it('appends and updates Additional Feature and Sizes rows', () => {
    const { result } = renderFormHook(ROUTES.ADMIN_SERVICE_NEW);
    const firstFeatureId =
      result.current.values[ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES][0].id;
    const firstSizeId = result.current.values[ADMIN_SERVICE_FORM_FIELDS.SIZES][0].id;

    act(() => {
      result.current.onAdditionalFeatureChange(
        firstFeatureId,
        ADMIN_SERVICE_FORM_FEATURE_KEYS.NAME,
      )({
        target: { value: '24 Inch' },
      });
      result.current.onSizeChange(firstSizeId, ADMIN_SERVICE_FORM_SIZE_KEYS.SIZE)({
        target: { value: '36 Inch' },
      });
      result.current.onAddAdditionalFeature();
      result.current.onAddSize();
    });

    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES]).toHaveLength(2);
    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.SIZES]).toHaveLength(2);
  });

  it('appends and updates Options rows', () => {
    const { result } = renderFormHook(ROUTES.ADMIN_SERVICE_NEW);
    const firstOptionId = result.current.values[ADMIN_SERVICE_FORM_FIELDS.OPTIONS][0].id;

    act(() => {
      result.current.onOptionChange(firstOptionId, ADMIN_SERVICE_FORM_OPTION_KEYS.NAME)({
        target: { value: 'Option A' },
      });
      result.current.onAddOption();
    });

    expect(result.current.values[ADMIN_SERVICE_FORM_FIELDS.OPTIONS]).toHaveLength(2);
    expect(
      result.current.values[ADMIN_SERVICE_FORM_FIELDS.OPTIONS][0][
        ADMIN_SERVICE_FORM_OPTION_KEYS.NAME
      ],
    ).toBe('Option A');
  });
});
