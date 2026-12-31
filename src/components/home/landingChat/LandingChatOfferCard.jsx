import React, { memo } from 'react';
import { Check, Package } from 'lucide-react';
import CheckoutButton from '../../common/CheckoutButton';

const LandingChatOfferCard = memo(({ offer, isPaying = false, onPayNow }) => (
  <article className="w-full rounded-[10px] border border-[#ead7b8] bg-white p-3.5">
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-[34px] shrink-0 place-items-center rounded-lg bg-[#fff0e6] text-[#bd5425]">
          <Package size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-[#243a40]">Offer Card</h3>
          <p className="mt-0.5 inline-block rounded bg-[#fff3d6] px-1.5 py-px text-[10px] leading-4 text-[#96680f]">
            Pending Response
          </p>
        </div>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-[11px] text-[#6c7b73]">Booking ID</p>
        <p className="text-[11px] font-semibold text-[#243a40]">{offer.bookingId}</p>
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
        {offer.lineItems.map((lineItem) => (
          <tr key={lineItem.id}>
            <td className="border-t border-[#f0f3f0] py-2 pr-2 text-[#314158]">{lineItem.item}</td>
            <td className="border-t border-[#f0f3f0] py-2 text-center text-[#383838]">
              {lineItem.quantity}
            </td>
            <td className="border-t border-[#f0f3f0] py-2 text-right font-semibold text-[#0f172b]">
              {lineItem.costLabel}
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
            {offer.totalLabel}
          </td>
        </tr>
      </tfoot>
    </table>

    {offer.lineItems.length > 0 ? (
      <CheckoutButton
        onClick={onPayNow}
        disabled={isPaying}
        className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#fc6f32] text-[13px] font-semibold text-white"
      >
        <Check size={16} aria-hidden="true" />
        Pay Now
      </CheckoutButton>
    ) : null}
  </article>
));

LandingChatOfferCard.displayName = 'LandingChatOfferCard';

export default LandingChatOfferCard;
