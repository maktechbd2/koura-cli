import { API_ENDPOINTS } from '../httpEndpoint';
import { httpMethods } from '../httpMethods';
import {
  createAdminCategory,
  createAdminSubcategory,
  deleteAdminCategory,
  deleteAdminSubcategory,
  fetchAdminCategoriesList,
  fetchAdminCategoryById,
  flattenCategoriesResponse,
  mapApiCategoryToItem,
} from '../adminCategories';

jest.mock('../httpMethods', () => ({
  httpMethods: {
    get: jest.fn(),
    post: jest.fn(),
    delete: jest.fn(),
  },
}));

const API_CATEGORIES = [
  {
    id: 'cat-lighting',
    name: 'Lighting',
    slug: 'lighting',
    sortOrder: 1,
    isVisible: true,
    subCategories: [
      {
        id: 'sub-indoor',
        name: 'Indoor Lighting',
        slug: 'indoor-lighting',
        sortOrder: 1,
        isVisible: true,
      },
      {
        id: 'sub-outdoor',
        name: 'Outdoor Lighting',
        slug: 'outdoor-lighting',
        sortOrder: 2,
        isVisible: true,
      },
    ],
  },
  {
    id: 'cat-security',
    name: 'Security',
    slug: 'security',
    sortOrder: 2,
    isVisible: true,
    subCategories: [],
  },
];

describe('adminCategories', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('maps and flattens API categories for the admin page', () => {
    const mapped = mapApiCategoryToItem(API_CATEGORIES[0]);
    expect(mapped).toMatchObject({
      id: 'cat-lighting',
      name: 'Lighting',
      slug: 'lighting',
    });
    expect(mapped.subCategories[0]).toMatchObject({
      id: 'sub-indoor',
      name: 'Indoor Lighting',
      categoryId: 'cat-lighting',
    });

    const flattened = flattenCategoriesResponse(API_CATEGORIES);
    expect(flattened.categories).toEqual([
      expect.objectContaining({ id: 'cat-lighting', name: 'Lighting' }),
      expect.objectContaining({ id: 'cat-security', name: 'Security' }),
    ]);
    expect(flattened.subcategories).toEqual([
      expect.objectContaining({ id: 'sub-indoor', categoryId: 'cat-lighting' }),
      expect.objectContaining({ id: 'sub-outdoor', categoryId: 'cat-lighting' }),
    ]);
  });

  it('fetches categories from /api/categories', async () => {
    httpMethods.get.mockResolvedValue({
      data: { success: true, categories: API_CATEGORIES },
      error: null,
    });

    const result = await fetchAdminCategoriesList();

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.CATEGORIES.LIST);
    expect(result.error).toBeNull();
    expect(result.categories).toHaveLength(2);
    expect(result.subcategories).toHaveLength(2);
  });

  it('fetches a category by id from /api/categories/:id', async () => {
    httpMethods.get.mockResolvedValue({
      data: { success: true, category: API_CATEGORIES[0] },
      error: null,
    });

    const result = await fetchAdminCategoryById('cat-lighting');

    expect(httpMethods.get).toHaveBeenCalledWith(
      API_ENDPOINTS.CATEGORIES.BY_ID('cat-lighting'),
    );
    expect(result.category).toMatchObject({ id: 'cat-lighting', name: 'Lighting' });
    expect(result.subcategories).toHaveLength(2);
  });

  it('creates a category via POST /api/categories', async () => {
    httpMethods.post.mockResolvedValue({
      data: {
        success: true,
        category: {
          id: 'cat-painting',
          name: 'Painting2',
          slug: 'painting2',
          sortOrder: 16,
          isVisible: true,
          subCategories: [],
        },
      },
      error: null,
    });

    const result = await createAdminCategory({ name: 'Painting2' });

    expect(httpMethods.post).toHaveBeenCalledWith(API_ENDPOINTS.CATEGORIES.LIST, {
      name: 'Painting2',
    });
    expect(result.category).toMatchObject({
      id: 'cat-painting',
      name: 'Painting2',
    });
  });

  it('deletes a category via DELETE /api/categories/:id', async () => {
    httpMethods.delete.mockResolvedValue({ data: { success: true }, error: null });

    const result = await deleteAdminCategory('cat-lighting');

    expect(httpMethods.delete).toHaveBeenCalledWith(
      API_ENDPOINTS.CATEGORIES.BY_ID('cat-lighting'),
    );
    expect(result.error).toBeNull();
  });

  it('creates a subcategory under a category', async () => {
    httpMethods.post.mockResolvedValue({
      data: {
        success: true,
        subCategory: {
          id: 'sub-wall',
          name: 'Wall Painting',
          slug: 'wall-painting',
          sortOrder: 1,
          isVisible: true,
        },
      },
      error: null,
    });

    const result = await createAdminSubcategory({
      categoryId: 'cat-painting',
      name: 'Wall Painting',
    });

    expect(httpMethods.post).toHaveBeenCalledWith(
      API_ENDPOINTS.CATEGORIES.SUBCATEGORIES('cat-painting'),
      { name: 'Wall Painting' },
    );
    expect(result.subcategory).toMatchObject({
      id: 'sub-wall',
      name: 'Wall Painting',
      categoryId: 'cat-painting',
    });
  });

  it('deletes a subcategory via nested delete endpoint', async () => {
    httpMethods.delete.mockResolvedValue({ data: { success: true }, error: null });

    const result = await deleteAdminSubcategory('cat-lighting', 'sub-indoor');

    expect(httpMethods.delete).toHaveBeenCalledWith(
      API_ENDPOINTS.CATEGORIES.SUBCATEGORY_BY_ID('cat-lighting', 'sub-indoor'),
    );
    expect(result.error).toBeNull();
  });
});
