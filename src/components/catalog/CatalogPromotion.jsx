import React from 'react';
import { ArrowRight } from 'lucide-react';

const CAMPAIGN_HEADLINES = {
  Lighting: ['Bright ideas.', 'Better everyday living.'],
  Security: ['A safer home.', 'More peace of mind.'],
  Closets: ['More room.', 'Less everyday clutter.'],
  Garden: ['Fresh outdoors.', 'A home that grows.'],
  Kitchen: ['Refresh your kitchen.', 'Enjoy every day.'],
  Bathroom: ['Small upgrades.', 'A refreshing difference.'],
};

export default function CatalogPromotion({ image, category, startingPrice }) {
  const headline = CAMPAIGN_HEADLINES[category] ?? ['Your next home upgrade', 'starts right here.'];
  return (
    <section className="catalog-promotion" aria-label={`${category} service promotion`}>
      <div className="catalog-promotion-copy">
        <span className="catalog-eyebrow">
          HOME UPGRADE EVENT <span aria-hidden="true"> / </span> {category.toUpperCase()}
        </span>
        <h2>
          {headline[0]}
          <br />
          {headline[1]}
        </h2>
        <a href="#catalog-results">
          Explore {category.toLowerCase()} services
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
      <div className="catalog-promotion-image">
        <img src={image} alt="" width="600" height="260" />
      </div>
      {Number.isFinite(startingPrice) ? (
        <div className="catalog-promotion-price">
          <span>Services from</span>
          <strong>${startingPrice}</strong>
          <span>Explore your options</span>
        </div>
      ) : null}
    </section>
  );
}
