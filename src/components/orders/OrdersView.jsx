import React, { memo } from 'react';
import OrderCard from './OrderCard';
import OrdersFilters from './OrdersFilters';
import OrdersSummary from './OrdersSummary';
import { ORDERS_CONTENT } from './ordersCopy';
import {
  ORDER_CARD_CLASS,
  ORDER_COUNT_CLASS,
  ORDER_EMPTY_CLASS,
  ORDER_GRID_CLASS,
  ORDER_SUBTITLE_CLASS,
  ORDER_TITLE_CLASS,
} from './ordersData';

const SKELETON_CARD_COUNT = 3;

const OrdersGridSkeleton = memo(() => (
  <div
    className={`orders-grid ${ORDER_GRID_CLASS}`}
    aria-busy="true"
    aria-label="Loading orders"
  >
    {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
      <article key={index} className={`order-card ${ORDER_CARD_CLASS} animate-pulse`}>
        <div className="order-card-heading">
          <div className="order-card-thumbnail bg-[#e2e8f0]" />
          <div className="order-card-heading-copy flex flex-1 flex-col gap-2">
            <div className="flex gap-2">
              <div className="h-6 w-24 rounded-full bg-[#e2e8f0]" />
              <div className="h-6 w-20 rounded-full bg-[#f1f5f9]" />
            </div>
            <div className="h-5 w-3/4 rounded bg-[#e2e8f0]" />
            <div className="h-3.5 w-1/3 rounded bg-[#f1f5f9]" />
          </div>
        </div>
        <div className="order-card-body flex flex-1 flex-col gap-4 p-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }, (__, metaIndex) => (
              <div key={metaIndex} className="space-y-1.5">
                <div className="h-3 w-14 rounded bg-[#f1f5f9]" />
                <div className="h-4 w-20 rounded bg-[#e2e8f0]" />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-[#f1f5f9] pt-3">
            <div className="space-y-1.5">
              <div className="h-3 w-24 rounded bg-[#f1f5f9]" />
              <div className="h-4 w-28 rounded bg-[#e2e8f0]" />
            </div>
            <div className="space-y-1.5 text-right">
              <div className="ml-auto h-3 w-20 rounded bg-[#f1f5f9]" />
              <div className="ml-auto h-5 w-16 rounded bg-[#e2e8f0]" />
            </div>
          </div>
          <div className="mt-auto h-10 w-full rounded-lg bg-[#e2e8f0]" />
        </div>
      </article>
    ))}
  </div>
));

OrdersGridSkeleton.displayName = 'OrdersGridSkeleton';

const OrdersView = memo(
  ({
    copy = ORDERS_CONTENT,
    summary,
    selectedFilter,
    visibleOrders,
    orderCountLabel,
    isLoading,
    onFilterChange,
    onViewDetails,
    onPayNow,
    onCancelBooking,
    onDownload,
  }) => (
    <section aria-label={copy.title}>
      <div className="orders-page-heading">
        <h1 className={ORDER_TITLE_CLASS}>{copy.title}</h1>
        <p className={ORDER_SUBTITLE_CLASS}>{copy.subtitle}</p>
      </div>

      <OrdersSummary copy={copy} summary={summary} isLoading={isLoading} />

      <OrdersFilters
        selectedFilter={selectedFilter}
        filtersLabel={copy.filtersLabel}
        onFilterChange={onFilterChange}
      />

      <p className={`orders-count ${ORDER_COUNT_CLASS}`} role="status">
        {orderCountLabel}
      </p>

      {isLoading ? (
        <OrdersGridSkeleton />
      ) : visibleOrders.length === 0 ? (
        <p className={ORDER_EMPTY_CLASS}>{copy.emptyState}</p>
      ) : (
        <div className={`orders-grid ${ORDER_GRID_CLASS}`}>
          {visibleOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              labels={copy.labels}
              actions={copy.actions}
              onViewDetails={onViewDetails}
              onPayNow={onPayNow}
              onCancelBooking={onCancelBooking}
              onDownload={onDownload}
            />
          ))}
        </div>
      )}
    </section>
  ),
);

OrdersView.displayName = 'OrdersView';

export default OrdersView;
