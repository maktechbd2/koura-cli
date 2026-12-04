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
