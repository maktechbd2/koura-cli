import { CATEGORY_ITEMS } from '../components/home/landingData';
import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';
import { mapApiCategoryToItem } from './adminCategories';

const PRESENTATION_BY_TITLE = new Map(
  CATEGORY_ITEMS.map((item) => [item.title.toLowerCase(), item]),
);
const PRESENTATION_BY_SLUG = new Map(CATEGORY_ITEMS.map((item) => [item.id, item]));

let publicCategoriesCache = null;
let publicCategoriesRequest = null;
const listeners = new Set();

const notifyPublicCategories = (categories) => {
  listeners.forEach((listener) => listener(categories));
};

const resolvePresentation = (category) => {
  const titleKey = String(category?.name || '')
    .trim()
    .toLowerCase();
  const slugKey = String(category?.slug || '')
    .trim()
    .toLowerCase();

  return PRESENTATION_BY_TITLE.get(titleKey) || PRESENTATION_BY_SLUG.get(slugKey) || null;
};

export const mapApiCategoryToPublicItem = (category) => {
  const mapped = mapApiCategoryToItem(category);

  if (!mapped || mapped.isVisible === false) {
    return null;
  }

  const presentation = resolvePresentation(mapped);

  if (!presentation) {
    return null;
  }

  return {
    ...presentation,
    id: mapped.id,
    title: mapped.name,
    slug: mapped.slug,
    sortOrder: mapped.sortOrder,
    subCategories: mapped.subCategories.filter((subCategory) => subCategory.isVisible !== false),
  };
};

export const clearPublicCategoriesCache = () => {
  publicCategoriesCache = null;
  publicCategoriesRequest = null;
};

export const subscribePublicCategories = (listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const fetchPublicCategories = async ({ force = false } = {}) => {
  if (!force && publicCategoriesCache) {
    return { categories: publicCategoriesCache, error: null };
  }

  if (!force && publicCategoriesRequest) {
    return publicCategoriesRequest;
  }

  publicCategoriesRequest = (async () => {
    const { data, error } = await httpMethods.get(API_ENDPOINTS.CATEGORIES.LIST);

    if (error) {
      publicCategoriesRequest = null;
      return {
        categories: publicCategoriesCache || CATEGORY_ITEMS,
        error,
      };
    }

    const categories = (Array.isArray(data?.categories) ? data.categories : [])
      .map(mapApiCategoryToPublicItem)
      .filter(Boolean);

    publicCategoriesCache = categories.length > 0 ? categories : CATEGORY_ITEMS;
    publicCategoriesRequest = null;
    notifyPublicCategories(publicCategoriesCache);

    return { categories: publicCategoriesCache, error: null };
  })();

  return publicCategoriesRequest;
};

export const refreshPublicCategories = async () => {
  clearPublicCategoriesCache();
  return fetchPublicCategories({ force: true });
};

export const orderNamesByPreferredList = (names, preferredNames) => {
  const remaining = [...names];
  const ordered = [];

  preferredNames.forEach((name) => {
    const index = remaining.findIndex(
      (item) => item.toLowerCase() === String(name).toLowerCase(),
    );

    if (index >= 0) {
      ordered.push(remaining[index]);
      remaining.splice(index, 1);
    }
  });

  return [...ordered, ...remaining];
};
