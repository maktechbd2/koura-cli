import React, { memo } from 'react';
import { Package, PackageCheck, Recycle } from 'lucide-react';
import { SERVICE_DETAILS_CONTENT } from './serviceDetailsCopy';

const { booking } = SERVICE_DETAILS_CONTENT;

const MaterialsToggle = memo(({ needsMaterials, onNeedMaterials, onHaveMaterials }) => (
  <div className="service-materials-options" role="group" aria-label="Materials for your service">
    <button
      type="button"
      aria-label={booking.needMaterials}
      aria-pressed={needsMaterials}
      onClick={onNeedMaterials}
    >
      <span className="service-materials-icon">
        <Package size={20} aria-hidden="true" />
      </span>
      <span className="service-materials-copy">
        <strong>{booking.needMaterials}</strong>
        <span>{booking.needMaterialsHint}</span>
      </span>
      <span className="service-option-indicator" aria-hidden="true">
        <span />
      </span>
    </button>
    <button
      type="button"
      aria-label={booking.haveMaterials}
      aria-pressed={!needsMaterials}
      onClick={onHaveMaterials}
    >
      <span className="service-materials-icon">
        <PackageCheck size={20} aria-hidden="true" />
      </span>
      <span className="service-materials-copy">
        <strong>{booking.haveMaterials}</strong>
        <span>{booking.haveMaterialsHint}</span>
      </span>
      <span className="service-option-indicator" aria-hidden="true">
        <span />
      </span>
    </button>
  </div>
));
MaterialsToggle.displayName = 'MaterialsToggle';

const ServiceDetailsBooking = memo(
  ({
    needsMaterials,
    recycleOldMaterials,
    recycleSurcharge = 0,
    isZipPanelOpen,
    showConfirmButton = true,
    onNeedMaterials,
    onHaveMaterials,
    onToggleRecycle,
    onConfirmJob,
  }) => (
    <div className="service-detail-booking-actions">
      <MaterialsToggle
        needsMaterials={needsMaterials}
        onNeedMaterials={onNeedMaterials}
        onHaveMaterials={onHaveMaterials}
      />
      <label className={`service-recycle-option${recycleOldMaterials ? ' is-selected' : ''}`}>
        <span className="service-materials-icon">
          <Recycle size={20} aria-hidden="true" />
        </span>
        <span className="service-materials-copy">
          <strong>{booking.recycle}</strong>
          <span className="service-recycle-price">
            {recycleOldMaterials && recycleSurcharge > 0
              ? booking.recycleFee(recycleSurcharge)
              : 'Optional · 5% of package price'}
          </span>
          <span>{booking.recycleHint}</span>
        </span>
        <input
          type="checkbox"
          aria-label={booking.recycle}
          checked={recycleOldMaterials}
          onChange={onToggleRecycle}
          className="service-recycle-input"
        />
        <span className="service-recycle-switch" aria-hidden="true">
          <span />
        </span>
      </label>
      {showConfirmButton ? (
        <button
          type="button"
          onClick={onConfirmJob}
          aria-expanded={isZipPanelOpen}
          className="service-confirm-button"
        >
          {needsMaterials ? booking.confirmMaterial : booking.confirmJob}
        </button>
      ) : null}
    </div>
  ),
);
ServiceDetailsBooking.displayName = 'ServiceDetailsBooking';
export default ServiceDetailsBooking;
