import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';
import {
  ORDER_PAYMENT_KIND,
  ORDER_STATUS,
  ORDER_TIER,
} from '../components/orders/ordersData';
import { ORDER_DETAILS_TIMELINE_STEPS } from '../components/orderDetails/orderDetailsData';
import { BOOKING_DETAILS_DEFAULT_TIMELINE } from '../components/admin/bookingDetails/bookingDetailsData';
import {
  PREFERRED_CONTACT_CHAT,
  PREFERRED_CONTACT_EMAIL,
  PREFERRED_CONTACT_NA,
  PREFERRED_CONTACT_PHONE,
  formatPreferredContactLabel,
  shouldAllowAddMaterial,
} from '../components/admin/bookingDetails/bookingDetailsUtils';

const extractErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const extractBookings = (payload) => {
  const bookings = payload?.data?.bookings ?? payload?.bookings;
  return Array.isArray(bookings) ? bookings : [];
};

const extractBooking = (payload) => payload?.data?.booking ?? payload?.booking ?? null;

const toNumber = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
};

const formatMoney = (value) => {
  const amount = toNumber(value);
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
};

const formatDisplayDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
};

const formatIsoDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  return date.toISOString().slice(0, 10);
};

const USER_STATUS_BY_API = {
  NEW: ORDER_STATUS.PENDING_REVIEW,
  PENDING_REVIEW: ORDER_STATUS.PENDING_REVIEW,
  PAYMENT_REQUIRED: ORDER_STATUS.PAYMENT_REQUIRED,
  MATERIAL_PAID: ORDER_STATUS.PENDING_REVIEW,
  TECHNICIAN_ASSIGNED: ORDER_STATUS.TECHNICIAN_ASSIGNED,
  IN_PROGRESS: ORDER_STATUS.IN_PROGRESS,
  COMPLETED: ORDER_STATUS.COMPLETED,
  CANCELLED: ORDER_STATUS.CANCELLED,
};

const ADMIN_STATUS_BY_API = {
  NEW: 'new',
  PENDING_REVIEW: 'new',
  PAYMENT_REQUIRED: 'new',
  MATERIAL_PAID: 'material-paid',
  TECHNICIAN_ASSIGNED: 'technician-assigned',
  IN_PROGRESS: 'work-in-progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

const CONTACT_BY_API = {
  PHONE_SMS: PREFERRED_CONTACT_PHONE,
  EMAIL: PREFERRED_CONTACT_EMAIL,
  CHAT: PREFERRED_CONTACT_CHAT,
};

const categoryLabel = (booking) => {
  const category = booking.service?.category?.name;
  const subCategory = booking.service?.subCategory?.name;
  if (category && subCategory) return `${category} · ${subCategory}`;
  return category || subCategory || '';
};

const materialPaymentOf = (booking) => {
  if (booking.status === 'CANCELLED') {
    return { kind: ORDER_PAYMENT_KIND.PENDING_REVIEW, label: 'Cancelled' };
  }
  if (booking.materialChoice !== 'NEED_MATERIALS') {
    return { kind: ORDER_PAYMENT_KIND.PENDING_REVIEW, label: 'Not required' };
  }
  if (booking.materialState === 'PAID') {
    return {
      kind: ORDER_PAYMENT_KIND.PAID,
      label: `✓ Paid ${formatMoney(booking.materialAmount)}`,
    };
  }
  if (booking.status === 'COMPLETED') {
    if (toNumber(booking.materialAmount) > 0) {
      return {
        kind: ORDER_PAYMENT_KIND.PAID,
        label: `✓ Settled ${formatMoney(booking.materialAmount)}`,
      };
    }
    return { kind: ORDER_PAYMENT_KIND.PENDING_REVIEW, label: 'No material charge' };
  }
  if (toNumber(booking.materialAmount) > 0) {
    return {
      kind: ORDER_PAYMENT_KIND.DUE,
      label: `Due: ${formatMoney(booking.materialAmount)}`,
    };
  }
  return { kind: ORDER_PAYMENT_KIND.PENDING_REVIEW, label: 'Awaiting quote' };
};

const materialItemsOf = (booking) =>
  (Array.isArray(booking.materialItems) ? booking.materialItems : []).map((item, index) => ({
    id: item.id || `material-${index + 1}`,
    name: item.name,
    qty: item.qty,
    cost: typeof item.cost === 'string' && item.cost.startsWith('$') ? item.cost : formatMoney(item.cost),
  }));

const timelineForStatus = (status, bookedOn, steps) => {
  const progress =
    {
      [ORDER_STATUS.PENDING_REVIEW]: 0,
      [ORDER_STATUS.PAYMENT_REQUIRED]: 1,
      [ORDER_STATUS.TECHNICIAN_ASSIGNED]: 2,
      [ORDER_STATUS.IN_PROGRESS]: 3,
      [ORDER_STATUS.COMPLETED]: 4,
      MATERIAL_PAID: 1,
    }[status] ?? 0;

  if (status === ORDER_STATUS.CANCELLED || status === 'CANCELLED') {
    return [
      {
        ...steps[0],
        timestamp: formatDisplayDate(bookedOn),
        state: 'complete',
      },
      {
        id: 'cancelled',
        title: 'Cancelled',
        description: 'This booking is cancelled.',
        state: 'complete',
      },
    ];
  }

  return steps.map((step, index) => ({
    ...step,
    timestamp: index === 0 ? formatDisplayDate(bookedOn) : undefined,
    state: index <= progress ? 'complete' : 'pending',
  }));
};

export const mapBookingToOrder = (booking) => {
  const status = USER_STATUS_BY_API[booking.status] ?? ORDER_STATUS.PENDING_REVIEW;
  const appointment = formatDisplayDate(booking.appointmentDate);

  return {
    id: booking.id,
    orderId: booking.orderCode,
    title: booking.service?.title || 'Service booking',
    category: categoryLabel(booking),
    image: booking.service?.bannerUrl || '',
    imageAlt: booking.service?.title || 'Service booking',
    status,
    tier: booking.tier === 'PREMIUM' ? ORDER_TIER.PREMIUM : ORDER_TIER.STANDARD,
    bookedOn: formatDisplayDate(booking.bookedOn),
    appointment,
    isAppointmentHighlighted: status !== ORDER_STATUS.COMPLETED && status !== ORDER_STATUS.CANCELLED,
    duration: booking.durationLabel || booking.service?.durationLabel || '',
    materialPayment: materialPaymentOf(booking),
    serviceCostLabel: 'Service Cost',
    serviceCost: formatMoney(booking.serviceCost),
    bookingCode: booking.bookingCode,
    materialItems: materialItemsOf(booking),
    materialTotal: formatMoney(booking.materialAmount),
  };
};

export const mapBookingToOrderDetails = (booking) => {
  const listItem = mapBookingToOrder(booking);
  const materialItems = materialItemsOf(booking);
  const servicePayment = (booking.payments || []).find((payment) => payment.kind === 'SERVICE');
  const materialDue =
    listItem.materialPayment.kind === ORDER_PAYMENT_KIND.DUE &&
    listItem.status === ORDER_STATUS.PAYMENT_REQUIRED;

  return {
    id: booking.id,
    orderId: booking.orderCode,
    status: listItem.status,
    bookingDate: listItem.bookedOn,
    appointmentDate: listItem.appointment,
    appointmentTime: booking.appointmentTime || '',
    appointmentTimeShort: String(booking.appointmentTime || '').replace(/\s?(AM|PM)$/i, ''),
    category: booking.service?.category?.name || listItem.category,
    packageName: booking.selection?.packageName || (booking.tier === 'PREMIUM' ? 'Premium' : 'Standard'),
    duration: listItem.duration,
    serviceTitle: listItem.title,
    serviceDescription:
      booking.service?.longDescription || booking.service?.shortDescription || listItem.title,
    included: booking.service?.included?.length ? booking.service.included : ['Professional labor'],
    excluded: booking.service?.excluded?.length ? booking.service.excluded : ['Permit fees'],
    startingPriceLabel: formatMoney(booking.serviceCost),
    materialRequired: booking.materialChoice === 'NEED_MATERIALS',
    materialItems,
    materialTotal: formatMoney(booking.materialAmount),
    bookingPrice: formatMoney(booking.serviceCost),
    paymentStatus:
      booking.status === 'CANCELLED'
        ? 'Cancelled'
        : booking.status === 'COMPLETED'
          ? 'Completed'
          : servicePayment?.state === 'PAID'
            ? 'Paid'
            : 'Pay After Completion',
    image: listItem.image,
    imageAlt: listItem.imageAlt,
    isMaterialPaymentDue: materialDue,
    materialPaymentLabel: listItem.materialPayment.label,
    recycleOldMaterials: Boolean(booking.recycleOldMaterials),
    recycleAmount: formatMoney(booking.recycleAmount),
    review: booking.review
      ? {
          id: booking.review.id,
          rating: Number(booking.review.rating) || 0,
          comment: String(booking.review.comment || '').trim(),
          state: booking.review.state || 'PUBLISHED',
          createdAt: booking.review.createdAt || null,
        }
      : null,
    timeline: timelineForStatus(listItem.status, booking.bookedOn, ORDER_DETAILS_TIMELINE_STEPS),
  };
};

export const mapBookingToAdminListItem = (booking) => {
  const preferredContact =
    booking.materialChoice === 'HAVE_MATERIALS'
      ? PREFERRED_CONTACT_NA
      : CONTACT_BY_API[booking.preferredContact] || PREFERRED_CONTACT_PHONE;

  return {
    id: booking.bookingCode,
    recordId: booking.id,
    userId: booking.userId || booking.customer?.id || null,
    customer: booking.contactName || booking.customer?.name || 'Customer',
    serviceName: booking.service?.title || 'Service booking',
    serviceCategory: booking.service?.subCategory?.name || booking.service?.category?.name || '',
    serviceCost: toNumber(booking.serviceCost),
    material: booking.materialChoice === 'NEED_MATERIALS' ? 'required' : 'none',
    materialAmount: toNumber(booking.materialAmount),
    hasMaterialOffer:
      Array.isArray(booking.materialItems) && booking.materialItems.length > 0,
    preferredContact,
    statusId: ADMIN_STATUS_BY_API[booking.status] || 'new',
  };
};

export const mapBookingToAdminDetails = (booking) => {
  const listItem = mapBookingToAdminListItem(booking);
  const preferredContact = listItem.preferredContact;
  const materialItems = materialItemsOf(booking);
  const location = [booking.streetAddress, booking.city, booking.zipCode].filter(Boolean).join(', ');
  const servicePayment = (booking.payments || []).find((payment) => payment.kind === 'SERVICE');

  return {
    id: listItem.id,
    recordId: booking.id,
    title: `Booking ${listItem.id}`,
    createdDate: formatIsoDate(booking.bookedOn),
    customerName: listItem.customer,
    serviceName: listItem.serviceName,
    serviceCategory: listItem.serviceCategory,
    serviceCost: listItem.serviceCost,
    statusId: listItem.statusId,
    preferredContact,
    summary: {
      bookingDate: formatDisplayDate(booking.bookedOn),
      appointmentDate: formatDisplayDate(booking.appointmentDate),
      appointmentTime: booking.appointmentTime || '',
      category: booking.service?.category?.name || listItem.serviceCategory,
      package: booking.selection?.packageName || (booking.tier === 'PREMIUM' ? 'Premium' : 'Standard'),
      duration: booking.durationLabel || booking.service?.durationLabel || '',
    },
    customer: {
      name: booking.contactName,
      location,
      phone: booking.contactPhone || booking.customer?.phone || '',
      preferredContact: formatPreferredContactLabel(preferredContact),
      email: booking.contactEmail,
    },
    service: {
      title: listItem.serviceName,
      description: [
        booking.service?.longDescription || booking.service?.shortDescription || listItem.serviceName,
      ],
      inclusions: booking.service?.included?.length ? booking.service.included : ['Professional labor'],
      exclusions: booking.service?.excluded?.length ? booking.service.excluded : ['Permit fees'],
      startingPrice: formatMoney(booking.serviceCost),
    },
    payment: {
      bookingPrice: formatMoney(booking.serviceCost),
      paymentStatus:
        booking.status === 'CANCELLED'
          ? 'Cancelled'
          : servicePayment?.state === 'PAID'
            ? 'Paid'
            : 'Pay After Completion',
      badge: booking.status === 'PAYMENT_REQUIRED' ? 'Payment Required' : listItem.statusId,
    },
    timeline: timelineForStatus(
      USER_STATUS_BY_API[booking.status] || booking.status,
      booking.bookedOn,
      BOOKING_DETAILS_DEFAULT_TIMELINE,
    ),
    materialRequired: booking.materialChoice === 'NEED_MATERIALS',
    materialItems,
    materialTotal: materialItems.length ? formatMoney(booking.materialAmount) : null,
    canAddMaterial: shouldAllowAddMaterial(
      listItem.material,
      preferredContact === PREFERRED_CONTACT_NA ? PREFERRED_CONTACT_PHONE : preferredContact,
    ),
  };
};

const todayIsoDate = () => {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${today.getFullYear()}-${month}-${day}`;
};

export const mapBookingToChatOffer = (booking) => {
  if (!booking) {
    return null;
  }

  const items = Array.isArray(booking.materialItems) ? booking.materialItems : [];
  if (items.length === 0) {
    return null;
  }

  const lineItems = items.map((item, index) => {
    const amount = toNumber(String(item.cost ?? '').replace(/[^0-9.]/g, ''));
    return {
      id: item.id || `material-${index + 1}`,
      item: item.name,
      quantity: item.qty,
      cost: amount,
      costLabel: typeof item.cost === 'string' && String(item.cost).startsWith('$')
        ? item.cost
        : formatMoney(item.cost),
    };
  });
  const total = lineItems.reduce((sum, lineItem) => sum + lineItem.cost, 0);

  return {
    bookingId: booking.bookingCode || booking.orderCode || booking.id,
    recordId: booking.id,
    lineItems,
    totalLabel: formatMoney(total),
    isPaid: booking.materialState === 'PAID',
  };
};

export const fetchMyBookings = async () => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.BOOKINGS.LIST);
  if (error) {
    return { orders: [], error: extractErrorMessage(error, 'Could not load orders.') };
  }
  return { orders: extractBookings(data).map(mapBookingToOrder), error: null };
};

export const fetchLatestMaterialOffer = async () => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.BOOKINGS.LIST);
  if (error) {
    return { offer: null, error: extractErrorMessage(error, 'Could not load material offer.') };
  }

  const booking = extractBookings(data).find(
    (item) =>
      item.materialChoice === 'NEED_MATERIALS' &&
      item.materialState !== 'PAID' &&
      item.status !== 'CANCELLED' &&
      Array.isArray(item.materialItems) &&
      item.materialItems.length > 0,
  );

  return { offer: mapBookingToChatOffer(booking), error: null };
};

export const createNeedMaterialsBooking = async ({ user, item, preferredContact }) => {
  const zipCode = String(item?.zipCode || '').trim();
  const contactName = String(user?.name || user?.fullName || '').trim() || 'Customer';
  const contactEmail = String(user?.email || '').trim();
  const streetAddress = String(user?.address || '').trim() || `Service location ${zipCode}`;

  return createBooking({
    serviceId: item.serviceId,
    tier: item.packageId || 'standard',
    contactName: contactName.length >= 2 ? contactName : 'Customer',
    contactEmail,
    contactPhone: String(user?.phone || '').trim().length >= 5 ? String(user.phone).trim() : '',
    streetAddress: streetAddress.length >= 3 ? streetAddress : `Zip ${zipCode}`,
    city: 'Service area',
    zipCode,
    appointmentDate: todayIsoDate(),
    appointmentTime: '8:00 AM',
    needsMaterials: true,
    recycleOldMaterials: Boolean(item.recycleOldMaterials),
    preferredContact: preferredContact || 'phone',
    sizeId: item.sizeId || '',
    optionId: item.optionId || '',
    extraQuantity: item.extraQuantity || 0,
  });
};

export const fetchBookingDetails = async (bookingId) => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.BOOKINGS.BY_ID(bookingId));
  if (error) {
    return { booking: null, error: extractErrorMessage(error, 'Could not load this booking.') };
  }
  return { booking: extractBooking(data), error: null };
};

export const fetchAdminBookings = async () => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.BOOKINGS.ADMIN_LIST);
  if (error) {
    return { bookings: [], error: extractErrorMessage(error, 'Could not load bookings.') };
  }
  return { bookings: extractBookings(data).map(mapBookingToAdminListItem), error: null };
};

export const createBooking = async (payload, photos = []) => {
  const form = new FormData();
  form.append('data', JSON.stringify(payload));
  photos.forEach((file) => form.append('photos', file));

  const { data, error } = await httpMethods.post(API_ENDPOINTS.BOOKINGS.LIST, form);
  if (error) {
    return { booking: null, error: extractErrorMessage(error, 'Could not create this booking.') };
  }
  return { booking: extractBooking(data), error: null };
};

export const cancelBooking = async (bookingId) => {
  const { data, error } = await httpMethods.patch(API_ENDPOINTS.BOOKINGS.CANCEL(bookingId));
  if (error) {
    return { booking: null, error: extractErrorMessage(error, 'Could not cancel this booking.') };
  }
  return { booking: extractBooking(data), error: null };
};

export const payBooking = async (bookingId) => {
  const { data, error } = await httpMethods.patch(API_ENDPOINTS.BOOKINGS.PAY(bookingId));
  if (error) {
    return { booking: null, error: extractErrorMessage(error, 'Could not complete payment.') };
  }
  return { booking: extractBooking(data), error: null };
};

export const updateAdminBookingStatus = async (bookingId, status) => {
  const { data, error } = await httpMethods.patch(API_ENDPOINTS.BOOKINGS.STATUS(bookingId), {
    status,
  });
  if (error) {
    return { booking: null, error: extractErrorMessage(error, 'Could not update booking status.') };
  }
  return { booking: extractBooking(data), error: null };
};

export const updateAdminBookingMaterials = async (bookingId, materialItems) => {
  const { data, error } = await httpMethods.patch(API_ENDPOINTS.BOOKINGS.MATERIALS(bookingId), {
    materialItems,
  });
  if (error) {
    return { booking: null, error: extractErrorMessage(error, 'Could not save materials.') };
  }
  return { booking: extractBooking(data), error: null };
};
