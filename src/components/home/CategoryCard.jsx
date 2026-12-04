import React, { memo } from 'react';
import { Star, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buildServiceDetailsRoute } from '../../config';
import { CATALOG_COLLECTIONS } from '../catalog/catalogRegistry';
import { LANDING_CONTENT } from './landingContent';

const CATEGORY_IMAGE_WIDTH = 459;
const CATEGORY_IMAGE_HEIGHT = 414;
const STAR_ICON_SIZE = 16;

const PREVIEW_COUNT = 4;

const CategoryCard = memo(({ category, loading = 'lazy' }) => {
  const services = CATALOG_COLLECTIONS.find(({ path }) => path === category.path)?.services ?? [];
  // Show the breadth of each category, rather than four near-identical services.
  const uniqueGroups = [...new Set(services.map((service) => service.category))];
  const previews = uniqueGroups
    .slice(0, PREVIEW_COUNT)
    .map((group) => services.find((service) => service.category === group));

  return (
    <article className="home-category-panel" aria-label={`${category.title} services`}>
      <Link to={category.path} className="home-category-heading">
        <h2>{category.title}</h2>
        <ChevronRight size={20} aria-hidden="true" />
      </Link>
      <div className="home-category-previews">
        {previews.map((service, index) => (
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
        ))}
      </div>
      <div className="home-category-meta">
        <span>
          <Star size={STAR_ICON_SIZE} fill="currentColor" aria-hidden="true" />
          {LANDING_CONTENT.categories.rating}
        </span>
        <span>{LANDING_CONTENT.categories.price}</span>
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
