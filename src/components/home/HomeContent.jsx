import React, { memo, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import useLandingSearch from '../../hooks/useLandingSearch';
import usePublicServices from '../../hooks/usePublicServices';
import useScrollToTop from '../../hooks/useScrollToTop';
import FeaturedCategories from './FeaturedCategories';
import LandingFooter from './LandingFooter';
import LandingHeader from './LandingHeader';
import LearningSection from './LearningSection';
import ServiceOverview from './ServiceOverview';
import TopServices from './TopServices';
import TrustSection from './TrustSection';
import { LANDING_CONTENT } from './landingContent';
import PromotionBanners from './PromotionBanners';
import './homeMarketplace.css';

const HOME_FEATURED_SERVICE_COUNT = 4;

const HomeContent = memo(() => {
  useScrollToTop();
  const { hash } = useLocation();
  const { services, isLoading } = usePublicServices();
  const { filteredServices, searchValue, submittedQuery, handleSearchChange, handleSearchSubmit } =
    useLandingSearch(services);
  const homeServices = useMemo(() => {
    if (submittedQuery) {
      return filteredServices;
    }

    return filteredServices.slice(0, HOME_FEATURED_SERVICE_COUNT);
  }, [filteredServices, submittedQuery]);

  useEffect(() => {
    const sectionId = hash.replace('#', '');

    if (!sectionId) {
      return undefined;
    }

    const scrollToHash = () => {
      document.getElementById(sectionId)?.scrollIntoView();
    };

    scrollToHash();
    const frameId = window.requestAnimationFrame(scrollToHash);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [hash]);

  return (
    <div className="home-marketplace min-h-screen overflow-x-clip bg-white font-inter text-brand-ink">
      <LandingHeader
        searchValue={searchValue}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
      />
      <main>
        <h1 className="sr-only">{LANDING_CONTENT.seo.pageHeading}</h1>
        <PromotionBanners />
        <FeaturedCategories />
        <TopServices services={homeServices} isLoading={isLoading} />
        <ServiceOverview />
        <TrustSection />
        <LearningSection />
      </main>
      <LandingFooter />
    </div>
  );
});

HomeContent.displayName = 'HomeContent';

export default HomeContent;
