import React, { memo, useCallback } from 'react';
import { CheckCheck } from 'lucide-react';
import { SERVICE_DETAILS_CONTENT } from './serviceDetailsCopy';
import {
  FEATURE_ICON_SIZE,
  PACKAGE_CARD_MIN_HEIGHT_CLASS,
  SERVICE_PACKAGES,
  formatMoneyAmount,
} from './serviceDetailsData';

const PACKAGE_GRID_CLASS = 'grid h-full min-w-0 auto-rows-fr items-stretch gap-4 sm:grid-cols-2';
const PACKAGE_CARD_CELL_CLASS = 'flex h-full min-h-0 min-w-0';
const PACKAGE_CARD_BASE = `flex ${PACKAGE_CARD_MIN_HEIGHT_CLASS} h-full w-full min-w-0 flex-col self-stretch rounded-2xl border-2 p-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange`;
const PACKAGE_SELECTION_BORDER_CLASS = {
  true: 'border-brand-orange/40',
  false: 'border-transparent',
};

const PACKAGE_CARD_APPEARANCE = {
  [SERVICE_PACKAGES.STANDARD]: {
    card: `${PACKAGE_CARD_BASE} bg-gray-50`,
  },
  [SERVICE_PACKAGES.PREMIUM]: {
    card: `${PACKAGE_CARD_BASE} bg-brand-orange-light`,
  },
};

const PackageFeature = memo(({ feature }) => (
  <li className="flex items-center gap-3 text-sm text-brand-ink">
    <CheckCheck
      size={FEATURE_ICON_SIZE}
      aria-hidden="true"
      className="shrink-0 text-brand-orange"
    />
    {feature}
  </li>
));

PackageFeature.displayName = 'PackageFeature';

const PackageCard = memo(({ servicePackage, isSelected, onSelect }) => {
  const displayPrice = formatMoneyAmount(servicePackage.price);
  const packageLabel = `${servicePackage.title} $${displayPrice}`;
  const appearance =
    PACKAGE_CARD_APPEARANCE[servicePackage.id] ??
    PACKAGE_CARD_APPEARANCE[SERVICE_PACKAGES.STANDARD];
  const selectedKey = String(isSelected);

  const handleSelect = useCallback(() => {
    onSelect(servicePackage.id);
  }, [onSelect, servicePackage.id]);

  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      aria-label={packageLabel}
      onClick={handleSelect}
      className={`service-detail-package ${appearance.card} ${PACKAGE_SELECTION_BORDER_CLASS[selectedKey]}`}
    >
      <div className="service-detail-package-heading">
        <span className="service-option-indicator" aria-hidden="true">
          <span />
        </span>
        <span className="service-detail-package-name">{servicePackage.title}</span>
      </div>
      <div className="service-detail-package-cost">
        <span>{SERVICE_DETAILS_CONTENT.packages.priceLabel}</span>
        <strong>${displayPrice}</strong>
      </div>
      <ul className="mt-5 flex flex-1 flex-col gap-2">
        {(servicePackage.features ?? []).map((feature) => (
          <PackageFeature key={feature} feature={feature} />
        ))}
      </ul>
    </button>
  );
});

PackageCard.displayName = 'PackageCard';

const ServiceDetailsPackages = memo(({ packages, selectedPackageId, onSelectPackage }) => (
  <div
    role="radiogroup"
    aria-label={SERVICE_DETAILS_CONTENT.packages.groupLabel}
    className={`service-detail-packages ${PACKAGE_GRID_CLASS}`}
  >
    {packages.map((servicePackage) => (
      <div key={servicePackage.id} className={PACKAGE_CARD_CELL_CLASS}>
        <PackageCard
          servicePackage={servicePackage}
          isSelected={servicePackage.id === selectedPackageId}
          onSelect={onSelectPackage}
        />
      </div>
    ))}
  </div>
));

ServiceDetailsPackages.displayName = 'ServiceDetailsPackages';

export default ServiceDetailsPackages;
