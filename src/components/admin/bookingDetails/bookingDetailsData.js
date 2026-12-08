export const BOOKING_DETAILS_ICON_SIZE = 16;
export const BOOKING_DETAILS_BACK_ICON_SIZE = 20;
export const BOOKING_DETAILS_CHAT_ICON_SIZE = 18;
export const BOOKING_DETAILS_LIST_ICON_SIZE = 16;
export const BOOKING_DETAILS_TIMELINE_ICON_SIZE = 14;

export const BOOKING_DETAILS_PAGE_CLASS = 'flex min-w-0 flex-col gap-6 max-[425px]:gap-5';
export const BOOKING_DETAILS_HEADER_CLASS =
  'flex flex-col gap-4 min-[768px]:flex-row min-[768px]:items-start min-[768px]:justify-between';
export const BOOKING_DETAILS_BACK_LINK_CLASS =
  'inline-flex items-center gap-1 text-sm font-normal text-[#191c1f] transition-colors hover:text-brand-orange focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange';
export const BOOKING_DETAILS_TITLE_CLASS =
  'text-2xl font-bold leading-tight text-[#0f172b] min-[376px]:text-[28px] min-[768px]:text-[32px]';
export const BOOKING_DETAILS_SUBTITLE_CLASS =
  'mt-1 text-sm leading-5 text-[#62748e] min-[426px]:text-base';
export const BOOKING_DETAILS_CHAT_BUTTON_CLASS =
  'inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-orange px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-orange-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange min-[426px]:w-auto';
export const BOOKING_DETAILS_TOP_GRID_CLASS =
  'grid grid-cols-1 items-stretch gap-4 min-[768px]:grid-cols-2 min-[768px]:gap-[29px]';
export const BOOKING_DETAILS_STACK_CLASS = 'flex min-w-0 flex-col gap-4 min-[768px]:gap-5';
export const BOOKING_DETAILS_CARD_CLASS =
  'flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#f1f5f9] bg-white shadow-sm';
export const BOOKING_DETAILS_CARD_HEADER_CLASS =
  'flex min-h-[52px] items-start justify-between gap-2.5 px-4 py-4 max-[320px]:px-3 min-[376px]:gap-3 min-[426px]:items-center min-[426px]:px-5';
export const BOOKING_DETAILS_CARD_HEADER_MAIN_CLASS =
  'flex min-w-0 flex-1 items-start gap-2.5 min-[376px]:gap-3';
export const BOOKING_DETAILS_CARD_TITLE_WRAP_CLASS = 'min-w-0 flex-1';
export const BOOKING_DETAILS_CARD_TITLE_ROW_CLASS =
  'flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5';
export const BOOKING_DETAILS_CARD_TITLE_CLASS =
  'text-sm font-bold leading-5 text-[#0f172b]';
export const BOOKING_DETAILS_CARD_BODY_CLASS =
  'flex flex-1 flex-col border-t border-[#f8fafc] px-4 pb-5 pt-4 max-[320px]:px-3 min-[426px]:px-5';
export const BOOKING_DETAILS_ADD_MATERIAL_BUTTON_CLASS =
  'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md bg-[#fc6f32] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-orange-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange min-[376px]:px-6 min-[426px]:px-7 min-[426px]:py-4 min-[426px]:text-base';
export const BOOKING_DETAILS_ADD_MATERIAL_OVERLAY_CLASS =
  'fixed inset-0 z-50 flex items-center justify-center bg-[rgba(13,18,19,0.45)] p-3 min-[376px]:p-4';
export const BOOKING_DETAILS_BADGE_CLASS =
  'shrink-0 whitespace-nowrap rounded-full bg-[#ffedd4] px-2 py-0.5 text-xs font-semibold text-[#f54900]';
/** ≤425px: badge under title so header does not overflow on Mobile L/M/S. */
export const BOOKING_DETAILS_BADGE_MOBILE_CLASS = 'mt-1.5 inline-flex min-[426px]:hidden';
export const BOOKING_DETAILS_BADGE_DESKTOP_CLASS = 'hidden shrink-0 min-[426px]:inline-flex';
/** Figma: both cards share the same 2-col start-aligned meta grid (gap 76px). */
export const BOOKING_DETAILS_META_STACK_CLASS = 'flex flex-col gap-[14px]';
export const BOOKING_DETAILS_META_ROW_CLASS =
  'grid grid-cols-1 gap-3 min-[426px]:grid-cols-2 min-[426px]:gap-x-[76px] min-[426px]:gap-y-0';
export const BOOKING_DETAILS_META_ITEM_CLASS =
  'flex min-h-[38px] min-w-0 flex-col items-start text-left';
export const BOOKING_DETAILS_META_LABEL_CLASS =
  'text-xs font-medium leading-4 text-[#90a1b9]';
export const BOOKING_DETAILS_META_VALUE_CLASS =
  'pt-0.5 text-sm font-semibold leading-5 text-[#0f172b]';
export const BOOKING_DETAILS_META_HIGHLIGHT_CLASS =
  'pt-0.5 text-sm font-semibold leading-5 text-[#fc6f32]';
export const BOOKING_DETAILS_SERVICE_BLOCK_CLASS = 'flex flex-col gap-2 pb-4';
export const BOOKING_DETAILS_SERVICE_EYEBROW_CLASS =
  'text-xs font-medium uppercase tracking-[0.3px] text-[#90a1b9]';
export const BOOKING_DETAILS_SERVICE_TITLE_CLASS =
  'text-xl font-semibold leading-normal text-[#0b1e3d] min-[426px]:text-2xl';
export const BOOKING_DETAILS_SERVICE_DESCRIPTION_CLASS =
  'text-sm leading-[22.75px] text-[#45556c]';
export const BOOKING_DETAILS_LISTS_GRID_CLASS =
  'mt-1 grid grid-cols-1 gap-5 min-[768px]:grid-cols-2';
export const BOOKING_DETAILS_LIST_TITLE_CLASS =
  'text-xs font-semibold uppercase tracking-[0.3px] text-[#90a1b9]';
export const BOOKING_DETAILS_LIST_ITEM_CLASS =
  'flex items-start gap-2 pt-1.5 first:pt-0 text-sm text-[#314158]';
export const BOOKING_DETAILS_SERVICE_FOOTER_CLASS =
  'mt-4 flex flex-col gap-3 rounded-xl border border-[#f1f5f9] bg-[#f8fafc] p-4 min-[426px]:flex-row min-[426px]:items-center min-[426px]:justify-between min-[426px]:gap-4';
export const BOOKING_DETAILS_SERVICE_PRICE_CLASS =
  'text-xl font-bold leading-7 text-[#0f172b]';
export const BOOKING_DETAILS_SERVICE_PRICE_SUFFIX_CLASS =
  'text-sm font-normal leading-5 text-[#90a1b9]';
export const BOOKING_DETAILS_SERVICE_COLLECTED_CLASS =
  'text-xs leading-4 text-[#90a1b9] min-[426px]:text-right';
export const BOOKING_DETAILS_SERVICE_COLLECTED_EMPHASIS_CLASS =
  'text-xs font-semibold leading-4 text-[#45556c] min-[426px]:text-right';
export const BOOKING_DETAILS_MATERIALS_YES_CLASS =
  'rounded-full border border-[#ffd6a8] bg-[#fff7ed] px-2.5 py-1 text-xs font-semibold text-[#ca3500]';
export const BOOKING_DETAILS_MATERIALS_TABLE_WRAP_CLASS =
  'mt-4 overflow-x-auto rounded-xl border border-[#f1f5f9]';
/** No min-width — table must fit Mobile L/M/S (425 / 375 / 320) without clipping. */
export const BOOKING_DETAILS_MATERIALS_TABLE_CLASS =
  'w-full table-fixed text-left text-sm max-[425px]:text-xs';
export const BOOKING_DETAILS_MATERIALS_HEAD_CLASS =
  'bg-[#f8fafc] text-xs font-semibold text-[#90a1b9]';
export const BOOKING_DETAILS_MATERIALS_CELL_CLASS =
  'px-3 py-3 max-[425px]:px-2 max-[425px]:py-2.5 max-[320px]:px-1.5';
export const BOOKING_DETAILS_MATERIALS_ITEM_CELL_CLASS =
  'px-3 py-3 font-medium text-[#314158] max-[425px]:px-2 max-[425px]:py-2.5 max-[425px]:text-xs max-[320px]:px-1.5';
export const BOOKING_DETAILS_MATERIALS_QTY_CELL_CLASS =
  'w-[18%] whitespace-nowrap px-2 py-3 text-[#90a1b9] max-[425px]:px-1.5 max-[425px]:py-2.5 max-[320px]:w-[20%] max-[320px]:px-1';
export const BOOKING_DETAILS_MATERIALS_COST_HEAD_CLASS =
  'w-[16%] whitespace-nowrap px-3 py-3 text-right font-semibold text-[#90a1b9] max-[425px]:px-2 max-[425px]:py-2.5 max-[320px]:w-[18%] max-[320px]:px-1.5';
export const BOOKING_DETAILS_MATERIALS_COST_CELL_CLASS =
  'w-[16%] whitespace-nowrap px-3 py-3 text-right font-semibold text-[#0f172b] max-[425px]:px-2 max-[425px]:py-2.5 max-[320px]:w-[18%] max-[320px]:px-1.5';
export const BOOKING_DETAILS_PAYMENT_ROW_CLASS =
  'flex flex-col gap-4 min-[426px]:flex-row min-[426px]:items-end min-[426px]:justify-between';
export const BOOKING_DETAILS_PAYMENT_PRICE_CLASS =
  'text-2xl font-bold leading-8 text-[#0f172b]';
export const BOOKING_DETAILS_PAYMENT_SUFFIX_CLASS =
  'text-sm font-normal leading-5 text-[#90a1b9]';
export const BOOKING_DETAILS_PAYMENT_STATUS_CLASS =
  'pt-0.5 text-sm font-semibold leading-5 text-[#45556c]';
export const BOOKING_DETAILS_TIMELINE_LIST_CLASS = 'pl-1';
export const BOOKING_DETAILS_TIMELINE_STEP_CLASS = 'relative flex gap-4 pb-6 last:pb-0';
export const BOOKING_DETAILS_TIMELINE_COMPLETE_DOT_CLASS =
  'relative z-[1] flex size-7 shrink-0 items-center justify-center rounded-full bg-[#ff6900]';
export const BOOKING_DETAILS_TIMELINE_PENDING_DOT_CLASS =
  'relative z-[1] flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-[#e2e8f0] bg-white';
export const BOOKING_DETAILS_TIMELINE_PENDING_INNER_CLASS = 'size-2 rounded-full bg-[#e2e8f0]';
export const BOOKING_DETAILS_TIMELINE_COMPLETE_LINE_CLASS =
  'absolute left-[13px] top-7 h-[60px] w-px bg-[#ffd6a8]';
export const BOOKING_DETAILS_TIMELINE_PENDING_LINE_CLASS =
  'absolute left-[13px] top-7 h-[42px] w-px bg-[#f1f5f9]';
export const BOOKING_DETAILS_NOT_FOUND_CLASS =
  'rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center min-[426px]:p-10';

export const BOOKING_DETAILS_DEFAULT_MATERIAL_ITEMS = [
  { id: 'panel', name: '200A Main Breaker Panel', qty: '1 unit', cost: '$85' },
  { id: 'breakers', name: 'Circuit Breakers 15A', qty: '6 pcs', cost: '$30' },
  { id: 'wire', name: 'AWG Wire 10/2', qty: '50 ft', cost: '$40' },
  { id: 'junction', name: 'Junction Box', qty: '2 pcs', cost: '$20' },
  { id: 'conduit', name: 'Conduit & Fittings', qty: '1 set', cost: '$10' },
];

export const BOOKING_DETAILS_DEFAULT_MATERIAL_TOTAL = '$185';

export const BOOKING_DETAILS_DEFAULT_INCLUSIONS = [
  'Panel removal and disposal',
  'New 200A panel installation',
  'Circuit transfer and labeling',
  'Safety inspection preparation',
  'Code-compliant grounding check',
];

export const BOOKING_DETAILS_DEFAULT_EXCLUSIONS = [
  'Permit fees',
  'Additional rewiring beyond panel',
  'Appliance upgrades',
  'Emergency after-hours premium',
];

export const BOOKING_DETAILS_DEFAULT_TIMELINE = [
  {
    id: 'submitted',
    title: 'Booking Submitted',
    timestamp: 'Jan 15, 2024 · 9:32 AM',
    description: 'Your booking request was received successfully.',
    state: 'complete',
  },
  {
    id: 'material-paid',
    title: 'Material Paid',
    description: 'Payment confirmation and receipt generation.',
    state: 'pending',
  },
  {
    id: 'technician',
    title: 'Technician Assigned',
    description: 'Best-matched technician will be assigned.',
    state: 'pending',
  },
  {
    id: 'in-progress',
    title: 'Work In Progress',
    description: 'Technician is on-site performing the service.',
    state: 'pending',
  },
  {
    id: 'completed',
    title: 'Completed',
    description: 'Service completed and signed off.',
    state: 'pending',
  },
];

export const BOOKING_DETAILS_DEFAULT_CUSTOMER = {
  name: 'MD. Ismail Molla',
  location: '2464 Royal Ln. Mesa, New Jersey 45463',
  phone: '(229) 555-0109',
  preferredContact: 'Chat',
  email: 'debbie.baker@example.com',
};

export const BOOKING_DETAILS_DEFAULT_SUMMARY = {
  bookingDate: 'Jan 15, 2024',
  appointmentDate: 'Jan 22, 2024',
  appointmentTime: '10:00 AM',
  category: 'Electrical',
  package: 'Premium',
  duration: '3–4 hours',
};

export const BOOKING_DETAILS_DEFAULT_SERVICE = {
  description: [
    'Complete upgrade of your residential electrical panel from 100A to 200A service. Includes removal of old panel,',
    'installation of new main breaker panel, transfer of existing circuits, and inspection preparation.',
  ],
  inclusions: BOOKING_DETAILS_DEFAULT_INCLUSIONS,
  exclusions: BOOKING_DETAILS_DEFAULT_EXCLUSIONS,
  startingPrice: '$320',
};

export const BOOKING_DETAILS_DEFAULT_PAYMENT = {
  bookingPrice: '$320',
  paymentStatus: 'Pay After Completion',
  badge: 'Payment Required',
};

export const BOOKING_DETAILS_CREATED_DATE = '2026-02-15';
