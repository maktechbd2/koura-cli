import {
  CUSTOMERS_CARD_CLASS,
  CUSTOMERS_CARDS_CLASS,
  CUSTOMERS_CARDS_EMPTY_CLASS,
} from './customersData';
import CustomersCard from './CustomersCard';

const CUSTOMERS_CARD_SKELETONS = [0, 1, 2];

const CustomersCards = ({
  copy,
  customers,
  isLoading,
  openActionMenuId,
  onToggleActionMenu,
  onCloseActionMenu,
  onSeeDetails,
  onStatusChange,
  onDelete,
}) => {
  if (isLoading) {
    return (
      <div data-testid="customers-cards" className={CUSTOMERS_CARDS_CLASS}>
        {CUSTOMERS_CARD_SKELETONS.map((index) => (
          <div key={index} className={CUSTOMERS_CARD_CLASS} aria-hidden="true">
            <div className="flex items-center justify-between border-b border-[#f0f0f0] pb-3">
              <div className="space-y-2">
                <div className="h-4 w-28 animate-pulse rounded bg-[#eef2f6]" />
                <div className="h-3.5 w-36 animate-pulse rounded bg-[#eef2f6]" />
              </div>
              <div className="size-6 animate-pulse rounded bg-[#eef2f6]" />
            </div>
            <div className="mt-3 space-y-2.5">
              <div className="h-3.5 w-full animate-pulse rounded bg-[#eef2f6]" />
              <div className="h-3.5 w-5/6 animate-pulse rounded bg-[#eef2f6]" />
              <div className="h-3.5 w-2/3 animate-pulse rounded bg-[#eef2f6]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (customers.length === 0) {
    return (
      <p data-testid="customers-cards" className={CUSTOMERS_CARDS_EMPTY_CLASS}>
        {copy.emptyResults}
      </p>
    );
  }

  return (
    <div data-testid="customers-cards" className={CUSTOMERS_CARDS_CLASS}>
      {customers.map((customer) => (
        <CustomersCard
          key={customer.id}
          customer={customer}
          copy={copy}
          isActionMenuOpen={openActionMenuId === customer.id}
          onToggleActionMenu={onToggleActionMenu}
          onCloseActionMenu={onCloseActionMenu}
          onSeeDetails={onSeeDetails}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default CustomersCards;
