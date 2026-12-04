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
      className="mt-6 inline-flex rounded-xl bg-[#0f172b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1e293b] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
    >
      {ORDER_DETAILS_CONTENT.notFound.backLabel}
    </Link>
  </div>
));

OrderDetailsNotFound.displayName = 'OrderDetailsNotFound';

const OrderDetailsView = memo(
  ({
    order,
    openSections,
    sectionIds,
    onToggleSection,
    onPayMaterials,
    onPayNow,
    onSubmitFeedback,
  }) => {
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
            <OrderDetailsMaterials
              order={order}
              sectionId={sectionIds.materials}
              isOpen={openSections[sectionIds.materials]}
              onToggle={onToggleSection}
              onPayMaterials={onPayMaterials}
            />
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
