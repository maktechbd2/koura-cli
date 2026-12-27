import { BOOKINGS_MATERIAL_NONE_CLASS, BOOKINGS_MATERIAL_REQUIRED_CLASS } from './bookingsData';
import { formatServiceCost } from './bookingsUtils';

const BookingsMaterialCell = ({ material, copy, materialAmount = 0, hasMaterialOffer = false }) => {
  const isRequired = material === 'required';
  const offerLabel =
    isRequired && hasMaterialOffer && materialAmount > 0
      ? `${copy.material.required} · ${formatServiceCost(materialAmount)}`
      : isRequired
        ? copy.material.required
        : copy.material.none;

  return (
    <span className={isRequired ? BOOKINGS_MATERIAL_REQUIRED_CLASS : BOOKINGS_MATERIAL_NONE_CLASS}>
      {offerLabel}
    </span>
  );
};

export default BookingsMaterialCell;
