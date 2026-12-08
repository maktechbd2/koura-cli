import React, { memo } from 'react';
import { buildServiceDetailsRoute } from '../../config';
import ServiceCard, { SERVICE_CARD_VARIANTS } from '../home/ServiceCard';

const ServiceCatalogGrid = memo(({ services, emptyState, onAddService, selectedCategory }) => {
  if (services.length === 0) {
    return (
      <p role="status" className="rounded-2xl bg-gray-50 p-10 text-center text-gray-500">
        {emptyState}
      </p>
    );
  }

  return (
    <div className="catalog-services-grid grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {services.map((service) => (
        <ServiceCard
          key={service.id}
          service={service}
          onAdd={onAddService}
          variant={SERVICE_CARD_VARIANTS.CATALOG}
          detailsPath={buildServiceDetailsRoute(service.id, selectedCategory ?? service.category)}
        />
      ))}
    </div>
  );
});

ServiceCatalogGrid.displayName = 'ServiceCatalogGrid';

export default ServiceCatalogGrid;
