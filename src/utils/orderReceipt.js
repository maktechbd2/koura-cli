import { APP_CONFIG } from '../config';
import { ORDER_STATUS_LABELS, ORDER_TIER_LABELS } from '../components/orders/ordersData';

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN_X = 44;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

const sanitizePdfText = (value) =>
  String(value ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014\u00B7]/g, '-')
    .replace(/[\u2713\u2714]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const escapePdfLiteral = (text) =>
  sanitizePdfText(text).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

const estimateTextWidth = (text, fontSize, isBold = false) => {
  const clean = sanitizePdfText(text);
  let units = 0;
  for (let index = 0; index < clean.length; index += 1) {
    const ch = clean[index];
    if ('ilI.,:;!| \'`'.includes(ch)) {
      units += 0.28;
    } else if ('fjrt()-/'.includes(ch)) {
      units += 0.36;
    } else if ('mwMW@%'.includes(ch)) {
      units += 0.84;
    } else if (ch >= 'A' && ch <= 'Z') {
      units += 0.67;
    } else if (ch >= '0' && ch <= '9') {
      units += 0.56;
    } else {
      units += 0.54;
    }
  }
  return units * fontSize * (isBold ? 1.04 : 1);
};

const wrapText = (text, maxWidth, fontSize, isBold = false) => {
  const clean = sanitizePdfText(text);
  if (!clean) return [''];
  const words = clean.split(' ');
  const lines = [];
  let current = '';

  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize, isBold) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  });

  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
};

const rgb = (hex) => {
  const clean = hex.replace('#', '');
  const r = (parseInt(clean.slice(0, 2), 16) / 255).toFixed(3);
  const g = (parseInt(clean.slice(2, 4), 16) / 255).toFixed(3);
  const b = (parseInt(clean.slice(4, 6), 16) / 255).toFixed(3);
  return `${r} ${g} ${b}`;
};

const parseAmount = (value) => {
  const numeric = Number(String(value ?? '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(numeric) ? numeric : 0;
};

const formatCurrency = (value) => `$${parseAmount(value).toFixed(2)}`;

const formatDate = (value) => {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return sanitizePdfText(value) || '-';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
};

const buildPdfBytes = (contentStream) => {
  const encoder = new TextEncoder();
  const streamBytes = encoder.encode(contentStream);

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  const chunks = [];
  let offset = 0;
  const pushText = (text) => {
    const bytes = encoder.encode(text);
    chunks.push(bytes);
    offset += bytes.length;
  };

  pushText('%PDF-1.4\n');
  const offsets = [0];
  objects.forEach((obj) => {
    offsets.push(offset);
    pushText(obj);
  });

  const xrefStart = offset;
  pushText(`xref\n0 ${objects.length + 1}\n`);
  pushText('0000000000 65535 f \n');
  for (let index = 1; index <= objects.length; index += 1) {
    pushText(`${String(offsets[index]).padStart(10, '0')} 00000 n \n`);
  }

  pushText(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`,
  );

  const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const result = new Uint8Array(totalLength);
  let cursor = 0;
  chunks.forEach((chunk) => {
    result.set(chunk, cursor);
    cursor += chunk.length;
  });
  return result;
};

const createPdfCanvas = () => {
  const ops = [];
  const toY = (topY) => PAGE_HEIGHT - topY;

  const fillRect = (x, topY, width, height, hex) => {
    ops.push(`${rgb(hex)} rg ${x.toFixed(2)} ${(toY(topY + height)).toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re f`);
  };

  const strokeRect = (x, topY, width, height, hex, lineWidth = 0.75) => {
    ops.push(
      `${lineWidth.toFixed(2)} w ${rgb(hex)} RG ${x.toFixed(2)} ${(toY(topY + height)).toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re S`,
    );
  };

  const drawLine = (x1, topY1, x2, topY2, hex, lineWidth = 0.75) => {
    ops.push(
      `${lineWidth.toFixed(2)} w ${rgb(hex)} RG ${x1.toFixed(2)} ${toY(topY1).toFixed(2)} m ${x2.toFixed(2)} ${toY(topY2).toFixed(2)} l S`,
    );
  };

  const drawText = (text, x, topY, { size = 10, bold = false, color = '#0F172B', align = 'left' } = {}) => {
    const clean = sanitizePdfText(text);
    if (!clean) return;
    const font = bold ? 'F2' : 'F1';
    const textWidth = estimateTextWidth(clean, size, bold);
    const drawX = align === 'right' ? x - textWidth : align === 'center' ? x - textWidth / 2 : x;
    const baselineY = toY(topY + size * 0.78);
    ops.push(
      `BT /${font} ${size} Tf ${rgb(color)} rg 1 0 0 1 ${drawX.toFixed(2)} ${baselineY.toFixed(2)} Tm (${escapePdfLiteral(clean)}) Tj ET`,
    );
  };

  return {
    fillRect,
    strokeRect,
    drawLine,
    drawText,
    toString: () => ops.join('\n'),
  };
};

const normalizeReceiptData = ({ order, booking }) => {
  const brandName = APP_CONFIG.NAME || 'Logoipsum';
  const orderCode = booking?.orderCode || order?.orderId || 'ORDER';
  const bookingCode = booking?.bookingCode || order?.bookingCode || '-';
  const statusLabel =
    ORDER_STATUS_LABELS[order?.status] ||
    sanitizePdfText(booking?.status || 'Completed').replace(/_/g, ' ');
  const tierLabel =
    booking?.selection?.packageName ||
    (booking?.tier === 'PREMIUM' ? 'Premium' : ORDER_TIER_LABELS[order?.tier] || 'Standard');

  const serviceTitle = booking?.service?.title || order?.title || 'Home Service';
  const categoryParts = [
    booking?.service?.category?.name,
    booking?.service?.subCategory?.name,
  ].filter(Boolean);
  const serviceCategory =
    categoryParts.length > 0 ? categoryParts.join(' - ') : order?.category || 'General Service';

  const bookedOn = booking?.bookedOn ? formatDate(booking.bookedOn) : order?.bookedOn || '-';
  const appointmentDate = booking?.appointmentDate
    ? formatDate(booking.appointmentDate)
    : order?.appointment || '-';
  const appointmentTime = booking?.appointmentTime ? ` (${booking.appointmentTime})` : '';
  const duration = booking?.durationLabel || booking?.service?.durationLabel || order?.duration || '-';

  const customerName = booking?.contactName || booking?.customer?.name || 'Valued Customer';
  const customerEmail = booking?.contactEmail || booking?.customer?.email || '';
  const customerPhone = booking?.contactPhone || booking?.customer?.phone || '';
  const addressParts = [booking?.streetAddress, booking?.city, booking?.zipCode].filter(Boolean);
  const customerAddress = addressParts.join(', ');

  const serviceCost = parseAmount(booking?.serviceCost ?? order?.serviceCost);
  const rawMaterialItems = Array.isArray(booking?.materialItems)
    ? booking.materialItems
    : Array.isArray(order?.materialItems)
      ? order.materialItems
      : [];
  const materialItems = rawMaterialItems.map((item) => ({
    name: sanitizePdfText(item.name || 'Material'),
    qty: sanitizePdfText(item.qty || '1'),
    cost: parseAmount(item.cost),
  }));

  const materialAmount =
    parseAmount(booking?.materialAmount ?? order?.materialTotal) ||
    materialItems.reduce((sum, item) => sum + item.cost, 0);
  const materialStatusLabel = sanitizePdfText(order?.materialPayment?.label || 'No material charge');

  const recycleAmount = booking?.recycleOldMaterials ? parseAmount(booking?.recycleAmount) : 0;
  const grandTotal = serviceCost + materialAmount + recycleAmount;

  const paymentStatus =
    booking?.status === 'CANCELLED'
      ? 'Cancelled'
      : booking?.status === 'COMPLETED' || order?.status === 'completed'
        ? 'Completed'
        : 'Pending';

  return {
    brandName,
    orderCode,
    bookingCode,
    statusLabel,
    tierLabel: sanitizePdfText(tierLabel),
    serviceTitle,
    serviceCategory,
    bookedOn,
    appointmentLabel: `${appointmentDate}${appointmentTime}`,
    duration,
    customerName,
    customerEmail,
    customerPhone,
    customerAddress,
    serviceCost,
    materialItems,
    materialAmount,
    materialStatusLabel,
    recycleAmount,
    grandTotal,
    paymentStatus,
    issuedDate: formatDate(new Date()),
  };
};

export const buildOrderReceiptPdfBytes = ({ order, booking } = {}) => {
  const data = normalizeReceiptData({ order, booking });
  const canvas = createPdfCanvas();

  // Header banner
  canvas.fillRect(0, 0, PAGE_WIDTH, 92, '#0F172B');
  canvas.fillRect(0, 92, PAGE_WIDTH, 4, '#FB6500');

  canvas.drawText(data.brandName, MARGIN_X, 24, { size: 22, bold: true, color: '#FFFFFF' });
  canvas.drawText('Home Services - Official Order Receipt', MARGIN_X, 54, {
    size: 10,
    color: '#CBD5E1',
  });

  canvas.drawText('RECEIPT', PAGE_WIDTH - MARGIN_X, 22, {
    size: 16,
    bold: true,
    color: '#FB6500',
    align: 'right',
  });
  canvas.drawText(`Order ID: ${data.orderCode}`, PAGE_WIDTH - MARGIN_X, 46, {
    size: 9.5,
    bold: true,
    color: '#FFFFFF',
    align: 'right',
  });
  canvas.drawText(`Issued: ${data.issuedDate}`, PAGE_WIDTH - MARGIN_X, 62, {
    size: 9,
    color: '#CBD5E1',
    align: 'right',
  });

  let y = 116;

  // Order meta strip
  canvas.fillRect(MARGIN_X, y, CONTENT_WIDTH, 54, '#F8FAFC');
  canvas.strokeRect(MARGIN_X, y, CONTENT_WIDTH, 54, '#E2E8F0');

  const metaCols = [
    { label: 'ORDER STATUS', value: data.statusLabel, color: '#008236' },
    { label: 'PACKAGE', value: data.tierLabel, color: '#0F172B' },
    { label: 'BOOKED ON', value: data.bookedOn, color: '#0F172B' },
    { label: 'APPOINTMENT', value: data.appointmentLabel, color: '#0F172B' },
  ];
  const colWidth = CONTENT_WIDTH / metaCols.length;
  metaCols.forEach((col, index) => {
    const colX = MARGIN_X + index * colWidth + 12;
    canvas.drawText(col.label, colX, y + 11, { size: 7.5, bold: true, color: '#64748B' });
    const valueLines = wrapText(col.value, colWidth - 20, 9.5, true).slice(0, 2);
    valueLines.forEach((line, lineIndex) => {
      canvas.drawText(line, colX, y + 25 + lineIndex * 11, {
        size: 9.5,
        bold: true,
        color: col.color,
      });
    });
  });

  y += 74;

  // Customer & Service details (2 columns)
  const leftColX = MARGIN_X;
  const rightColX = MARGIN_X + CONTENT_WIDTH / 2 + 12;
  const halfWidth = CONTENT_WIDTH / 2 - 12;

  canvas.drawText('BILLED TO', leftColX, y, { size: 8, bold: true, color: '#FB6500' });
  canvas.drawText('SERVICE DETAILS', rightColX, y, { size: 8, bold: true, color: '#FB6500' });

  let leftY = y + 16;
  canvas.drawText(data.customerName, leftColX, leftY, { size: 11, bold: true, color: '#0F172B' });
  leftY += 16;
  if (data.customerEmail) {
    canvas.drawText(data.customerEmail, leftColX, leftY, { size: 9.5, color: '#475569' });
    leftY += 14;
  }
  if (data.customerPhone) {
    canvas.drawText(data.customerPhone, leftColX, leftY, { size: 9.5, color: '#475569' });
    leftY += 14;
  }
  if (data.customerAddress) {
    wrapText(data.customerAddress, halfWidth, 9.5).forEach((line) => {
      canvas.drawText(line, leftColX, leftY, { size: 9.5, color: '#475569' });
      leftY += 13;
    });
  }

  let rightY = y + 16;
  wrapText(data.serviceTitle, halfWidth, 11, true).forEach((line) => {
    canvas.drawText(line, rightColX, rightY, { size: 11, bold: true, color: '#0F172B' });
    rightY += 15;
  });
  canvas.drawText(data.serviceCategory, rightColX, rightY, { size: 9.5, color: '#475569' });
  rightY += 14;
  canvas.drawText(`Duration: ${data.duration}`, rightColX, rightY, { size: 9.5, color: '#475569' });
  rightY += 14;
  if (data.bookingCode && data.bookingCode !== '-') {
    canvas.drawText(`Booking Ref: ${data.bookingCode}`, rightColX, rightY, {
      size: 9.5,
      color: '#475569',
    });
    rightY += 14;
  }

  y = Math.max(leftY, rightY) + 18;

  // Charges Table
  canvas.fillRect(MARGIN_X, y, CONTENT_WIDTH, 26, '#F1F5F9');
  canvas.strokeRect(MARGIN_X, y, CONTENT_WIDTH, 26, '#E2E8F0');
  canvas.drawText('DESCRIPTION', MARGIN_X + 12, y + 9, { size: 8.5, bold: true, color: '#475569' });
  canvas.drawText('QTY', MARGIN_X + CONTENT_WIDTH - 140, y + 9, {
    size: 8.5,
    bold: true,
    color: '#475569',
    align: 'right',
  });
  canvas.drawText('AMOUNT', PAGE_WIDTH - MARGIN_X - 12, y + 9, {
    size: 8.5,
    bold: true,
    color: '#475569',
    align: 'right',
  });
  y += 26;

  const drawRow = (title, subtitle, qty, amountText) => {
    const titleLines = wrapText(title, CONTENT_WIDTH - 185, 10, true);
    const rowHeight = Math.max(30, titleLines.length * 13 + (subtitle ? 15 : 8) + 8);
    let textY = y + 9;
    titleLines.forEach((line) => {
      canvas.drawText(line, MARGIN_X + 12, textY, { size: 10, bold: true, color: '#0F172B' });
      textY += 13;
    });
    if (subtitle) {
      canvas.drawText(subtitle, MARGIN_X + 12, textY, { size: 8.5, color: '#64748B' });
    }
    canvas.drawText(qty, MARGIN_X + CONTENT_WIDTH - 140, y + 10, {
      size: 9.5,
      color: '#475569',
      align: 'right',
    });
    canvas.drawText(amountText, PAGE_WIDTH - MARGIN_X - 12, y + 10, {
      size: 10,
      bold: true,
      color: '#0F172B',
      align: 'right',
    });
    y += rowHeight;
    canvas.drawLine(MARGIN_X, y, PAGE_WIDTH - MARGIN_X, y, '#E2E8F0', 0.6);
  };

  drawRow(
    data.serviceTitle,
    `${data.tierLabel} Package - Service Labor`,
    '1',
    formatCurrency(data.serviceCost),
  );

  data.materialItems.forEach((item) => {
    drawRow(item.name, 'Material Item', item.qty || '1', formatCurrency(item.cost));
  });

  if (data.recycleAmount > 0) {
    drawRow('Old Material Recycling', 'Optional add-on', '1', formatCurrency(data.recycleAmount));
  }

  y += 16;

  // Totals summary box (right aligned)
  const summaryWidth = 248;
  const summaryX = PAGE_WIDTH - MARGIN_X - summaryWidth;

  const drawSummaryLine = (label, value, { bold = false, color = '#475569', valueColor = '#0F172B' } = {}) => {
    canvas.drawText(label, summaryX + 12, y, { size: 9.5, bold, color });
    canvas.drawText(value, PAGE_WIDTH - MARGIN_X - 12, y, {
      size: 9.5,
      bold,
      color: valueColor,
      align: 'right',
    });
    y += 18;
  };

  drawSummaryLine('Service Cost', formatCurrency(data.serviceCost));
  drawSummaryLine(
    'Material Payment',
    data.materialAmount > 0 ? formatCurrency(data.materialAmount) : data.materialStatusLabel,
  );
  if (data.recycleAmount > 0) {
    drawSummaryLine('Old Material Recycling', formatCurrency(data.recycleAmount));
  }
  drawSummaryLine('Payment Status', data.paymentStatus, {
    bold: true,
    valueColor: data.paymentStatus === 'Completed' ? '#008236' : '#0F172B',
  });

  y += 4;
  canvas.fillRect(summaryX, y, summaryWidth, 34, '#0F172B');
  canvas.drawText('TOTAL AMOUNT', summaryX + 12, y + 11, {
    size: 10,
    bold: true,
    color: '#FFFFFF',
  });
  canvas.drawText(formatCurrency(data.grandTotal), PAGE_WIDTH - MARGIN_X - 12, y + 10, {
    size: 13,
    bold: true,
    color: '#FB6500',
    align: 'right',
  });

  // Footer
  const footerY = PAGE_HEIGHT - 64;
  canvas.drawLine(MARGIN_X, footerY, PAGE_WIDTH - MARGIN_X, footerY, '#E2E8F0', 0.75);
  canvas.drawText(
    `Thank you for choosing ${data.brandName}. Keep this receipt for your records.`,
    PAGE_WIDTH / 2,
    footerY + 14,
    { size: 9, color: '#64748B', align: 'center' },
  );
  canvas.drawText(
    `Order ${data.orderCode} - Generated on ${data.issuedDate}`,
    PAGE_WIDTH / 2,
    footerY + 29,
    { size: 8, color: '#94A3B8', align: 'center' },
  );

  return {
    bytes: buildPdfBytes(canvas.toString()),
    fileName: `receipt-${sanitizePdfText(data.orderCode).replace(/[^a-zA-Z0-9_-]/g, '-')}.pdf`,
  };
};

export const downloadOrderReceipt = ({ order, booking } = {}) => {
  const { bytes, fileName } = buildOrderReceiptPdfBytes({ order, booking });
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

  return fileName;
};
