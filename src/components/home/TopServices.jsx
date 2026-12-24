import React, { memo, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { buildServiceDetailsRoute, ROUTES } from '../../config';
import { addToCart } from '../../store/slices/cartSlice';
import { LANDING_CONTENT } from './landingContent';
import ServiceCard from './ServiceCard';

const TopServices = memo(({ services, isLoading = false }) => {
  const dispatch = useDispatch();

  const handleAddService = useCallback(
    (service) => {
      dispatch(
        addToCart({
          id: service.id,
          price: service.price,
          title: service.title,
        }),
      );
    },
    [dispatch],
  );

  return (
    <section
      id="top-services"
      aria-label={LANDING_CONTENT.services.title}
      className="scroll-mt-32 bg-gray-50 py-14 sm:py-18 lg:py-20"
    >
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <div className="home-services-heading flex items-end justify-between gap-5">
          <div>
            <h2 className="text-3xl font-extrabold text-brand-blue sm:text-4xl">
              {LANDING_CONTENT.services.title}
            </h2>
            <p className="mt-2 text-base text-gray-500">{LANDING_CONTENT.services.subtitle}</p>
          </div>
          <Link
            to={ROUTES.SERVICES}
            className="home-services-view-all inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-brand-orange"
          >
            {LANDING_CONTENT.common.viewAll}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <p className="mt-10 rounded-xl bg-white p-8 text-center text-gray-500">
            {LANDING_CONTENT.services.loading}
          </p>
        ) : services.length > 0 ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {services.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                className="home-service-card"
                emphasizePrice
                onAdd={handleAddService}
                detailsPath={buildServiceDetailsRoute(service.id, service.category)}
              />
            ))}
          </div>
        ) : (
          <p className="mt-10 rounded-xl bg-white p-8 text-center text-gray-500">
            {LANDING_CONTENT.services.noResults}
          </p>
        )}
      </div>
    </section>
  );
});

TopServices.displayName = 'TopServices';

export default TopServices;
