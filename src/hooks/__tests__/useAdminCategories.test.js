import { act, renderHook, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import { CATEGORIES_COPY } from '../../components/admin/categories/categoriesCopy';
import {
  createAdminCategory,
  createAdminSubcategory,
  deleteAdminCategory,
  deleteAdminSubcategory,
  fetchAdminCategoriesList,
} from '../../services/adminCategories';
import useAdminCategories from '../useAdminCategories';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock('../../services/adminCategories', () => ({
  fetchAdminCategoriesList: jest.fn(),
  createAdminCategory: jest.fn(),
  createAdminSubcategory: jest.fn(),
  deleteAdminCategory: jest.fn(),
  deleteAdminSubcategory: jest.fn(),
}));

const API_STATE = {
  categories: [
    { id: 'cat-lighting', name: 'Lighting', slug: 'lighting', sortOrder: 1, isVisible: true },
    { id: 'cat-deck', name: 'Deck', slug: 'deck', sortOrder: 2, isVisible: true },
    { id: 'cat-security', name: 'Security', slug: 'security', sortOrder: 3, isVisible: true },
  ],
  subcategories: [
    {
      id: 'sub-indoor',
      name: 'Indoor Lighting',
      categoryId: 'cat-lighting',
      slug: 'indoor-lighting',
      sortOrder: 1,
      isVisible: true,
    },
    {
      id: 'sub-deck-repair',
      name: 'Deck Repair',
      categoryId: 'cat-deck',
      slug: 'deck-repair',
      sortOrder: 1,
      isVisible: true,
    },
  ],
  error: null,
};

describe('useAdminCategories', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    fetchAdminCategoriesList.mockResolvedValue(API_STATE);
  });

  it('loads categories from the API and selects the first category', async () => {
    const { result } = renderHook(() => useAdminCategories());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(fetchAdminCategoriesList).toHaveBeenCalled();
    expect(result.current.categories).toHaveLength(3);
    expect(result.current.selectedCategoryId).toBe('cat-lighting');
    expect(result.current.subcategories).toEqual([
      expect.objectContaining({ id: 'sub-indoor', name: 'Indoor Lighting' }),
    ]);
    expect(result.current.copy.title).toBe(CATEGORIES_COPY.title);
  });

  it('filters subcategories when selecting another category', async () => {
    const { result } = renderHook(() => useAdminCategories());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    act(() => {
      result.current.onSelectCategory('cat-deck');
    });

    expect(result.current.selectedCategoryId).toBe('cat-deck');
    expect(result.current.subcategories).toEqual([
      expect.objectContaining({ id: 'sub-deck-repair', name: 'Deck Repair' }),
    ]);
  });

  it('adds a category through the API after validating the draft name', async () => {
    createAdminCategory.mockResolvedValue({
      category: {
        id: 'cat-solar',
        name: 'Solar Panels',
        slug: 'solar-panels',
        sortOrder: 4,
        isVisible: true,
      },
      error: null,
    });

    const { result } = renderHook(() => useAdminCategories());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    act(() => {
      result.current.onOpenAddCategory();
    });

    act(() => {
      result.current.onSubmitAddModal({ preventDefault: jest.fn() });
    });

    expect(result.current.draftError).toBe(CATEGORIES_COPY.errors.required);
    expect(createAdminCategory).not.toHaveBeenCalled();

    act(() => {
      result.current.onDraftNameChange({ target: { value: 'Solar Panels' } });
    });

    await act(async () => {
      await result.current.onSubmitAddModal({ preventDefault: jest.fn() });
    });

    expect(createAdminCategory).toHaveBeenCalledWith({ name: 'Solar Panels' });
    expect(result.current.addModalKind).toBeNull();
    expect(result.current.categories.some((item) => item.name === 'Solar Panels')).toBe(
      true,
    );
    expect(toast.success).toHaveBeenCalledWith(CATEGORIES_COPY.toasts.categoryAdded);
  });

  it('prefills the subcategory modal with the selected category', async () => {
    const { result } = renderHook(() => useAdminCategories());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    act(() => {
      result.current.onSelectCategory('cat-deck');
    });

    act(() => {
      result.current.onOpenAddSubcategory();
    });

    expect(result.current.addModalKind).toBe('subcategory');
    expect(result.current.draftCategoryId).toBe('cat-deck');
  });

  it('requires a category before saving a subcategory', async () => {
    const { result } = renderHook(() => useAdminCategories());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    act(() => {
      result.current.onOpenAddSubcategory();
      result.current.onDraftCategoryChange({ target: { value: '' } });
      result.current.onDraftNameChange({ target: { value: 'Emergency Lighting' } });
    });

    await act(async () => {
      await result.current.onSubmitAddModal({ preventDefault: jest.fn() });
    });

    expect(result.current.draftCategoryError).toBe(CATEGORIES_COPY.errors.categoryRequired);
    expect(createAdminSubcategory).not.toHaveBeenCalled();
  });

  it('adds a subcategory under the category chosen in the modal', async () => {
    createAdminSubcategory.mockResolvedValue({
      subcategory: {
        id: 'sub-emergency',
        name: 'Emergency Lighting',
        categoryId: 'cat-security',
        slug: 'emergency-lighting',
        sortOrder: 1,
        isVisible: true,
      },
      error: null,
    });

    const { result } = renderHook(() => useAdminCategories());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    act(() => {
      result.current.onOpenAddSubcategory();
      result.current.onDraftCategoryChange({ target: { value: 'cat-security' } });
      result.current.onDraftNameChange({ target: { value: 'Emergency Lighting' } });
    });

    await act(async () => {
      await result.current.onSubmitAddModal({ preventDefault: jest.fn() });
    });

    expect(createAdminSubcategory).toHaveBeenCalledWith({
      categoryId: 'cat-security',
      name: 'Emergency Lighting',
    });
    expect(result.current.selectedCategoryId).toBe('cat-security');
    expect(
      result.current.subcategories.some((item) => item.name === 'Emergency Lighting'),
    ).toBe(true);
    expect(toast.success).toHaveBeenCalledWith(CATEGORIES_COPY.toasts.subcategoryAdded);
  });

  it('deletes categories through the API and clears nested subcategories', async () => {
    deleteAdminCategory.mockResolvedValue({ error: null });

    const { result } = renderHook(() => useAdminCategories());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.onDeleteCategory('cat-lighting');
    });

    expect(deleteAdminCategory).toHaveBeenCalledWith('cat-lighting');
    expect(result.current.categories.some((item) => item.id === 'cat-lighting')).toBe(
      false,
    );
    expect(result.current.selectedCategoryId).toBe('cat-deck');
    expect(toast.success).toHaveBeenCalledWith(CATEGORIES_COPY.toasts.categoryDeleted);
  });

  it('deletes a subcategory through the nested API endpoint', async () => {
    deleteAdminSubcategory.mockResolvedValue({ error: null });

    const { result } = renderHook(() => useAdminCategories());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.onDeleteSubcategory('sub-indoor');
    });

    expect(deleteAdminSubcategory).toHaveBeenCalledWith('cat-lighting', 'sub-indoor');
    expect(result.current.subcategories.some((item) => item.id === 'sub-indoor')).toBe(
      false,
    );
    expect(toast.success).toHaveBeenCalledWith(CATEGORIES_COPY.toasts.subcategoryDeleted);
  });

  it('reorders categories by drag target id', async () => {
    const { result } = renderHook(() => useAdminCategories());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const [first, second] = result.current.categories;

    act(() => {
      result.current.onReorderCategory(first.id, second.id);
    });

    expect(result.current.categories[0].id).toBe(second.id);
    expect(result.current.categories[1].id).toBe(first.id);
  });
});
