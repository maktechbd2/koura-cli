import {
  ADMIN_SERVICE_FORM_FEATURE_KEYS,
  ADMIN_SERVICE_FORM_FIELDS,
  ADMIN_SERVICE_FORM_OPTION_KEYS,
  ADMIN_SERVICE_FORM_SIZE_KEYS,
  ADMIN_SERVICE_FORM_TEXT_LINE_KEYS,
} from '../components/admin/serviceForm/adminServiceFormData';
import {
  buildEmptyRatingDistribution,
  buildRatingSummaryFromApi,
} from '../components/admin/serviceDetails/adminServiceDetailsUtils';
import { SERVICE_DETAILS_CONTENT } from '../components/serviceDetails/serviceDetailsCopy';
import { SERVICE_PACKAGES } from '../components/serviceDetails/serviceDetailsData';
import { POSTED_MEDIA_DEFAULT_IMAGE } from './postedMediaStore';
import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';

const FEATURE_TIER = {
  STANDARD: 'STANDARD',
  PREMIUM: 'PREMIUM',
};

const IMAGE_KIND = {
  BANNER: 'BANNER',
  GALLERY: 'GALLERY',
};

const formatServiceRating = (ratingAvg, ratingCount) => {
  const avg = String(ratingAvg ?? '0').trim() || '0';
  const count = Number(ratingCount) || 0;
  return `${avg} (${count})`;
};

const toMoneyNumber = (value) => {
  const numeric = Number(String(value ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(numeric) ? numeric : 0;
};

const formatFormPrice = (value, kind) => {
  const amount = String(value ?? '').trim();
  if (!amount) {
    return '';
  }

  if (String(kind || '').toUpperCase() === 'PERCENT') {
    return `${amount}%`;
  }

  const numeric = toMoneyNumber(amount);
  return Number.isFinite(numeric) ? `$${numeric.toFixed(2)}` : amount;
};

const mapFeatureTexts = (features, tier) =>
  (Array.isArray(features) ? features : [])
    .filter((feature) => String(feature?.tier || '').toUpperCase() === tier)
    .map((feature) => String(feature?.text || '').trim())
    .filter(Boolean);

export const mapApiServiceToCard = (service) => {
  if (!service) {
    return null;
  }

  const title = String(service.title || '').trim();
  const categoryName = String(service.category?.name || service.catalogTitle || '').trim();
  const subCategoryName = String(
    service.subCategory?.name || service.subcategory || service.category || '',
  ).trim();
  const image = service.bannerUrl || service.image || POSTED_MEDIA_DEFAULT_IMAGE;
  const price = String(service.standardPrice ?? service.price ?? '').trim() || '0';

  return {
    id: service.id,
    slug: service.slug || '',
    title,
    description: String(service.shortDescription || service.description || '').trim(),
    duration: String(service.durationLabel || service.duration || '').trim(),
    price,
    rating: formatServiceRating(service.ratingAvg, service.ratingCount),
    ratingAvg: service.ratingAvg ?? '0',
    ratingCount: Number(service.ratingCount) || 0,
    image,
    imageAlt: title ? `${title} banner` : 'Service banner',
    bannerUrl: service.bannerUrl || null,
    catalogTitle: categoryName,
    category: subCategoryName || categoryName,
    subcategory: subCategoryName,
    categoryId: service.category?.id || null,
    subCategoryId: service.subCategory?.id || null,
    standardPrice: String(service.standardPrice ?? '').trim(),
    premiumPrice: String(service.premiumPrice ?? '').trim(),
    isActive: Boolean(service.isActive),
    createdAt: service.createdAt || null,
  };
};

export const mapApiServiceToDetails = (service) => {
  const card = mapApiServiceToCard(service);

  if (!card) {
    return null;
  }

  const images = Array.isArray(service.images) ? service.images : [];
  const galleryUrls = images
    .filter((image) => {
      const kind = String(image?.kind || '').toUpperCase();
      return kind === IMAGE_KIND.GALLERY || kind === IMAGE_KIND.BANNER;
    })
    .map((image) => image?.url)
    .filter(Boolean);
  const uniqueGalleryUrls = [...new Set(galleryUrls.length > 0 ? galleryUrls : [card.image])];

  const standardFeatures = mapFeatureTexts(service.features, FEATURE_TIER.STANDARD);
  const premiumFeatures = mapFeatureTexts(service.features, FEATURE_TIER.PREMIUM);

  return {
    service: card,
    packages: [
      {
        id: SERVICE_PACKAGES.STANDARD,
        title: SERVICE_DETAILS_CONTENT.packages.standardTitle,
        price: toMoneyNumber(service.standardPrice ?? card.price),
        features: standardFeatures,
      },
      {
        id: SERVICE_PACKAGES.PREMIUM,
        title: SERVICE_DETAILS_CONTENT.packages.premiumTitle,
        price: toMoneyNumber(service.premiumPrice),
        features: premiumFeatures,
      },
    ],
    overview: String(service.longDescription || service.shortDescription || '').trim(),
    includedItems: (Array.isArray(service.included) ? service.included : [])
      .map((item) => String(item || '').trim())
      .filter(Boolean),
    excludedItems: (Array.isArray(service.excluded) ? service.excluded : [])
      .map((item) => String(item || '').trim())
      .filter(Boolean),
    additionalFeatures: (Array.isArray(service.extras) ? service.extras : []).map((extra) => ({
      id: extra.id,
      name: String(extra.value ?? '').trim(),
      measurementUnit: String(extra.measurementUnit ?? '').trim(),
      quantity: String(extra.quantity ?? '').trim(),
      standardPrice: formatFormPrice(extra.standardAmount, extra.standardKind),
      premiumPrice: formatFormPrice(extra.premiumAmount, extra.premiumKind),
      note1: String(extra.note1 ?? '').trim(),
      note2: String(extra.note2 ?? '').trim(),
    })),
    sizes: (Array.isArray(service.sizes) ? service.sizes : []).map((size) => ({
      id: size.id,
      size: String(size.value ?? '').trim(),
      measurementUnit: String(size.measurementUnit ?? '').trim(),
      standardPrice: formatFormPrice(size.standardPrice),
      premiumPrice: formatFormPrice(size.premiumPrice),
    })),
    options: (Array.isArray(service.options) ? service.options : []).map((option) => ({
      id: option.id,
      name: String(option.name ?? '').trim(),
      standardPrice: formatFormPrice(option.standardPrice),
      premiumPrice: formatFormPrice(option.premiumPrice),
    })),
    otherImages: images
      .filter((image) => String(image?.kind || '').toUpperCase() === IMAGE_KIND.GALLERY)
      .map((image, index) => ({
        id: image.id || `gallery-${index}`,
        name: `image-${index + 1}`,
        previewUrl: image.url,
        isExisting: true,
      })),
    galleryImages: uniqueGalleryUrls,
    ratingSummary: buildRatingSummaryFromApi(service.ratingAvg, service.ratingCount),
    ratingDistribution: buildEmptyRatingDistribution(),
    reviews: Array.isArray(service.reviews) ? service.reviews : [],
  };
};

const adminServicesCache = new Map();

const adminServicesCacheKey = ({
  page = 1,
  limit = 8,
  categoryId = '',
  subCategoryId = '',
} = {}) => `${page}:${limit}:${categoryId || ''}:${subCategoryId || ''}`;

export const readAdminServicesCache = ({
  page = 1,
  limit = 8,
  categoryId = '',
  subCategoryId = '',
} = {}) =>
  adminServicesCache.get(
    adminServicesCacheKey({ page, limit, categoryId, subCategoryId }),
  ) ?? null;

export const removeAdminServiceFromCache = (serviceId) => {
  if (!serviceId) {
    return;
  }

  adminServicesCache.forEach((cached, key) => {
    const nextServices = cached.services.filter((service) => service.id !== serviceId);
    const removedCount = cached.services.length - nextServices.length;

    adminServicesCache.set(key, {
      ...cached,
      services: nextServices,
      total: Math.max(0, cached.total - removedCount),
    });
  });
};

export const fetchAdminServices = async ({
  page = 1,
  limit = 8,
  categoryId = '',
  subCategoryId = '',
} = {}) => {
  const params = { page, limit };

  if (categoryId) {
    params.categoryId = categoryId;
  }

  if (subCategoryId) {
    params.subCategoryId = subCategoryId;
  }

  const { data, error } = await httpMethods.get(API_ENDPOINTS.SERVICES.LIST, {
    params,
  });

  if (error) {
    return { services: [], total: 0, page, limit, categoryId, subCategoryId, error };
  }

  const services = (Array.isArray(data?.services) ? data.services : [])
    .map(mapApiServiceToCard)
    .filter(Boolean);

  const result = {
    services,
    total: Number(data?.total) || services.length,
    page: Number(data?.page) || page,
    limit: Number(data?.limit) || limit,
    categoryId,
    subCategoryId,
    error: null,
  };

  adminServicesCache.set(
    adminServicesCacheKey({
      page: result.page,
      limit: result.limit,
      categoryId,
      subCategoryId,
    }),
    result,
  );

  return result;
};

export const fetchAdminServiceById = async (serviceId) => {
  if (!serviceId) {
    return { details: null, error: { message: 'Missing service id' } };
  }

  const { data, error } = await httpMethods.get(API_ENDPOINTS.SERVICES.BY_ID(serviceId));

  if (error) {
    return { details: null, error };
  }

  return {
    details: mapApiServiceToDetails(data?.service ?? null),
    error: null,
  };
};

export const mapApiCategoryToOption = (category) => {
  if (!category?.id) {
    return null;
  }

  const subCategories = Array.isArray(category.subCategories)
    ? category.subCategories
    : Array.isArray(category.subcategories)
      ? category.subcategories
      : [];

  return {
    id: category.id,
    label: String(category.name || category.label || '').trim() || category.id,
    subCategories: subCategories
      .map((subCategory) => {
        if (!subCategory?.id) {
          return null;
        }

        return {
          id: subCategory.id,
          label: String(subCategory.name || subCategory.label || '').trim() || subCategory.id,
          categoryId: category.id,
        };
      })
      .filter(Boolean),
  };
};

export const fetchAdminCategories = async () => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.CATEGORIES.LIST);

  if (error) {
    return { categories: [], error };
  }

  const categories = (
    Array.isArray(data?.categories)
      ? data.categories
      : Array.isArray(data?.data)
        ? data.data
        : []
  )
    .map(mapApiCategoryToOption)
    .filter(Boolean);

  return { categories, error: null };
};

const textLineValues = (rows) =>
  (Array.isArray(rows) ? rows : [])
    .map((row) => String(row?.[ADMIN_SERVICE_FORM_TEXT_LINE_KEYS.VALUE] ?? '').trim())
    .filter(Boolean);

const isBlank = (value) => !String(value ?? '').trim();

const hasFilledFeatureRow = (row) =>
  !isBlank(row?.[ADMIN_SERVICE_FORM_FEATURE_KEYS.NAME]) ||
  !isBlank(row?.[ADMIN_SERVICE_FORM_FEATURE_KEYS.MEASUREMENT_UNIT]) ||
  !isBlank(row?.[ADMIN_SERVICE_FORM_FEATURE_KEYS.NOTE_1]) ||
  !isBlank(row?.[ADMIN_SERVICE_FORM_FEATURE_KEYS.NOTE_2]) ||
  !isBlank(row?.[ADMIN_SERVICE_FORM_FEATURE_KEYS.STANDARD_PRICE]) ||
  !isBlank(row?.[ADMIN_SERVICE_FORM_FEATURE_KEYS.PREMIUM_PRICE]) ||
  !isBlank(row?.[ADMIN_SERVICE_FORM_FEATURE_KEYS.QUANTITY]);

const hasFilledSizeRow = (row) =>
  !isBlank(row?.[ADMIN_SERVICE_FORM_SIZE_KEYS.SIZE]) ||
  !isBlank(row?.[ADMIN_SERVICE_FORM_SIZE_KEYS.MEASUREMENT_UNIT]) ||
  !isBlank(row?.[ADMIN_SERVICE_FORM_SIZE_KEYS.STANDARD_PRICE]) ||
  !isBlank(row?.[ADMIN_SERVICE_FORM_SIZE_KEYS.PREMIUM_PRICE]);

const hasFilledOptionRow = (row) =>
  !isBlank(row?.[ADMIN_SERVICE_FORM_OPTION_KEYS.NAME]) ||
  !isBlank(row?.[ADMIN_SERVICE_FORM_OPTION_KEYS.STANDARD_PRICE]) ||
  !isBlank(row?.[ADMIN_SERVICE_FORM_OPTION_KEYS.PREMIUM_PRICE]);

const parseAmountKind = (value) => {
  const raw = String(value ?? '').trim();
  if (!raw) {
    return { kind: 'FIXED', amount: 0 };
  }

  if (raw.endsWith('%')) {
    return {
      kind: 'PERCENT',
      amount: toMoneyNumber(raw.replace(/%/g, '')),
    };
  }

  return {
    kind: 'FIXED',
    amount: toMoneyNumber(raw),
  };
};

export const mapAdminFormValuesToCreatePayload = (formValues) => {
  const standardFeatured = textLineValues(
    formValues[ADMIN_SERVICE_FORM_FIELDS.STANDARD_FEATURED],
  );
  const premiumFeatured = textLineValues(
    formValues[ADMIN_SERVICE_FORM_FIELDS.PREMIUM_FEATURED],
  );

  const features = [
    ...standardFeatured.map((text) => ({ tier: FEATURE_TIER.STANDARD, text })),
    ...premiumFeatured.map((text) => ({ tier: FEATURE_TIER.PREMIUM, text })),
  ];

  const extras = (Array.isArray(formValues[ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES])
    ? formValues[ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES]
    : []
  )
    .filter(hasFilledFeatureRow)
    .map((row) => {
      const standard = parseAmountKind(row[ADMIN_SERVICE_FORM_FEATURE_KEYS.STANDARD_PRICE]);
      const premium = parseAmountKind(row[ADMIN_SERVICE_FORM_FEATURE_KEYS.PREMIUM_PRICE]);

      return {
        value: String(row[ADMIN_SERVICE_FORM_FEATURE_KEYS.NAME] ?? '').trim(),
        measurementUnit: String(
          row[ADMIN_SERVICE_FORM_FEATURE_KEYS.MEASUREMENT_UNIT] ?? '',
        ).trim(),
        quantity: Number(row[ADMIN_SERVICE_FORM_FEATURE_KEYS.QUANTITY]) || 0,
        standardKind: standard.kind,
        standardAmount: standard.amount,
        premiumKind: premium.kind,
        premiumAmount: premium.amount,
        note1: String(row[ADMIN_SERVICE_FORM_FEATURE_KEYS.NOTE_1] ?? '').trim(),
        note2: String(row[ADMIN_SERVICE_FORM_FEATURE_KEYS.NOTE_2] ?? '').trim(),
      };
    });

  const sizes = (Array.isArray(formValues[ADMIN_SERVICE_FORM_FIELDS.SIZES])
    ? formValues[ADMIN_SERVICE_FORM_FIELDS.SIZES]
    : []
  )
    .filter(hasFilledSizeRow)
    .map((row) => ({
      value: String(row[ADMIN_SERVICE_FORM_SIZE_KEYS.SIZE] ?? '').trim(),
      measurementUnit: String(row[ADMIN_SERVICE_FORM_SIZE_KEYS.MEASUREMENT_UNIT] ?? '').trim(),
      standardPrice: toMoneyNumber(row[ADMIN_SERVICE_FORM_SIZE_KEYS.STANDARD_PRICE]),
      premiumPrice: toMoneyNumber(row[ADMIN_SERVICE_FORM_SIZE_KEYS.PREMIUM_PRICE]),
    }));

  const options = (Array.isArray(formValues[ADMIN_SERVICE_FORM_FIELDS.OPTIONS])
    ? formValues[ADMIN_SERVICE_FORM_FIELDS.OPTIONS]
    : []
  )
    .filter(hasFilledOptionRow)
    .map((row) => ({
      name: String(row[ADMIN_SERVICE_FORM_OPTION_KEYS.NAME] ?? '').trim(),
      standardPrice: toMoneyNumber(row[ADMIN_SERVICE_FORM_OPTION_KEYS.STANDARD_PRICE]),
      premiumPrice: toMoneyNumber(row[ADMIN_SERVICE_FORM_OPTION_KEYS.PREMIUM_PRICE]),
    }));

  return {
    categoryId: String(formValues[ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID] ?? '').trim(),
    subCategoryId: String(formValues[ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID] ?? '').trim(),
    title: String(formValues[ADMIN_SERVICE_FORM_FIELDS.TITLE] ?? '').trim(),
    shortDescription: String(
      formValues[ADMIN_SERVICE_FORM_FIELDS.SHORT_DESCRIPTION] ?? '',
    ).trim(),
    longDescription: String(
      formValues[ADMIN_SERVICE_FORM_FIELDS.LONG_DESCRIPTION] ?? '',
    ).trim(),
    durationLabel: String(formValues[ADMIN_SERVICE_FORM_FIELDS.DURATION] ?? '').trim(),
    standardPrice: toMoneyNumber(formValues[ADMIN_SERVICE_FORM_FIELDS.STANDARD_PRICE]),
    premiumPrice: toMoneyNumber(formValues[ADMIN_SERVICE_FORM_FIELDS.PREMIUM_PRICE]),
    isActive: true,
    features,
    extras,
    sizes,
    options,
    included: textLineValues(formValues[ADMIN_SERVICE_FORM_FIELDS.INCLUDED]),
    excluded: textLineValues(formValues[ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED]),
  };
};

export const buildAdminServiceFormData = ({
  payload,
  bannerFile,
  imageFiles = [],
  removeBanner = false,
} = {}) => {
  const formData = new FormData();
  formData.append('data', JSON.stringify(payload ?? {}));

  if (bannerFile instanceof File) {
    formData.append('banner', bannerFile);
  } else if (removeBanner) {
    formData.append('removeBanner', 'true');
  }

  (Array.isArray(imageFiles) ? imageFiles : []).forEach((file) => {
    if (file instanceof File) {
      formData.append('images', file);
    }
  });

  return formData;
};

/** @deprecated Prefer buildAdminServiceFormData */
export const buildAdminServiceCreateFormData = buildAdminServiceFormData;

export const createAdminService = async ({
  formValues,
  bannerFile,
  imageFiles = [],
} = {}) => {
  const payload = mapAdminFormValuesToCreatePayload(formValues);
  const formData = buildAdminServiceFormData({
    payload,
    bannerFile,
    imageFiles,
  });

  const { data, error } = await httpMethods.post(API_ENDPOINTS.SERVICES.LIST, formData);

  if (error) {
    return { details: null, error };
  }

  return {
    details: mapApiServiceToDetails(data?.service ?? null),
    error: null,
  };
};

export const updateAdminService = async (
  serviceId,
  {
    formValues,
    bannerFile,
    imageFiles = [],
    removeBanner = false,
  } = {},
) => {
  if (!serviceId) {
    return { details: null, error: { message: 'Missing service id' } };
  }

  const payload = mapAdminFormValuesToCreatePayload(formValues);
  const formData = buildAdminServiceFormData({
    payload,
    bannerFile,
    imageFiles,
    removeBanner,
  });

  const { data, error } = await httpMethods.patch(
    API_ENDPOINTS.SERVICES.BY_ID(serviceId),
    formData,
  );

  if (error) {
    return { details: null, error };
  }

  return {
    details: mapApiServiceToDetails(data?.service ?? null),
    error: null,
  };
};

export const deleteAdminService = async (serviceId) => {
  if (!serviceId) {
    return { success: false, error: { message: 'Missing service id' } };
  }

  const { error } = await httpMethods.delete(API_ENDPOINTS.SERVICES.BY_ID(serviceId));

  if (error) {
    return { success: false, error };
  }

  return { success: true, error: null };
};

export const deleteAdminServiceImage = async (imageId) => {
  if (!imageId) {
    return { success: false, error: { message: 'Missing image id' } };
  }

  const { error } = await httpMethods.delete(API_ENDPOINTS.SERVICES.IMAGE_BY_ID(imageId));

  if (error) {
    return { success: false, error };
  }

  return { success: true, error: null };
};
