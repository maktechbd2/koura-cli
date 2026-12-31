import React, { memo, useMemo } from 'react';
import CategoryCard from './CategoryCard';
import useCarousel from '../../hooks/useCarousel';
import usePublicCategories from '../../hooks/usePublicCategories';
import usePublicServices from '../../hooks/usePublicServices';
import { LANDING_CONTENT } from './landingContent';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Cards beyond the first visible row start off-screen, so they can load lazily.
const EAGER_CARD_COUNT = 3;

const FeaturedCategories = memo(() => {
  const { trackRef, canScrollPrev, canScrollNext, scrollToPrev, scrollToNext } = useCarousel({
    loop: true,
  });
  const { services, isLoading } = usePublicServices();
  const { categories } = usePublicCategories();
  const servicesByCategory = useMemo(() => {
    const grouped = new Map();

    services.forEach((service) => {
      const categoryTitle = service.catalogTitle;
      if (!categoryTitle) {
        return;
      }

      const current = grouped.get(categoryTitle) ?? [];
      current.push(service);
      grouped.set(categoryTitle, current);
    });

    return grouped;
  }, [services]);

  return (
    <section
      id="featured-categories"
      aria-label={LANDING_CONTENT.categories.sectionLabel}
      className="mx-auto max-w-screen-2xl scroll-mt-32 px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="home-category-toolbar">
        <div className="home-category-tabs" aria-hidden="true">
          <span>{LANDING_CONTENT.header.allCategories}</span>
          <span>{LANDING_CONTENT.categories.sectionLabel}</span>
        </div>
        <div className="home-slider-controls">
          <button
            type="button"
            aria-label={LANDING_CONTENT.categories.previousLabel}
            disabled={!canScrollPrev}
            onClick={scrollToPrev}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={LANDING_CONTENT.categories.nextLabel}
            disabled={!canScrollNext}
            onClick={scrollToNext}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="home-category-carousel">
        <div
          ref={trackRef}
          className="home-category-track scrollbar-none flex snap-x snap-mandatory scroll-smooth overflow-x-auto"
        >
          {categories.map((category, index) => (
            <div key={category.id} className="home-category-slide shrink-0 snap-start">
              <CategoryCard
                category={category}
                services={servicesByCategory.get(category.title) ?? []}
                isLoading={isLoading}
                loading={index < EAGER_CARD_COUNT ? 'eager' : 'lazy'}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

FeaturedCategories.displayName = 'FeaturedCategories';

export default FeaturedCategories;
