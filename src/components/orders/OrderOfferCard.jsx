import React, { memo } from 'react';
import { Package } from 'lucide-react';

const OrderOfferCard = memo(({ order }) => {
  const items = Array.isArray(order.materialItems) ? order.materialItems : [];

  if (items.length === 0) {
    return null;
  }

  return (
    <article className="order-offer-card mt-4 rounded-[10px] border border-[#ead7b8] bg-[#fffaf3] p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-[34px] shrink-0 place-items-center rounded-lg bg-[#e8f8ee] text-[#1f9d55]">
            <Package size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#243a40]">Offer Card</h3>
            <p className="mt-0.5 inline-block rounded bg-[#fff3d6] px-1.5 py-px text-[10px] leading-4 text-[#96680f]">
              {order.materialPayment?.kind === 'paid' ? 'Paid' : 'Pending Response'}
            </p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[11px] text-[#6c7b73]">Booking ID</p>
          <p className="text-[11px] font-semibold text-[#243a40]">{order.bookingCode}</p>
        </div>
      </div>

      <table className="mt-2 w-full table-fixed border-collapse text-xs">
        <thead>
          <tr className="text-[10px] font-bold text-[#7a8980]">
            <th className="w-[58%] py-1.5 text-left">Item</th>
            <th className="w-[20%] py-1.5 text-center">Qty</th>
            <th className="py-1.5 text-right">Cost</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td className="border-t border-[#f0f3f0] py-2 pr-2 text-[#314158]">{item.name}</td>
              <td className="border-t border-[#f0f3f0] py-2 text-center text-[#383838]">{item.qty}</td>
              <td className="border-t border-[#f0f3f0] py-2 text-right font-semibold text-[#0f172b]">
                {item.cost}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th className="border-t border-[#dce5de] pt-3 text-left text-xs text-[#243a40]" colSpan={2}>
              Total
            </th>
            <td className="border-t border-[#dce5de] pt-3 text-right text-lg font-bold text-[#17272c]">
              {order.materialTotal}
            </td>
          </tr>
        </tfoot>
      </table>
    </article>
  );
});

OrderOfferCard.displayName = 'OrderOfferCard';

export default OrderOfferCard;
