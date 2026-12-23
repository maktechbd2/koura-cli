import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';
import { fetchAdminAdById, mapApiAdToCard } from './adminAds';
import { POSTED_MEDIA_DEFAULT_IMAGE } from './postedMediaStore';

const PUBLIC_ADS_PAGE_SIZE = 50;

const toPublicAdCard = (ad) => {
  const card = mapApiAdToCard(ad);

  if (!card || !card.isActive) {
    return null;
  }

  const price = Number(card.standardPrice || card.price);

  return {
    ...card,
    price: Number.isFinite(price) ? price : 0,
    image: card.bannerUrl || card.image || POSTED_MEDIA_DEFAULT_IMAGE,
  };
};

export const fetchPublicAds = async ({ page = 1, limit = PUBLIC_ADS_PAGE_SIZE } = {}) => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.ADS.LIST, {
    params: { page, limit },
  });

  if (error) {
    return { ads: [], error };
  }

  const ads = (Array.isArray(data?.ads) ? data.ads : [])
    .map(toPublicAdCard)
    .filter(Boolean);

  return { ads, error: null };
};

export const fetchPublicAdDetails = async (adId) => {
  const result = await fetchAdminAdById(adId);

  if (result.error || !result.details?.service?.isActive) {
    return { details: null, error: result.error };
  }

  const price = Number(result.details.service.standardPrice || result.details.service.price);

  return {
    details: {
      ...result.details,
      service: {
        ...result.details.service,
        price: Number.isFinite(price) ? price : 0,
        image:
          result.details.service.bannerUrl ||
          result.details.service.image ||
          POSTED_MEDIA_DEFAULT_IMAGE,
      },
    },
    error: null,
  };
};
