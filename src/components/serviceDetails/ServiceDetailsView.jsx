import React, { memo } from 'react';
import useAddService from '../../hooks/useAddService';
import useServiceBooking from '../../hooks/useServiceBooking';
import FlooringCalculator from './flooringCalculator/FlooringCalculator';
import { hasFlooringCalculator } from './flooringCalculator/flooringCalculatorUtils';
import CountertopCalculator from './countertopCalculator/CountertopCalculator';
import { hasCountertopCalculator } from './countertopCalculator/countertopCalculatorUtils';
import BacksplashCalculator from './backsplashCalculator/BacksplashCalculator';
import { hasBacksplashCalculator } from './backsplashCalculator/backsplashCalculatorUtils';
import BathroomTileCalculator from './bathroomTileCalculator/BathroomTileCalculator';
import { hasBathroomTileCalculator } from './bathroomTileCalculator/bathroomTileCalculatorUtils';
import PaintingCalculator from './paintingCalculator/PaintingCalculator';
import { hasPaintingCalculator } from './paintingCalculator/paintingCalculatorUtils';
import DrywallCalculator from './drywallCalculator/DrywallCalculator';
import { hasDrywallCalculator } from './drywallCalculator/drywallCalculatorUtils';
import InsulationCalculator from './insulationCalculator/InsulationCalculator';
import { hasInsulationCalculator } from './insulationCalculator/insulationCalculatorUtils';
import FramingCalculator from './framingCalculator/FramingCalculator';
import { hasFramingCalculator } from './framingCalculator/framingCalculatorUtils';
import { AdditionalFeatureQtyView } from './additionalFeatureQty/AdditionalFeatureQty';
import VariantSelector from './variantSelector/VariantSelector';
import useVariantSelector from './variantSelector/useVariantSelector';
import ServiceDetailsBooking from './ServiceDetailsBooking';
import ServiceDetailsBreadcrumb from './ServiceDetailsBreadcrumb';
import ServiceDetailsChat from './ServiceDetailsChat';
import ServiceDetailsContactMethod from './ServiceDetailsContactMethod';
import ServiceDetailsCreateAccount from './ServiceDetailsCreateAccount';
import ServiceDetailsGallery from './ServiceDetailsGallery';
import ServiceDetailsInclusions from './ServiceDetailsInclusions';
import ServiceDetailsPackages from './ServiceDetailsPackages';
import ServiceDetailsRelated from './ServiceDetailsRelated';
import ServiceDetailsSignUpMethods from './ServiceDetailsSignUpMethods';
import ServiceDetailsSummary from './ServiceDetailsSummary';
import ServiceZipPanel from './ServiceZipPanel';
import ServiceBookingDialog from './ServiceBookingDialog';
import { SERVICE_DETAILS_CONTENT } from './serviceDetailsCopy';

const ServiceDetailsView = memo(
  ({
    service,
    relatedServices,
    selectedCategory,
    packages,
    overview,
    includedItems,
    excludedItems,
    additionalFeatures = [],
    sizes = [],
    options = [],
    galleryImages = [],
  }) => {
    const variantSelector = useVariantSelector({ sizes, options, packages });
    const displayPackages = variantSelector.displayPackages;
    const booking = useServiceBooking(service, displayPackages, {
      additionalFeatures,
      selectedVariantId: variantSelector.selectedId,
      variantKind: variantSelector.kind,
    });
    const handleAddService = useAddService();
    const showFlooringCalculator = hasFlooringCalculator(service);
    const showCountertopCalculator = hasCountertopCalculator(service);
    const showBacksplashCalculator = hasBacksplashCalculator(service);
    const showBathroomTileCalculator = hasBathroomTileCalculator(service);
    const showPaintingCalculator = hasPaintingCalculator(service);
    const showDrywallCalculator = hasDrywallCalculator(service);
    const showInsulationCalculator = hasInsulationCalculator(service);
    const showFramingCalculator = hasFramingCalculator(service);

    return (
      <main className="service-detail-main animate-page-enter min-w-0">
        <ServiceDetailsBreadcrumb
          catalogTitle={service.catalogTitle}
          catalogPath={service.catalogPath}
          serviceTitle={service.title}
        />

        <ServiceDetailsSummary
          serviceId={service.id}
          title={service.title}
          duration={service.duration}
          rating={service.rating}
        />
        <div className="service-detail-layout">
          <div className="service-detail-project">
            <ServiceDetailsGallery
              image={service.image}
              imageAlt={service.imageAlt}
              images={galleryImages}
            />

            <div className="service-detail-estimators">
              {showFlooringCalculator ? <FlooringCalculator /> : null}
              {showCountertopCalculator ? <CountertopCalculator /> : null}
              {showBacksplashCalculator ? <BacksplashCalculator /> : null}
              {showBathroomTileCalculator ? <BathroomTileCalculator /> : null}
              {showPaintingCalculator ? <PaintingCalculator /> : null}
              {showDrywallCalculator ? <DrywallCalculator /> : null}
              {showInsulationCalculator ? <InsulationCalculator /> : null}
              {showFramingCalculator ? <FramingCalculator /> : null}
            </div>
            <ServiceDetailsInclusions includedItems={includedItems} excludedItems={excludedItems} />
          </div>
          <div className="service-detail-information">
            {overview ? (
              <section className="service-detail-about" aria-labelledby="service-about-heading">
                <h2 id="service-about-heading">{SERVICE_DETAILS_CONTENT.layout.aboutTitle}</h2>
                <p>{overview}</p>
              </section>
            ) : null}
            <section
              className="service-detail-booking-panel"
              aria-labelledby="service-booking-heading"
            >
              <div className="service-detail-panel-heading">
                <h2 id="service-booking-heading">{SERVICE_DETAILS_CONTENT.layout.bookingTitle}</h2>
                <p>{SERVICE_DETAILS_CONTENT.layout.bookingDescription}</p>
              </div>
              {variantSelector.isVisible ? (
                <VariantSelector
                  kind={variantSelector.kind}
                  items={variantSelector.items}
                  selectedId={variantSelector.selectedId}
                  onSelectVariant={variantSelector.onSelectVariant}
                />
              ) : null}
              <div className="service-detail-package-wrap">
                <ServiceDetailsPackages
                  packages={booking.pricedPackages}
                  selectedPackageId={booking.selectedPackageId}
                  onSelectPackage={booking.handleSelectPackage}
                />
              </div>
              <AdditionalFeatureQtyView
                isVisible={booking.featureQty.isVisible}
                unitLabel={booking.featureQty.unitLabel}
                quantityLabel={booking.featureQty.quantityLabel}
                notes={booking.featureQty.notes}
                canDecrement={booking.featureQty.canDecrement}
                onIncrement={booking.featureQty.onIncrement}
                onDecrement={booking.featureQty.onDecrement}
              />
              <section
                className="service-detail-next-step"
                aria-labelledby="service-next-step-heading"
              >
                <div className="service-detail-panel-heading">
                  <h2 id="service-next-step-heading">Materials &amp; scheduling</h2>
                  <p>Choose your materials and optional recycling, then continue your booking.</p>
                </div>
                <ServiceDetailsBooking
                  needsMaterials={booking.needsMaterials}
                  recycleOldMaterials={booking.recycleOldMaterials}
                  recycleSurcharge={booking.recycleSurcharge}
                  isZipPanelOpen={booking.isZipPanelOpen}
                  showConfirmButton={!booking.needsMaterials}
                  onNeedMaterials={booking.handleNeedMaterials}
                  onHaveMaterials={booking.handleHaveMaterials}
                  onToggleRecycle={booking.handleToggleRecycle}
                  onConfirmJob={booking.handleConfirmJob}
                />
                {booking.needsMaterials && booking.isZipPanelOpen ? (
                  <div className="service-detail-location">
                    <ServiceZipPanel
                      zipCode={booking.zipCode}
                      onZipCodeChange={booking.handleZipCodeChange}
                      onClose={booking.handleCloseZipPanel}
                      onSubmit={booking.handleSubmitZip}
                    />
                  </div>
                ) : null}
                {booking.isContactMethodVisible ? (
                  <ServiceDetailsContactMethod
                    selectedContactMethod={booking.selectedContactMethod}
                    onSelectContactMethod={booking.handleSelectContactMethod}
                  />
                ) : null}
                {booking.needsMaterials && booking.canConfirmNeedMaterials ? (
                  <button
                    type="button"
                    onClick={booking.handleConfirmJob}
                    className="service-confirm-button"
                  >
                    {SERVICE_DETAILS_CONTENT.booking.confirmMaterial}
                  </button>
                ) : null}
              </section>
            </section>
          </div>
        </div>

        {booking.isChatOpen ? (
          <ServiceDetailsChat
            service={service}
            selectedPackage={booking.selectedPackage}
            onClose={booking.handleCloseChat}
          />
        ) : null}

        {booking.isSignUpMethodsOpen ? (
          <ServiceBookingDialog title="Continue your booking" onClose={booking.handleCloseAccount}>
            <ServiceDetailsSignUpMethods
              onManualSignUp={booking.handleManualSignUp}
              onClose={booking.handleCloseAccount}
              contactMethod={booking.selectedContactMethod}
              serviceTitle={service.title}
            />
          </ServiceBookingDialog>
        ) : null}

        {booking.isAccountOpen ? (
          <ServiceBookingDialog title="Account details" onClose={booking.handleCloseAccount}>
            <ServiceDetailsCreateAccount
              onClose={booking.handleCloseAccount}
              onComplete={booking.handleAccountComplete}
            />
          </ServiceBookingDialog>
        ) : null}

        <ServiceDetailsRelated
          services={relatedServices}
          selectedCategory={selectedCategory}
          onAdd={handleAddService}
        />
      </main>
    );
  },
);

ServiceDetailsView.displayName = 'ServiceDetailsView';

export default ServiceDetailsView;
