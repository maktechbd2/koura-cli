const formatOfferCost = (cost) => {
  const amount = Number(String(cost ?? '').replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(amount)) {
    return '$0';
  }
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
};

export const getBookingsChatCustomerName = (booking) =>
  booking?.contactName || booking?.customer?.name || booking?.customer || 'Customer';

export const mapBookingsChatMessage = (message, currentUserId) => ({
  id: message.id,
  type: String(message?.sender?.id) === String(currentUserId) ? 'sent' : 'received',
  text: String(message?.body ?? message?.content ?? '').trim(),
  imageUrl: message?.imageUrl || null,
  position: 'single',
});

export const buildBookingsChatOfferFromBooking = (booking) => {
  const items = Array.isArray(booking?.materialItems) ? booking.materialItems : [];
  if (!booking) {
    return null;
  }

  if (items.length === 0) {
    return null;
  }

  const lineItems = items.map((item, index) => ({
    id: item.id || `material-${index + 1}`,
    item: item.name,
    quantity: item.qty,
    cost: Number(String(item.cost ?? '').replace(/[^0-9.]/g, '')) || 0,
    costLabel:
      typeof item.cost === 'string' && item.cost.startsWith('$')
        ? item.cost
        : formatOfferCost(item.cost),
  }));
  const total = lineItems.reduce((sum, lineItem) => sum + lineItem.cost, 0);

  return {
    bookingId: booking.bookingCode || booking.id,
    lineItems,
    totalLabel: formatOfferCost(total),
  };
};

export const formatBookingsChatTimestamp = (value = new Date()) => {
  const date = value instanceof Date ? value : new Date(value);
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;

  return {
    dateLabel: safeDate.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }),
    timeLabel: safeDate.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }),
  };
};

export const createBookingsChatSentMessage = (text, now = Date.now()) => ({
  id: `sent-${now}`,
  type: 'sent',
  text,
  position: 'single',
});
