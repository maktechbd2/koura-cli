import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { CHECKOUT_CONTENT } from '../components/checkout/checkoutCopy';
import {
  CHECKOUT_CONTACT_METHODS,
  CHECKOUT_TIME_SLOTS,
  buildCheckoutDates,
  formatCheckoutMonthYear,
  getCheckoutBackPath,
  getCheckoutStripEndDate,
  getDefaultCheckoutStripEndDate,
  getEndOfMonth,
  getServiceIdFromCartItemId,
  parseCheckoutIsoDate,
} from '../components/checkout/checkoutData';
import { ROUTES } from '../config';
import { createBooking } from '../services/bookings';
import { selectIsAuthenticated, selectUser } from '../store/slices/authSlice';
import { clearCart, selectCartItems } from '../store/slices/cartSlice';
import { showSuccessToast, showWarningToast } from '../utils/notify';

const createCheckoutFields = (user, zipCode = '') => ({
  firstName: user?.name ?? '',
  email: user?.email ?? '',
  phone: user?.phone ?? '',
  street: user?.address ?? '',
  city: '',
  zip: zipCode,
});

const getPrimaryItemImage = (primaryItem) => {
  if (!primaryItem) {
    return { src: '', alt: '' };
  }

  return {
    src: primaryItem.image ?? '',
    alt: primaryItem.title,
  };
};

const useCheckout = () => {
  const user = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const cartItems = useSelector(selectCartItems);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const bookingFromDate = useMemo(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), today.getDate());
  }, []);
  const [stripThroughDate, setStripThroughDate] = useState(null);
  const dates = useMemo(
    () => buildCheckoutDates(bookingFromDate, stripThroughDate),
    [bookingFromDate, stripThroughDate],
  );
  const primaryItem = cartItems[0];
  const [fields, setFields] = useState(() => createCheckoutFields(user, primaryItem?.zipCode ?? ''));
  const [selectedDateId, setSelectedDateId] = useState('');
  const [selectedTime, setSelectedTime] = useState(CHECKOUT_TIME_SLOTS[0]);
  const [contactMethod, setContactMethod] = useState(CHECKOUT_CONTACT_METHODS.PHONE);
  const [photos, setPhotos] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!primaryItem?.zipCode) return;
    setFields((previous) => (previous.zip ? previous : { ...previous, zip: primaryItem.zipCode }));
  }, [primaryItem?.zipCode]);

  const resolvedSelectedDateId = selectedDateId || dates[0]?.id || '';
  const orderItems = useMemo(
    () => cartItems.map((item) => ({ ...item, image: getPrimaryItemImage(item) })),
    [cartItems],
  );
  const backPath = useMemo(
    () =>
      getCheckoutBackPath({
        fromPath: location.state?.from,
        cartItemId: primaryItem?.id,
      }),
    [location.state?.from, primaryItem?.id],
  );

  const handleSelectDate = useCallback(
    (dateId) => {
      setSelectedDateId(dateId);

      const selectedDate = parseCheckoutIsoDate(dateId);
      const currentStripEnd = getCheckoutStripEndDate(bookingFromDate, stripThroughDate);

      if (selectedDate > currentStripEnd) {
        setStripThroughDate(getEndOfMonth(selectedDate));
      }
    },
    [bookingFromDate, stripThroughDate],
  );

  const handleFieldChange = useCallback(
    (name) => (event) => {
      setFields((previous) => ({ ...previous, [name]: event.target.value }));
    },
    [],
  );

  const handlePhotosChange = useCallback((event) => {
    setPhotos(Array.from(event.target.files || []));
  }, []);

  const handleConfirm = useCallback(
    async (event) => {
      event.preventDefault();

      if (!isAuthenticated) {
        showWarningToast('Please sign in to confirm this booking.');
        navigate(ROUTES.LOGIN, { state: { from: location } });
        return;
      }

      if (!primaryItem) {
        showWarningToast(CHECKOUT_CONTENT.emptyCart);
        return;
      }

      if (!fields.firstName.trim() || !fields.email.trim() || !fields.phone.trim()) {
        showWarningToast('Enter your name, email, and phone number.');
        return;
      }

      if (!fields.street.trim() || !fields.city.trim() || !fields.zip.trim()) {
        showWarningToast('Enter the service street, city, and zip code.');
        return;
      }

      setIsSubmitting(true);
      const result = await createBooking(
        {
          serviceId: primaryItem.serviceId || getServiceIdFromCartItemId(primaryItem.id),
          tier: primaryItem.packageId || 'standard',
          contactName: fields.firstName.trim(),
          contactEmail: fields.email.trim(),
          contactPhone: fields.phone.trim(),
          streetAddress: fields.street.trim(),
          city: fields.city.trim(),
          zipCode: fields.zip.trim(),
          appointmentDate: resolvedSelectedDateId,
          appointmentTime: selectedTime,
          needsMaterials: primaryItem.needsMaterials !== false,
          recycleOldMaterials: Boolean(primaryItem.recycleOldMaterials),
          preferredContact: contactMethod,
          sizeId: primaryItem.sizeId || '',
          optionId: primaryItem.optionId || '',
          extraQuantity: primaryItem.extraQuantity || 0,
        },
        photos,
      );
      setIsSubmitting(false);

      if (result.error) {
        showWarningToast(result.error);
        return;
      }

      dispatch(clearCart());
      showSuccessToast(CHECKOUT_CONTENT.confirmSuccess);
      navigate(ROUTES.ORDERS);
    },
    [
      contactMethod,
      dispatch,
      fields,
      isAuthenticated,
      location,
      navigate,
      photos,
      primaryItem,
      resolvedSelectedDateId,
      selectedTime,
    ],
  );

  const selectedDate = dates.find((date) => date.id === resolvedSelectedDateId) ?? dates[0];
  const monthYearLabel = selectedDate?.monthYear ?? formatCheckoutMonthYear(new Date());
  const primaryItemImage = getPrimaryItemImage(primaryItem);
  const contactLabel =
    contactMethod === CHECKOUT_CONTACT_METHODS.PHONE
      ? CHECKOUT_CONTENT.phoneSms
      : CHECKOUT_CONTENT.emailContact;

  return {
    copy: CHECKOUT_CONTENT,
    fields,
    dates,
    bookingFromDate,
    stripEndDate: getCheckoutStripEndDate(bookingFromDate, stripThroughDate),
    defaultStripEndDate: getDefaultCheckoutStripEndDate(bookingFromDate),
    timeSlots: CHECKOUT_TIME_SLOTS,
    selectedDateId: resolvedSelectedDateId,
    selectedTime,
    contactMethod,
    cartItems,
    orderItems,
    orderTotal: orderItems.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * (item.quantity ?? 1),
      0,
    ),
    primaryItem,
    primaryItemImage,
    selectedDate,
    monthYearLabel,
    contactLabel,
    backPath,
    photos,
    isSubmitting,
    handleFieldChange,
    handlePhotosChange,
    handleConfirm,
    handleSelectDate,
    setSelectedTime,
    setContactMethod,
  };
};

export default useCheckout;
