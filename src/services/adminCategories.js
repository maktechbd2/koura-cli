import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';

const sortByOrder = (left, right) =>
  (Number(left.sortOrder) || 0) - (Number(right.sortOrder) || 0);

export const mapApiSubcategoryToItem = (subCategory, categoryId) => {
  if (!subCategory?.id) {
    return null;
  }

  return {
    id: subCategory.id,
    name: String(subCategory.name || '').trim() || subCategory.id,
    categoryId: categoryId || subCategory.categoryId || null,
    slug: subCategory.slug || '',
    sortOrder: Number(subCategory.sortOrder) || 0,
    isVisible: subCategory.isVisible !== false,
  };
};

export const mapApiCategoryToItem = (category) => {
  if (!category?.id) {
    return null;
  }

  const nestedSubs = Array.isArray(category.subCategories)
    ? category.subCategories
    : Array.isArray(category.subcategories)
      ? category.subcategories
      : [];

  return {
    id: category.id,
    name: String(category.name || '').trim() || category.id,
    slug: category.slug || '',
    sortOrder: Number(category.sortOrder) || 0,
    isVisible: category.isVisible !== false,
    subCategories: nestedSubs
      .map((subCategory) => mapApiSubcategoryToItem(subCategory, category.id))
      .filter(Boolean)
      .sort(sortByOrder),
  };
};

export const flattenCategoriesResponse = (categories) => {
  const mappedCategories = [];
  const mappedSubcategories = [];

  (Array.isArray(categories) ? categories : [])
    .map(mapApiCategoryToItem)
    .filter(Boolean)
    .sort(sortByOrder)
    .forEach((category) => {
      mappedCategories.push({
        id: category.id,
        name: category.name,
        slug: category.slug,
        sortOrder: category.sortOrder,
        isVisible: category.isVisible,
      });

      category.subCategories.forEach((subCategory) => {
        mappedSubcategories.push(subCategory);
      });
    });

  return {
    categories: mappedCategories,
    subcategories: mappedSubcategories,
  };
};

const extractCategoriesList = (data) => {
  if (Array.isArray(data?.categories)) {
    return data.categories;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
};

export const fetchAdminCategoriesList = async () => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.CATEGORIES.LIST);

  if (error) {
    return { categories: [], subcategories: [], error };
  }

  return {
    ...flattenCategoriesResponse(extractCategoriesList(data)),
    error: null,
  };
};

export const fetchAdminCategoryById = async (categoryId) => {
  if (!categoryId) {
    return { category: null, subcategories: [], error: { message: 'Missing category id' } };
  }

  const { data, error } = await httpMethods.get(API_ENDPOINTS.CATEGORIES.BY_ID(categoryId));

  if (error) {
    return { category: null, subcategories: [], error };
  }

  const mapped = mapApiCategoryToItem(data?.category ?? null);

  if (!mapped) {
    return { category: null, subcategories: [], error: { message: 'Category not found' } };
  }

  return {
    category: {
      id: mapped.id,
      name: mapped.name,
      slug: mapped.slug,
      sortOrder: mapped.sortOrder,
      isVisible: mapped.isVisible,
    },
    subcategories: mapped.subCategories,
    error: null,
  };
};

export const createAdminCategory = async ({ name } = {}) => {
  const { data, error } = await httpMethods.post(API_ENDPOINTS.CATEGORIES.LIST, {
    name: String(name || '').trim(),
  });

  if (error) {
    return { category: null, error };
  }

  const mapped = mapApiCategoryToItem(data?.category ?? null);

  return {
    category: mapped
      ? {
          id: mapped.id,
          name: mapped.name,
          slug: mapped.slug,
          sortOrder: mapped.sortOrder,
          isVisible: mapped.isVisible,
        }
      : null,
    error: null,
  };
};

export const deleteAdminCategory = async (categoryId) => {
  if (!categoryId) {
    return { error: { message: 'Missing category id' } };
  }

  const { error } = await httpMethods.delete(API_ENDPOINTS.CATEGORIES.BY_ID(categoryId));

  return { error: error ?? null };
};

export const createAdminSubcategory = async ({ categoryId, name } = {}) => {
  if (!categoryId) {
    return { subcategory: null, error: { message: 'Missing category id' } };
  }

  const { data, error } = await httpMethods.post(
    API_ENDPOINTS.CATEGORIES.SUBCATEGORIES(categoryId),
    { name: String(name || '').trim() },
  );

  if (error) {
    return { subcategory: null, error };
  }

  const rawSubcategory =
    data?.subCategory ??
    data?.subcategory ??
    (Array.isArray(data?.category?.subCategories)
      ? data.category.subCategories[data.category.subCategories.length - 1]
      : null);

  return {
    subcategory: mapApiSubcategoryToItem(rawSubcategory, categoryId),
    error: null,
  };
};

export const deleteAdminSubcategory = async (categoryId, subCategoryId) => {
  if (!categoryId || !subCategoryId) {
    return { error: { message: 'Missing category or subcategory id' } };
  }

  const { error } = await httpMethods.delete(
    API_ENDPOINTS.CATEGORIES.SUBCATEGORY_BY_ID(categoryId, subCategoryId),
  );

  return { error: error ?? null };
};

export const reorderAdminCategories = async (ids) => {
  const { data, error } = await httpMethods.put(API_ENDPOINTS.CATEGORIES.REORDER, {
    ids,
  });

  if (error) {
    return { categories: [], subcategories: [], error };
  }

  return {
    ...flattenCategoriesResponse(extractCategoriesList(data)),
    error: null,
  };
};

export const reorderAdminSubcategories = async ({ categoryId, ids } = {}) => {
  if (!categoryId) {
    return { category: null, error: { message: 'Missing category id' } };
  }

  const { data, error } = await httpMethods.put(
    API_ENDPOINTS.CATEGORIES.SUBCATEGORIES_REORDER(categoryId),
    { ids },
  );

  if (error) {
    return { category: null, error };
  }

  return {
    category: mapApiCategoryToItem(data?.category ?? null),
    error: null,
  };
};
