import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import useCarousel from '../../hooks/useCarousel';
import { ROUTES } from '../../config';

// Temporary promotional content; existing service content stays in landingData.
const PROMOTIONS = [
  {
    title: 'A little refresh.\nA big difference.',
    label: 'HOME SERVICES EVENT',
    subtitle: 'Discover your next home upgrade',
    path: ROUTES.SERVICES,
    theme: 'orange',
    image: '/assets/landing/solution-cleaning.webp',
  },
  {
    title: 'Make room\nfor better living',
    label: 'A FRESH START',
    subtitle: 'Solutions for every corner',
    path: ROUTES.CLOSETS,
    theme: 'sage',
    image: '/assets/landing/category-closets.png',
  },
  {
    title: 'Good lighting.\nGreat atmosphere.',
    label: 'BRIGHT IDEAS',
    subtitle: 'Bring your space to life',
    path: ROUTES.LIGHTING,
    theme: 'peach',
    image: '/assets/landing/category-lighting.png',
  },
  {
    title: 'Your home,\nin good hands',
    label: 'PEACE OF MIND',
    subtitle: 'Explore security services',
    path: ROUTES.SECURITY,
    theme: 'sand',
    image: '/assets/landing/category-security.png',
  },
  {
    title: 'Small fixes.\nEveryday comfort.',
    label: 'EVERYDAY ESSENTIALS',
    subtitle: 'Find your next service',
    path: ROUTES.BATHROOM,
    theme: 'blue',
    image: '/assets/landing/service-faucet.png',
  },
  {
    title: 'Ready for\na fresh season?',
    label: 'HOME, SWEET HOME',
    subtitle: 'Give your home some care',
    path: ROUTES.GARDEN,
    theme: 'pink',
    image: '/assets/landing/article-maintenance.png',
  },
];

export default function PromotionBanners() {
  const carousel = useCarousel({ loop: true });

  return (
    <section className="home-promotions" aria-label="Home service promotions">
      <div className="home-promotion-track" ref={carousel.trackRef}>
        {PROMOTIONS.map((promotion, index) => (
          <Link
            key={promotion.label}
            to={promotion.path}
            className={`home-promotion home-promotion--${promotion.theme}`}
          >
            <div className="home-promotion-copy">
              <span className="home-promotion-label">{promotion.label}</span>
              <h2>{promotion.title}</h2>
              <p>
                {promotion.subtitle} <ArrowUpRight size={15} aria-hidden="true" />
              </p>
            </div>
            <div className="home-promotion-media">
              <img
                src={promotion.image}
                alt=""
                width="360"
                height="360"
                loading={index < 5 ? 'eager' : 'lazy'}
              />
            </div>
          </Link>
        ))}
      </div>
      <button
        type="button"
        className="home-promotion-control home-promotion-control--prev"
        aria-label="Previous promotions"
        disabled={!carousel.canScrollPrev}
        onClick={carousel.scrollToPrev}
      >
        <ChevronLeft aria-hidden="true" />
      </button>
      <button
        type="button"
        className="home-promotion-control home-promotion-control--next"
        aria-label="Next promotions"
        disabled={!carousel.canScrollNext}
        onClick={carousel.scrollToNext}
      >
        <ChevronRight aria-hidden="true" />
      </button>
    </section>
  );
}
