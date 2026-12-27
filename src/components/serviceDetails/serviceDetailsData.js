import { getCatalogServiceById } from '../catalog/catalogRegistry';
import { getPostedServiceById } from '../../services/postedServicesStore';
import { SERVICE_DETAILS_CONTENT } from './serviceDetailsCopy';
import { getServiceDetailsConfigOverlay } from './serviceDetailsConfigOverlays';

export const SERVICE_PACKAGES = {
  STANDARD: 'standard',
  PREMIUM: 'premium',
};

export const GALLERY_THUMBNAIL_COUNT = 4;
export const FIRST_PHOTO_NUMBER = 1;
export const INITIAL_IMAGE_INDEX = 0;
export const HERO_IMAGE_WIDTH = 758;
export const HERO_IMAGE_HEIGHT = 624;
export const THUMBNAIL_IMAGE_HEIGHT = 136;
export const STAR_COUNT = 5;
export const STAR_ICON_SIZE = 12;
export const CLOCK_ICON_SIZE = 13;
export const INCLUSION_CHECK_ICON_SIZE = 12;
export const INCLUSION_ALERT_ICON_SIZE = 20;
export const FEATURE_ICON_SIZE = 22;
export const RADIO_ICON_SIZE = 20;
export const RECYCLE_ICON_SIZE = 20;
/** Recycle old materials adds this percent of the selected package price. */
export const RECYCLE_SURCHARGE_RATE = 0.05;
export const CLOSE_ICON_SIZE = 20;
export const CONTACT_METHODS = {
  PHONE: 'phone',
  EMAIL: 'email',
  CHAT: 'chat',
};

export const UNSELECTED_CONTACT_METHOD = '';
export const CONTACT_METHOD_ICON_SIZE = 22;
export const CONTACT_METHOD_ICON_WRAP_CLASS = 'flex size-12 items-center justify-center rounded-2xl';
export const CONTACT_METHOD_OPTION_PADDING_CLASS = 'p-[26px]';
export const CONTACT_METHOD_HEADER_MAX_WIDTH_CLASS = 'max-w-[409px]';
export const CONTACT_METHOD_OPTIONS_MAX_WIDTH_CLASS = 'max-w-[823px]';
export const CONTACT_METHOD_SECTION_SHADOW_CLASS =
  'shadow-[0px_-6px_68.6px_0px_rgba(125,125,125,0.16)]';
export const MOUNT_ENTER_OFFSET = 16;
export const MOUNT_ENTER_DURATION = 0.45;

export const DETAILS_SPLIT_GRID_CLASS =
  'mt-6 grid min-w-0 items-stretch gap-x-5 gap-y-4 lg:grid-cols-2';
export const ZIP_PANEL_GRID_CELL_CLASS = 'min-w-0 lg:col-start-2';
/** Frame keeps prior column fill/alignment; image covers it so swaps never resize layout. */
export const HERO_FRAME_CLASS =
  'relative h-64 w-full min-w-0 overflow-hidden rounded-xl sm:h-80 lg:h-auto lg:min-h-0 lg:flex-1';
export const HERO_IMAGE_CLASS = 'absolute inset-0 size-full object-cover';
export const PACKAGE_CARD_MIN_HEIGHT_CLASS = 'min-h-[310px]';
export const THUMBNAIL_IMAGE_CLASS =
  'h-16 w-full min-w-0 max-w-full object-cover sm:h-24 lg:h-[136px]';
export const GALLERY_THUMBNAIL_GRID_CLASS = 'min-w-0 grid-cols-4';
export const SUMMARY_TITLE_CLASS =
  'text-2xl font-semibold text-brand-ink sm:text-[32px] sm:leading-10';
export const SUMMARY_META_CLASS =
  'mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-500';
export const SUMMARY_RATING_META_CLASS =
  'flex items-center gap-1 border-r border-[#878787] pr-4';
export const SUMMARY_DURATION_META_CLASS = 'flex items-center gap-1';
export const LIGHTING_CATALOG_TITLE = 'Lighting';
export const INCLUSION_HEADING_CLASS = 'text-2xl font-bold text-gray-700';
export const INCLUSION_LIST_CARD_CLASS = 'mt-6 min-h-[248px] rounded-2xl bg-white p-8';
export const INCLUSION_LIST_CLASS = 'flex flex-col gap-4';
export const INCLUSION_ITEM_CLASS =
  'flex min-w-0 items-center gap-3 text-base leading-6 break-words text-gray-700';
export const INCLUSION_INCLUDED_BADGE_CLASS =
  'flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-orange-light';
export const INCLUSION_EXCLUDED_BADGE_CLASS =
  'flex size-5 shrink-0 items-center justify-center';
export const INCLUDED_ICON_CLASS = 'text-brand-orange';
export const EXCLUDED_ICON_CLASS = 'text-red-500';
export const RADIO_FILL_SELECTED = 'currentColor';
export const RADIO_FILL_IDLE = 'none';
export const BREADCRUMB_SEPARATOR = '>';

export const ZIP_PANEL_IDS = {
  TITLE: 'service-zip-title',
  FIELD: 'service-zip-code',
};

export const CONTACT_METHOD_IDS = {
  TITLE: 'service-contact-method-title',
};

export const CREATE_ACCOUNT_IDS = {
  TITLE: 'service-create-account-title',
};

export const CREATE_ACCOUNT_SECTION_SHADOW_CLASS =
  'shadow-[-7px_0px_11.4px_0px_rgba(0,0,0,0.25)]';
export const CREATE_ACCOUNT_FIELD_BG_CLASS = 'bg-[#e6effe]';
export const CREATE_ACCOUNT_FIELD_HEIGHT_CLASS = 'h-[60px]';
export const CREATE_ACCOUNT_SIGN_UP_BTN_CLASS =
  'flex h-12 w-full cursor-pointer items-center justify-center rounded-lg bg-[#0160f2] px-4 py-3 text-base font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0160f2] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';
export const CREATE_ACCOUNT_SOCIAL_BTN_CLASS =
  'flex w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-gray-300 bg-white px-4 py-[17px] text-base font-bold text-black shadow-sm transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 sm:px-6 sm:text-lg';
export const CREATE_ACCOUNT_FORM_FIELD_FORM_GAP_CLASS = 'gap-4';
export const CREATE_ACCOUNT_SOCIAL_ICON_SIZE = 24;
export const CREATE_ACCOUNT_CLOSE_ICON_SIZE = 24;
export const CREATE_ACCOUNT_EYE_ICON_SIZE = 18;

export const SERVICE_CHAT_IDS = {
  TITLE: 'service-chat-title',
};

export const SERVICE_CHAT_HEADER_HEIGHT_CLASS = 'h-20';
export const SERVICE_CHAT_PRO_AVATAR_SIZE = 38;
export const SERVICE_CHAT_PRO_ONLINE_DOT_SIZE = 8;
export const SERVICE_CHAT_MESSAGE_AVATAR_SIZE = 56;
export const SERVICE_CHAT_CLOSE_ICON_SIZE = 24;
export const SERVICE_CHAT_SEND_ICON_SIZE = 18;
export const SERVICE_CHAT_OFFER_ICON_SIZE = 20;
export const SERVICE_CHAT_PAY_ICON_SIZE = 18;
export const SERVICE_CHAT_PANEL_MIN_HEIGHT_CLASS = 'min-h-[600px] lg:min-h-[854px]';
export const SERVICE_CHAT_PANEL_SHADOW_CLASS =
  'shadow-[0px_40px_42.4px_0px_rgba(255,255,255,0.25)]';
export const SERVICE_CHAT_BUBBLE_MAX_WIDTH_CLASS = 'max-w-[75vw] sm:max-w-[70%] lg:max-w-[65%]';
export const SERVICE_CHAT_CONTENT_PADDING_CLASS = 'px-4 sm:px-10';
export const SERVICE_CHAT_MESSAGE_GAP_CLASS = 'gap-[23px]';
export const SERVICE_CHAT_OFFER_WIDTH_PX = 1118;
export const SERVICE_CHAT_OFFER_CARD_WIDTH_CLASS = `w-full min-w-0 max-w-[${SERVICE_CHAT_OFFER_WIDTH_PX}px] sm:w-[76.9%]`;

export const SERVICE_CHAT_OFFER_BOOKING_ID = 'BK-001';
export const SERVICE_CHAT_OFFER_TOTAL = 185;
export const SERVICE_CHAT_OFFER_CARD_CLASS =
  'min-w-0 rounded-[14px] border-2 border-[#f59e0b] bg-[#fff8ee] p-3 sm:p-[26px]';
export const SERVICE_CHAT_OFFER_TABLE_GRID_CLASS =
  'grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(3.25rem,5.5rem)_minmax(2.75rem,4rem)] items-center gap-x-1 sm:grid-cols-[minmax(0,1fr)_minmax(5rem,8rem)_minmax(4rem,5.5rem)] sm:gap-x-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(4.5rem,auto)]';
export const SERVICE_CHAT_OFFER_QTY_CELL_CLASS = 'text-center whitespace-nowrap';
export const SERVICE_CHAT_OFFER_TABLE_WRAP_CLASS =
  'mt-4 min-w-0 overflow-hidden rounded-xl border border-[#585858]';
export const SERVICE_CHAT_OFFER_TABLE_HEADER_CLASS =
  'border-b border-[#f1f5f9] bg-white px-2 py-3 text-[10px] font-semibold text-[#383838] sm:px-4 sm:text-xs';
export const SERVICE_CHAT_OFFER_TABLE_ROW_CLASS =
  'border-b border-[#c4c4c4] px-2 py-3 text-xs last:border-b-0 sm:px-4 sm:text-sm';
export const SERVICE_CHAT_OFFER_TABLE_TOTAL_CLASS =
  'bg-white px-2 py-3.5 text-xs font-bold text-[#0f172b] sm:px-4 sm:text-sm';
export const SERVICE_CHAT_OFFER_PAY_BUTTON_CLASS =
  'mt-4 inline-flex w-[213px] cursor-pointer items-center justify-center gap-1 rounded-[10px] bg-[#f59e0b] px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-amber-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500';
export const SERVICE_CHAT_OFFER_ICON_WRAP_CLASS =
  'flex size-10 shrink-0 items-center justify-center rounded-full bg-[#00a63e] text-white';

export const SERVICE_CHAT_PRO = {
  name: 'Ope',
  avatarAlt: 'Service professional Ope',
};

export const SERVICE_CHAT_OFFER_LINE_ITEMS = [
  { id: 'panel', item: '200A Main Breaker Panel', quantity: '1 unit', cost: 85 },
  { id: 'breakers', item: 'Circuit Breakers 15A', quantity: '6 pcs', cost: 30 },
  { id: 'wire', item: 'AWG Wire 10/2', quantity: '50 ft', cost: 40 },
];

export const buildServiceChatOffer = ({ selectedPackage }) => {
  const lineItems = SERVICE_CHAT_OFFER_LINE_ITEMS.map((lineItem) => ({
    ...lineItem,
    costLabel: `$${lineItem.cost}`,
  }));

  return {
    bookingId: SERVICE_CHAT_OFFER_BOOKING_ID,
    lineItems,
    totalLabel: `$${SERVICE_CHAT_OFFER_TOTAL}`,
    packagePrice: selectedPackage.price,
  };
};

export const formatServiceChatTimestamp = () => {
  const now = new Date();
  const dateLabel = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
  const timeLabel = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  return { dateLabel, timeLabel };
};

const STANDARD_PRICE_OFFSET = 70;
const PREMIUM_PRICE_OFFSET = 125;

export const EMPTY_CATALOG_SERVICE_DETAILS = {
  service: undefined,
  packages: [],
  overview: '',
  includedItems: [],
  excludedItems: [],
  additionalFeatures: [],
  sizes: [],
  options: [],
  galleryImages: [],
  otherImages: [],
};

export const DEFAULT_INCLUDED_ITEMS = [
  'Qualified technician for the booked service',
  'Professional labor for the selected service',
  'Secure installation or repair as specified',
  'Full functionality testing',
  'Basic cleanup of the work area',
];

export const LIGHTING_INCLUDED_ITEMS = [
  'New ceiling light fixture (customer choice from catalog)',
  'Professional installation by certified electrician',
  'Wiring inspection and connector verification',
  'Cleanup of work area and debris removal',
  '30-day workmanship warranty',
];

const INCLUDED_ITEMS_BY_CATALOG = {
  [LIGHTING_CATALOG_TITLE]: LIGHTING_INCLUDED_ITEMS,
};

export const getIncludedItems = (catalogTitle) =>
  INCLUDED_ITEMS_BY_CATALOG[catalogTitle] ?? DEFAULT_INCLUDED_ITEMS;

export const DEFAULT_EXCLUDED_ITEMS = [
  'Cost of materials, fixtures, or replacement parts',
  'Additional wiring, framing, or structural upgrades',
  'Painting or drywall repairs',
  'Complex site conditions billed as an additional fee',
  'Permit fees if required by local code',
];

export const LIGHTING_EXCLUDED_ITEMS = [
  'Materials for recessed can retrofits',
  'Wall / ceiling drywall repair (if needed)',
  'Electrical panel upgrades',
  'Custom fixture orders beyond standard catalog',
  'Permit fees (if required by municipality)',
];

const EXCLUDED_ITEMS_BY_CATALOG = {
  [LIGHTING_CATALOG_TITLE]: LIGHTING_EXCLUDED_ITEMS,
};

export const getExcludedItems = (catalogTitle) =>
  EXCLUDED_ITEMS_BY_CATALOG[catalogTitle] ?? DEFAULT_EXCLUDED_ITEMS;

const STANDARD_FEATURES = [
  'Standard Light Installation',
  'Basic Wiring Connection',
  'Secure Fixture Mounting',
  'Functionality Testing',
  'Basic Cleanup',
];

const PREMIUM_FEATURES = [
  'Everything in Standard',
  'Premium Installation Service',
  'Advanced Wiring Check',
  'Fixture Alignment & Finishing',
  'Priority Scheduling',
  'Detailed Final Inspection',
];

export const buildServiceOverview = (title) =>
  `Our professional ${title} service ensures your project is completed safely, securely, and in compliance with applicable standards. Whether you're replacing an existing setup or installing something new, our experienced technicians provide reliable workmanship and attention to detail. We carefully inspect the current conditions, complete the work securely, test all connections, and ensure everything functions properly before finishing the job. Our goal is to improve both the appearance and functionality of your space while maintaining the highest safety standards.`;

export const getServicePackages = (service) => [
  {
    id: SERVICE_PACKAGES.STANDARD,
    title: SERVICE_DETAILS_CONTENT.packages.standardTitle,
    price: service.price + STANDARD_PRICE_OFFSET,
    features: STANDARD_FEATURES,
  },
  {
    id: SERVICE_PACKAGES.PREMIUM,
    title: SERVICE_DETAILS_CONTENT.packages.premiumTitle,
    price: service.price + PREMIUM_PRICE_OFFSET,
    features: PREMIUM_FEATURES,
  },
];

export const buildGalleryImageList = (primaryImage, otherImages = []) => {
  const extraUrls = (Array.isArray(otherImages) ? otherImages : [])
    .map((image) => image?.previewUrl)
    .filter(Boolean);
  const uniqueUrls = [...new Set([primaryImage, ...extraUrls].filter(Boolean))];

  if (uniqueUrls.length === 0) {
    return [];
  }

  return Array.from(
    { length: GALLERY_THUMBNAIL_COUNT },
    (_, index) => uniqueUrls[index % uniqueUrls.length],
  );
};

const buildPostedServiceDetails = (postedService) => {
  const service = getCatalogServiceById(postedService.id);
  const details = postedService.details ?? {};
  const otherImages = details.otherImages ?? [];

  return {
    service,
    packages: details.packages ?? getServicePackages(service),
    overview: details.overview || buildServiceOverview(service.title),
    includedItems:
      details.includedItems?.length > 0
        ? details.includedItems
        : getIncludedItems(service.catalogTitle),
    excludedItems:
      details.excludedItems?.length > 0
        ? details.excludedItems
        : getExcludedItems(service.catalogTitle),
    additionalFeatures: details.additionalFeatures ?? [],
    sizes: details.sizes ?? [],
    options: details.options ?? [],
    otherImages,
    galleryImages: buildGalleryImageList(service?.image, otherImages),
  };
};

export const getCatalogServiceDetails = (serviceId) => {
  const postedService = getPostedServiceById(serviceId);
  if (postedService) {
    return buildPostedServiceDetails(postedService);
  }

  const service = getCatalogServiceById(serviceId);

  if (!service) {
    return {
      ...EMPTY_CATALOG_SERVICE_DETAILS,
    };
  }

  const overlay = getServiceDetailsConfigOverlay(service);

  return {
    service,
    packages: getServicePackages(service),
    overview: buildServiceOverview(service.title),
    includedItems: getIncludedItems(service.catalogTitle),
    excludedItems: getExcludedItems(service.catalogTitle),
    additionalFeatures: overlay.additionalFeatures,
    sizes: overlay.sizes,
    options: overlay.options,
    otherImages: [],
    galleryImages: buildGalleryImageList(service.image),
  };
};

/** Round currency to 2 decimal places (e.g. 487 * 5% → 24.35). */
export const roundMoney = (amount) => {
  const value = Number(amount);
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.round(value * 100) / 100;
};

/** Display money with 2 decimals only when needed ($145 vs $511.35). */
export const formatMoneyAmount = (amount) => {
  const value = roundMoney(amount);
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
};

export const computeRecycleSurcharge = (packagePrice) => {
  const price = Number(packagePrice);
  if (!Number.isFinite(price) || price <= 0) {
    return 0;
  }

  return roundMoney(price * RECYCLE_SURCHARGE_RATE);
};

export const getPriceWithRecycleSurcharge = (packagePrice, recycleOldMaterials) => {
  const price = Number(packagePrice);
  if (!Number.isFinite(price) || price <= 0) {
    return 0;
  }

  const basePrice = roundMoney(price);
  if (!recycleOldMaterials) {
    return basePrice;
  }

  return roundMoney(basePrice + computeRecycleSurcharge(basePrice));
};

export const applyRecycleSurchargeToPackages = (packages, recycleOldMaterials) =>
  (Array.isArray(packages) ? packages : []).map((servicePackage) => ({
    ...servicePackage,
    price: getPriceWithRecycleSurcharge(servicePackage.price, recycleOldMaterials),
  }));

export const createConfirmedCartItem = ({
  service,
  selectedPackage,
  needsMaterials,
  recycleOldMaterials,
  additionalFeatureSurcharge = 0,
  extraQuantity = 0,
  zipCode = '',
  sizeId = '',
  optionId = '',
  preferredContact = '',
}) => {
  const basePrice = Number(selectedPackage.price) || 0;
  const featureSurcharge = roundMoney(additionalFeatureSurcharge);
  const laborPrice = roundMoney(basePrice + featureSurcharge);
  const recycleSurcharge = recycleOldMaterials ? computeRecycleSurcharge(laborPrice) : 0;

  return {
    id: `${service.id}-${selectedPackage.id}`,
    serviceId: service.id,
    packageId: selectedPackage.id,
    price: getPriceWithRecycleSurcharge(laborPrice, recycleOldMaterials),
    title: service.title,
    image: service.image || service.bannerUrl || '',
    duration: service.duration || service.durationLabel || '',
    category: service.catalogTitle || service.category?.name || '',
    needsMaterials,
    recycleOldMaterials,
    recycleSurcharge,
    additionalFeatureSurcharge: featureSurcharge,
    extraQuantity,
    zipCode,
    sizeId,
    optionId,
    preferredContact,
  };
};
