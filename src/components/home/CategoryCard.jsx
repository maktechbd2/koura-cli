import React, { memo } from 'react';
import { Star, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buildServiceDetailsRoute } from '../../config';
import { LANDING_CONTENT } from './landingContent';

const CATEGORY_IMAGE_WIDTH = 459;
const CATEGORY_IMAGE_HEIGHT = 414;
const STAR_ICON_SIZE = 16;

const PREVIEW_COUNT = 4;

const getCategoryRatingLabel = (services) => {
  const ratingCount = services.reduce(
    (total, service) => total + (Number(service.ratingCount) || 0),
    0,
  );

  if (!ratingCount) {
    return '0 (0)';
  }

  const weightedTotal = services.reduce(
    (total, service) =>
      total + (Number(service.ratingAvg) || 0) * (Number(service.ratingCount) || 0),
    0,
  );

  return `${(weightedTotal / ratingCount).toFixed(1)} (${ratingCount})`;
};

const getCategoryPriceLabel = (services) => {
  const prices = services
    .map((service) => Number(service.price))
    .filter((price) => Number.isFinite(price));

  if (!prices.length) {
    return LANDING_CONTENT.categories.priceUnavailable;
  }

  return `From $${Math.min(...prices)}`;
};

const CategoryCard = memo(({ category, services = [], isLoading = false, loading = 'lazy' }) => {
  // Show the breadth of each category, rather than four near-identical services.
  const uniqueGroups = [...new Set(services.map((service) => service.category))];
  const previews = uniqueGroups
    .slice(0, PREVIEW_COUNT)
    .map((group) => services.find((service) => service.category === group))
    .filter(Boolean);

  return (
    <article className="home-category-panel" aria-label={`${category.title} services`}>
      <Link to={category.path} className="home-category-heading">
        <h2>{category.title}</h2>
        <ChevronRight size={20} aria-hidden="true" />
      </Link>
      <div className="home-category-previews">
        {isLoading ? (
          <p className="home-category-empty">{LANDING_CONTENT.categories.loading}</p>
        ) : previews.length ? (
          previews.map((service, index) => (
            <Link
              key={service.id}
              to={buildServiceDetailsRoute(service.id, service.category)}
              className="home-category-service"
              aria-label={`Explore ${service.title}`}
            >
              <div className={`home-category-image home-category-image--${index}`}>
                <img
                  src={service.image || category.image}
                  alt={service.imageAlt || category.imageAlt}
                  width={CATEGORY_IMAGE_WIDTH}
                  height={CATEGORY_IMAGE_HEIGHT}
                  loading={loading}
                />
              </div>
              <span>{service.title}</span>
            </Link>
          ))
        ) : (
          <p className="home-category-empty">{LANDING_CONTENT.categories.empty}</p>
        )}
      </div>
      <div className="home-category-meta">
        <span>
          <Star size={STAR_ICON_SIZE} fill="currentColor" aria-hidden="true" />
          {getCategoryRatingLabel(services)}
        </span>
        <span>{getCategoryPriceLabel(services)}</span>
      </div>
      <Link to={category.path} className="home-category-view-all">
        {LANDING_CONTENT.common.viewAll}
        <ChevronRight size={14} aria-hidden="true" />
      </Link>
    </article>
  );
});

CategoryCard.displayName = 'CategoryCard';

export default CategoryCard;
