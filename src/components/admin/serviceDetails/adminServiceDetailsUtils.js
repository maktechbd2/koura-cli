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
const RATING_STAR_COUNT = 5;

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

export const buildRatingSummaryFromApi = (ratingAvg, ratingCount) => {
  const score = Number(ratingAvg);
  const safeScore = Number.isFinite(score) ? score : 0;
  const count = Number(ratingCount);
  const safeCount = Number.isFinite(count) ? Math.max(0, count) : 0;
  const filledStars = Math.min(RATING_STAR_COUNT, Math.floor(safeScore));
  const hasHalfStar =
    filledStars < RATING_STAR_COUNT && safeScore - filledStars >= 0.5;

  return {
    score: Number.isInteger(safeScore) ? safeScore : Number(safeScore.toFixed(1)),
    totalLabel: `(${safeCount.toLocaleString('en-US')})`,
    filledStars,
    hasHalfStar,
  };
};

export const buildEmptyRatingDistribution = () =>
  [5, 4, 3, 2, 1].map((stars) => ({
    id: `${stars}-star`,
    stars,
    percent: 0,
    countLabel: '(0)',
    fillClassName: 'w-0',
  }));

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

  const ratingSummary =
    details.ratingSummary ??
    buildRatingSummaryFromApi(
      details.service.ratingAvg ?? details.service.rating,
      details.service.ratingCount,
    );

  return {
    ...details,
    gallery: buildAdminServiceGalleryImages(details.service, details.galleryImages),
    ratingSummary,
    ratingDistribution:
      details.ratingDistribution ?? buildEmptyRatingDistribution(),
    reviews: Array.isArray(details.reviews) ? details.reviews : [],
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
