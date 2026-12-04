import {
  ADMIN_SERVICE_FORM_FIELDS,
  ADMIN_SERVICE_FORM_TEXT_LINE_KEYS,
} from '../components/admin/serviceForm/adminServiceFormData';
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

const toMoneyNumber = (value) => {
  const numeric = Number(String(value ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(numeric) ? numeric : 0;
};

const mapFeatureTexts = (features, tier) =>
  (Array.isArray(features) ? features : [])
    .filter((feature) => String(feature?.tier || '').toUpperCase() === tier)
    .map((feature) => String(feature?.text || '').trim())
    .filter(Boolean);

export const mapApiAdToCard = (ad) => {
  if (!ad) {
    return null;
  }

  const title = String(ad.title || '').trim();
  const categoryName = String(ad.category?.name || ad.catalogTitle || '').trim();
  const subCategoryName = String(
    ad.subCategory?.name || ad.subcategory || ad.category || '',
  ).trim();
  const image = ad.bannerUrl || ad.image || POSTED_MEDIA_DEFAULT_IMAGE;
  const price = String(ad.standardPrice ?? ad.price ?? '').trim() || '0';

  return {
    id: ad.id,
    slug: ad.slug || '',
    title,
    description: String(ad.shortDescription || ad.description || '').trim(),
    duration: String(ad.durationLabel || ad.duration || '').trim(),
    price,
    rating: '0 (0)',
    image,
    imageAlt: title ? `${title} banner` : 'Ad banner',
    bannerUrl: ad.bannerUrl || null,
    catalogTitle: categoryName,
    category: subCategoryName || categoryName,
    subcategory: subCategoryName,
    categoryId: ad.category?.id || null,
    subCategoryId: ad.subCategory?.id || null,
    standardPrice: String(ad.standardPrice ?? '').trim(),
    premiumPrice: String(ad.premiumPrice ?? '').trim(),
    isActive: Boolean(ad.isActive),
    createdAt: ad.createdAt || null,
  };
};

export const mapApiAdToDetails = (ad) => {
  const card = mapApiAdToCard(ad);

  if (!card) {
    return null;
  }

  const images = Array.isArray(ad.images) ? ad.images : [];
  const galleryUrls = images
    .filter((image) => {
      const kind = String(image?.kind || '').toUpperCase();
      return kind === IMAGE_KIND.GALLERY || kind === IMAGE_KIND.BANNER;
    })
    .map((image) => image?.url)
    .filter(Boolean);
  const uniqueGalleryUrls = [...new Set(galleryUrls.length > 0 ? galleryUrls : [card.image])];

  return {
    service: card,
    packages: [
      {
        id: SERVICE_PACKAGES.STANDARD,
        title: SERVICE_DETAILS_CONTENT.packages.standardTitle,
        price: toMoneyNumber(ad.standardPrice ?? card.price),
        features: mapFeatureTexts(ad.features, FEATURE_TIER.STANDARD),
      },
      {
        id: SERVICE_PACKAGES.PREMIUM,
        title: SERVICE_DETAILS_CONTENT.packages.premiumTitle,
        price: toMoneyNumber(ad.premiumPrice),
        features: mapFeatureTexts(ad.features, FEATURE_TIER.PREMIUM),
      },
    ],
    overview: String(ad.longDescription || ad.shortDescription || '').trim(),
    includedItems: (Array.isArray(ad.included) ? ad.included : [])
      .map((item) => String(item || '').trim())
      .filter(Boolean),
    excludedItems: (Array.isArray(ad.excluded) ? ad.excluded : [])
      .map((item) => String(item || '').trim())
      .filter(Boolean),
    additionalFeatures: [],
    sizes: [],
    options: [],
    otherImages: images
      .filter((image) => String(image?.kind || '').toUpperCase() === IMAGE_KIND.GALLERY)
      .map((image, index) => ({
        id: image.id || `gallery-${index}`,
        name: `image-${index + 1}`,
        previewUrl: image.url,
        isExisting: true,
      })),
    galleryImages: uniqueGalleryUrls,
  };
};

export const fetchAdminAds = async ({ page = 1, limit = 8 } = {}) => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.ADS.LIST, {
    params: { page, limit },
  });

  if (error) {
    return { ads: [], total: 0, page, limit, error };
  }

  const ads = (Array.isArray(data?.ads) ? data.ads : [])
    .map(mapApiAdToCard)
    .filter(Boolean);

  return {
    ads,
    total: Number(data?.total) || ads.length,
    page: Number(data?.page) || page,
    limit: Number(data?.limit) || limit,
    error: null,
  };
};

export const fetchAdminAdById = async (adId) => {
  if (!adId) {
    return { details: null, error: { message: 'Missing ad id' } };
  }

  const { data, error } = await httpMethods.get(API_ENDPOINTS.ADS.BY_ID(adId));

  if (error) {
    return { details: null, error };
  }

  return {
    details: mapApiAdToDetails(data?.ad ?? null),
    error: null,
  };
};

const textLineValues = (rows) =>
  (Array.isArray(rows) ? rows : [])
    .map((row) => String(row?.[ADMIN_SERVICE_FORM_TEXT_LINE_KEYS.VALUE] ?? '').trim())
    .filter(Boolean);

export const mapAdminFormValuesToAdPayload = (formValues) => {
  const standardFeatured = textLineValues(
    formValues[ADMIN_SERVICE_FORM_FIELDS.STANDARD_FEATURED],
  );
  const premiumFeatured = textLineValues(
    formValues[ADMIN_SERVICE_FORM_FIELDS.PREMIUM_FEATURED],
  );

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
    features: [
      ...standardFeatured.map((text) => ({ tier: FEATURE_TIER.STANDARD, text })),
      ...premiumFeatured.map((text) => ({ tier: FEATURE_TIER.PREMIUM, text })),
    ],
    included: textLineValues(formValues[ADMIN_SERVICE_FORM_FIELDS.INCLUDED]),
    excluded: textLineValues(formValues[ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED]),
  };
};

export const buildAdminAdFormData = ({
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

export const createAdminAd = async ({
  formValues,
  bannerFile,
  imageFiles = [],
} = {}) => {
  const payload = mapAdminFormValuesToAdPayload(formValues);
  const formData = buildAdminAdFormData({
    payload,
    bannerFile,
    imageFiles,
  });

  const { data, error } = await httpMethods.post(API_ENDPOINTS.ADS.LIST, formData);

  if (error) {
    return { details: null, error };
  }

  return {
    details: mapApiAdToDetails(data?.ad ?? null),
    error: null,
  };
};

export const updateAdminAd = async (
  adId,
  {
    formValues,
    bannerFile,
    imageFiles = [],
    removeBanner = false,
    removeImageIds = [],
  } = {},
) => {
  if (!adId) {
    return { details: null, error: { message: 'Missing ad id' } };
  }

  const uniqueRemoveImageIds = [
    ...new Set(
      (Array.isArray(removeImageIds) ? removeImageIds : []).filter(Boolean).map(String),
    ),
  ];

  const payload = {
    ...mapAdminFormValuesToAdPayload(formValues),
    ...(uniqueRemoveImageIds.length > 0 ? { removeImageIds: uniqueRemoveImageIds } : {}),
  };

  const hasMultipart =
    bannerFile instanceof File ||
    removeBanner ||
    (Array.isArray(imageFiles) ? imageFiles : []).some((file) => file instanceof File);

  const { data, error } = hasMultipart
    ? await httpMethods.patch(
        API_ENDPOINTS.ADS.BY_ID(adId),
        buildAdminAdFormData({
          payload,
          bannerFile,
          imageFiles,
          removeBanner,
        }),
      )
    : await httpMethods.patch(API_ENDPOINTS.ADS.BY_ID(adId), payload);

  if (error) {
    return { details: null, error };
  }

  return {
    details: mapApiAdToDetails(data?.ad ?? null),
    error: null,
  };
};

export const deleteAdminAd = async (adId) => {
  if (!adId) {
    return { success: false, error: { message: 'Missing ad id' } };
  }

  const { error } = await httpMethods.delete(API_ENDPOINTS.ADS.BY_ID(adId));

  if (error) {
    return { success: false, error };
  }

  return { success: true, error: null };
};

export const deleteAdminAdImage = async (imageId) => {
  if (!imageId) {
    return { success: false, error: { message: 'Missing image id' } };
  }

  const { error } = await httpMethods.delete(API_ENDPOINTS.ADS.IMAGE_BY_ID(imageId));

  if (error) {
    return { success: false, error };
  }

  return { success: true, error: null };
};
