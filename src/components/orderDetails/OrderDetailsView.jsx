import React, { memo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../config';
import { ORDER_STATUS } from '../orders/ordersData';
import OrderDetailsBookingPayment from './OrderDetailsBookingPayment';
import OrderDetailsBookingSummary from './OrderDetailsBookingSummary';
import OrderDetailsFeedback from './OrderDetailsFeedback';
import OrderDetailsMaterials from './OrderDetailsMaterials';
import OrderDetailsServiceInfo from './OrderDetailsServiceInfo';
import OrderDetailsSidebar from './OrderDetailsSidebar';
import OrderDetailsTimeline from './OrderDetailsTimeline';
import { ORDER_DETAILS_CONTENT } from './orderDetailsCopy';
import {
  ORDER_DETAILS_BACK_ICON_SIZE,
  ORDER_DETAILS_BACK_LINK_CLASS,
  ORDER_DETAILS_LAYOUT_CLASS,
  ORDER_DETAILS_NOT_FOUND_CLASS,
  ORDER_DETAILS_STACK_CLASS,
} from './orderDetailsData';

const OrderDetailsBackLink = memo(() => (
  <Link to={ROUTES.ORDERS} className={ORDER_DETAILS_BACK_LINK_CLASS}>
    <ArrowLeft size={ORDER_DETAILS_BACK_ICON_SIZE} aria-hidden="true" />
    {ORDER_DETAILS_CONTENT.actions.back}
  </Link>
));

OrderDetailsBackLink.displayName = 'OrderDetailsBackLink';

const OrderDetailsNotFound = memo(() => (
  <div className={ORDER_DETAILS_NOT_FOUND_CLASS}>
    <h1 className="text-2xl font-bold text-[#0f172b]">{ORDER_DETAILS_CONTENT.notFound.title}</h1>
    <p className="mt-2 text-sm text-[#62748e]">{ORDER_DETAILS_CONTENT.notFound.description}</p>
    <Link
      to={ROUTES.ORDERS}
      className="mt-6 inline-flex rounded-xl bg-[#0f172b] px-5 py-2.5 text-sm font-semibold !text-white hover:bg-[#1e293b] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
    >
      {ORDER_DETAILS_CONTENT.notFound.backLabel}
    </Link>
  </div>
));

OrderDetailsNotFound.displayName = 'OrderDetailsNotFound';

const OrderDetailsSkeleton = memo(() => (
  <div aria-busy="true" aria-label="Loading order details">
    <OrderDetailsBackLink />
    <div className="order-detail-heading animate-pulse">
      <div className="h-4 w-44 rounded bg-[#e2e8f0]" />
      <div className="mt-2 h-9 w-72 max-w-full rounded bg-[#e2e8f0]" />
      <div className="mt-2 h-4 w-56 rounded bg-[#e2e8f0]" />
    </div>
    <div
      data-testid="order-details-layout"
      className={`order-detail-layout ${ORDER_DETAILS_LAYOUT_CLASS}`}
    >
      <div className={`order-detail-stack ${ORDER_DETAILS_STACK_CLASS}`}>
        <div className="h-44 animate-pulse rounded-xl border border-[#e2e8f0] bg-white p-6">
          <div className="h-6 w-44 rounded bg-[#e2e8f0]" />
          <div className="mt-5 grid grid-cols-3 gap-4">
            <div className="h-10 rounded bg-[#f1f5f9]" />
            <div className="h-10 rounded bg-[#f1f5f9]" />
            <div className="h-10 rounded bg-[#f1f5f9]" />
          </div>
        </div>
        <div className="h-36 animate-pulse rounded-xl border border-[#e2e8f0] bg-white p-6">
          <div className="h-6 w-40 rounded bg-[#e2e8f0]" />
          <div className="mt-5 h-10 w-full rounded bg-[#f1f5f9]" />
        </div>
        <div className="h-48 animate-pulse rounded-xl border border-[#e2e8f0] bg-white p-6">
          <div className="h-6 w-48 rounded bg-[#e2e8f0]" />
          <div className="mt-4 h-4 w-full rounded bg-[#f1f5f9]" />
          <div className="mt-2 h-4 w-5/6 rounded bg-[#f1f5f9]" />
        </div>
      </div>
      <div className="h-80 animate-pulse rounded-xl border border-[#e2e8f0] bg-white p-6">
        <div className="h-6 w-36 rounded bg-[#e2e8f0]" />
        <div className="mt-5 space-y-3">
          <div className="h-4 w-full rounded bg-[#f1f5f9]" />
          <div className="h-4 w-4/5 rounded bg-[#f1f5f9]" />
          <div className="h-4 w-3/4 rounded bg-[#f1f5f9]" />
        </div>
      </div>
    </div>
  </div>
));

OrderDetailsSkeleton.displayName = 'OrderDetailsSkeleton';

const OrderDetailsView = memo(
  ({
    order,
    isLoading = false,
    openSections,
    sectionIds,
    onToggleSection,
    onPayMaterials,
    onPayNow,
    onSubmitFeedback,
  }) => {
    if (isLoading && !order) {
      return <OrderDetailsSkeleton />;
    }

    if (!order) {
      return <OrderDetailsNotFound />;
    }

    const isCompleted = order.status === ORDER_STATUS.COMPLETED;

    return (
      <div>
        <OrderDetailsBackLink />
        <div className="order-detail-heading">
          <p>Order details · {order.orderId}</p>
          <h1>{order.serviceTitle}</h1>
          <span>
            {order.packageName} package · {order.duration}
          </span>
        </div>
        <div
          data-testid="order-details-layout"
          className={`order-detail-layout ${ORDER_DETAILS_LAYOUT_CLASS}`}
        >
          <div className={`order-detail-stack ${ORDER_DETAILS_STACK_CLASS}`}>
            <OrderDetailsBookingSummary
              order={order}
              sectionId={sectionIds.bookingSummary}
              isOpen={openSections[sectionIds.bookingSummary]}
              onToggle={onToggleSection}
            />
            <OrderDetailsTimeline
              timeline={order.timeline}
              sectionId={sectionIds.timeline}
              isOpen={openSections[sectionIds.timeline]}
              onToggle={onToggleSection}
            />
            <OrderDetailsServiceInfo
              order={order}
              sectionId={sectionIds.serviceInfo}
              isOpen={openSections[sectionIds.serviceInfo]}
              onToggle={onToggleSection}
            />
            {order.materialItems?.length ? (
              <OrderDetailsMaterials
                order={order}
                sectionId={sectionIds.materials}
                isOpen={openSections[sectionIds.materials]}
                onToggle={onToggleSection}
                onPayMaterials={onPayMaterials}
              />
            ) : null}
            <OrderDetailsBookingPayment
              order={order}
              sectionId={sectionIds.bookingPayment}
              isOpen={openSections[sectionIds.bookingPayment]}
              onToggle={onToggleSection}
            />
            {isCompleted ? (
              <OrderDetailsFeedback
                orderId={order.id}
                copy={ORDER_DETAILS_CONTENT.feedback}
                existingReview={order.review}
                onSubmit={onSubmitFeedback}
              />
            ) : null}
          </div>
          <OrderDetailsSidebar order={order} onPayNow={onPayNow} />
        </div>
      </div>
    );
  },
);

OrderDetailsView.displayName = 'OrderDetailsView';

export default OrderDetailsView;
