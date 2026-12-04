import { getCatalogServiceDetails } from '../../serviceDetails/serviceDetailsData';
import {
  ADMIN_SERVICE_DETAILS_ASSETS,
  ADMIN_SERVICE_DETAILS_GALLERY_THUMB_COUNT,
  ADMIN_SERVICE_DETAILS_RATING_DISTRIBUTION,
  ADMIN_SERVICE_DETAILS_RATING_SUMMARY,
  ADMIN_SERVICE_DETAILS_REVIEWS,
} from './adminServiceDetailsData';

const LIGHTING_CATALOG_TITLE = 'Lighting';
const RATING_LABEL_PATTERN = /^([\d.]+)\s*(\(.*\))$/;

export const parseServiceRatingLabel = (ratingLabel) => {
  const matched = String(ratingLabel ?? '').trim().match(RATING_LABEL_PATTERN);

  if (!matched) {
    return {
      scoreLabel: String(ratingLabel ?? ''),
      countLabel: '',
    };
  }

  return {
    scoreLabel: matched[1],
    countLabel: matched[2],
  };
};

export const buildAdminServiceGalleryImages = (service, galleryImages = []) => {
  if (!service) {
    return { hero: '', thumbnails: [] };
  }

  const apiImages = (Array.isArray(galleryImages) ? galleryImages : []).filter(Boolean);

  if (apiImages.length > 0) {
    const hero = service.image || apiImages[0];
    const thumbnails = Array.from(
      { length: ADMIN_SERVICE_DETAILS_GALLERY_THUMB_COUNT },
      (_, index) => apiImages[index % apiImages.length],
    );

    return { hero, thumbnails };
  }

  const useLightingGallery = service.catalogTitle === LIGHTING_CATALOG_TITLE;

  return {
    hero: useLightingGallery ? ADMIN_SERVICE_DETAILS_ASSETS.hero : service.image,
    thumbnails: useLightingGallery
      ? ADMIN_SERVICE_DETAILS_ASSETS.thumbs
      : Array.from(
          { length: ADMIN_SERVICE_DETAILS_GALLERY_THUMB_COUNT },
          () => service.image,
        ),
  };
};

export const buildAdminServiceDetailsViewModel = (details) => {
  if (!details?.service) {
    return null;
  }

  return {
    ...details,
    gallery: buildAdminServiceGalleryImages(details.service, details.galleryImages),
    ratingSummary: details.ratingSummary ?? ADMIN_SERVICE_DETAILS_RATING_SUMMARY,
    ratingDistribution:
      details.ratingDistribution ?? ADMIN_SERVICE_DETAILS_RATING_DISTRIBUTION,
    reviews: details.reviews ?? ADMIN_SERVICE_DETAILS_REVIEWS,
  };
};

export const getAdminServiceDetailsById = (serviceId) => {
  const catalogDetails = getCatalogServiceDetails(serviceId);

  if (!catalogDetails.service) {
    return null;
  }

  return {
    ...catalogDetails,
    gallery: buildAdminServiceGalleryImages(catalogDetails.service),
    ratingSummary: ADMIN_SERVICE_DETAILS_RATING_SUMMARY,
    ratingDistribution: ADMIN_SERVICE_DETAILS_RATING_DISTRIBUTION,
    reviews: ADMIN_SERVICE_DETAILS_REVIEWS,
  };
};
