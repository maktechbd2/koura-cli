import React from 'react';
import { Star } from 'lucide-react';

export default function CatalogSidebar({ categories, allCategory, catalog, counts }) {
  return (
    <div className="catalog-sidebar-content">
      <div className="catalog-sidebar-heading">
        <h2>Filters</h2>
        <button type="button" onClick={catalog.clearFilters}>
          Clear all
        </button>
      </div>
      <fieldset>
        <legend>Service type</legend>
        {categories.map((category) => (
          <label key={category} className="catalog-filter-option">
            <input
              type="radio"
              name="catalog-category"
              value={category}
              checked={catalog.selectedCategory === category}
              onChange={() => catalog.handleCategoryChange(category)}
            />
            <span>{category === allCategory ? 'All services' : category}</span>
            <small>{counts[category] ?? 0}</small>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Customer reviews</legend>
        {[0, 4.5, 4, 3].map((rating) => (
          <label key={rating} className="catalog-filter-option">
            <input
              type="radio"
              name="catalog-rating"
              value={rating}
              checked={catalog.minimumRating === rating}
              onChange={() => catalog.handleRatingChange(rating)}
            />
            {rating ? (
              <>
                <span className="catalog-rating-stars" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      size={13}
                      fill={index < Math.floor(rating) ? 'currentColor' : 'none'}
                    />
                  ))}
                </span>
                <span>{rating} &amp; up</span>
              </>
            ) : (
              <span>All reviews</span>
            )}
          </label>
        ))}
      </fieldset>
      <div className="catalog-filter-note">
        Prices shown are starting prices. View a service for available options and booking details.
      </div>
    </div>
  );
}
