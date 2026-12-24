import React, { memo, useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { CATALOG_ALL_CATEGORY, SERVICE_DETAILS_CATEGORY_PARAM } from '../../config';
import useLandingSearch from '../../hooks/useLandingSearch';
import usePublicAds from '../../hooks/usePublicAds';
import usePublicServiceDetails from '../../hooks/usePublicServiceDetails';
import usePublicServices from '../../hooks/usePublicServices';
import useScrollToTop from '../../hooks/useScrollToTop';
import { useSEO } from '../../hooks/useSEO';
import LandingFooter from '../home/LandingFooter';
import LandingHeader from '../home/LandingHeader';
import { fetchPublicAdDetails } from '../../services/publicAds';
import ServiceDetailsNotFound from './ServiceDetailsNotFound';
import ServiceDetailsView from './ServiceDetailsView';
import { SERVICE_DETAILS_CONTENT } from './serviceDetailsCopy';
import { EMPTY_CATALOG_SERVICE_DETAILS } from './serviceDetailsData';
import '../home/homeMarketplace.css';
import './serviceDetailsStorefront.css';
import './serviceBookingExperience.css';

const buildServiceSeo = (service, overview) => ({
  title: service?.title ?? SERVICE_DETAILS_CONTENT.notFound.title,
  description: overview || SERVICE_DETAILS_CONTENT.notFound.body,
  keywords: SERVICE_DETAILS_CONTENT.seo.keywords,
});

const ServiceDetailsContent = memo(() => {
  const { serviceId } = useParams();
  const [searchParams] = useSearchParams();
  const selectedCategory = searchParams.get(SERVICE_DETAILS_CATEGORY_PARAM) ?? CATALOG_ALL_CATEGORY;
  const { details: catalogDetails, isLoading: isLoadingService } = usePublicServiceDetails(serviceId);
  const { services: publicServices } = usePublicServices();
  const [adDetails, setAdDetails] = useState(EMPTY_CATALOG_SERVICE_DETAILS);
  const [isLoadingAd, setIsLoadingAd] = useState(!catalogDetails.service);
  const { ads } = usePublicAds();
  const details = catalogDetails.service ? catalogDetails : adDetails;
  const isLoading = isLoadingService || (!catalogDetails.service && isLoadingAd);
  const {
    service,
    packages,
    overview,
    includedItems,
    excludedItems,
    additionalFeatures,
    sizes,
    options,
    galleryImages,
  } = details;
  const relatedServices = useMemo(
    () => ads.filter((ad) => ad.id !== serviceId),
    [ads, serviceId],
  );
  const { searchValue, handleSearchChange, handleSearchSubmit } =
    useLandingSearch(publicServices);

  useEffect(() => {
    if (isLoadingService) {
      return undefined;
    }

    if (catalogDetails.service) {
      setAdDetails(EMPTY_CATALOG_SERVICE_DETAILS);
      setIsLoadingAd(false);
      return undefined;
    }

    let isActive = true;
    setIsLoadingAd(true);

    const loadAdDetails = async () => {
      const result = await fetchPublicAdDetails(serviceId);

      if (!isActive) {
        return;
      }

      setAdDetails(result.details ?? EMPTY_CATALOG_SERVICE_DETAILS);
      setIsLoadingAd(false);
    };

    loadAdDetails();

    return () => {
      isActive = false;
    };
  }, [catalogDetails.service, isLoadingService, serviceId]);

  useScrollToTop();
  useSEO(buildServiceSeo(service, overview));

  return (
    <div className="home-marketplace service-detail-storefront min-h-screen overflow-x-clip">
      <LandingHeader
        searchValue={searchValue}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
      />

      {isLoading ? (
        <p className="mx-auto max-w-screen-2xl px-4 py-16 text-center text-brand-muted">
          Loading service...
        </p>
      ) : service ? (
        <ServiceDetailsView
          key={`${service.id}-${selectedCategory}`}
          service={service}
          relatedServices={relatedServices}
          selectedCategory={selectedCategory}
          packages={packages}
          overview={overview}
          includedItems={includedItems}
          excludedItems={excludedItems}
          additionalFeatures={additionalFeatures}
          sizes={sizes}
          options={options}
          galleryImages={galleryImages}
        />
      ) : (
        <ServiceDetailsNotFound />
      )}

      <LandingFooter />
    </div>
  );
});

ServiceDetailsContent.displayName = 'ServiceDetailsContent';

export default ServiceDetailsContent;
