import {
  CUSTOMERS_EMPTY_ROW_CLASS,
  CUSTOMERS_TABLE_ACTION_HEAD_CELL_CLASS,
  CUSTOMERS_TABLE_CARD_CLASS,
  CUSTOMERS_TABLE_CLASS,
  CUSTOMERS_TABLE_COLUMN_COUNT,
  CUSTOMERS_TABLE_COLUMN_WIDTHS,
  CUSTOMERS_TABLE_HEAD_CELL_CLASS,
  CUSTOMERS_TABLE_HEAD_CLASS,
  CUSTOMERS_TABLE_SCROLL_CLASS,
} from './customersData';
import CustomersCards from './CustomersCards';
import CustomersPagination from './CustomersPagination';
import CustomersTableRow from './CustomersTableRow';
import useCustomersCompactLayout from './useCustomersCompactLayout';

const getHeadCellClass = (column, copy) =>
  column === copy.columns.action
    ? CUSTOMERS_TABLE_ACTION_HEAD_CELL_CLASS
    : CUSTOMERS_TABLE_HEAD_CELL_CLASS;

const CUSTOMERS_SKELETON_ROWS = [0, 1, 2, 3, 4];

const CustomersTable = ({
  copy,
  customers,
  isLoading,
  openActionMenuId,
  pagination,
  onToggleActionMenu,
  onCloseActionMenu,
  onSeeDetails,
  onStatusChange,
  onDelete,
}) => {
  const isCompactLayout = useCustomersCompactLayout();

  return (
    <section
      className={CUSTOMERS_TABLE_CARD_CLASS}
      data-testid="customers-table-card"
      aria-label={copy.tableLabel}
    >
      {isCompactLayout ? (
        <CustomersCards
          copy={copy}
          customers={customers}
          isLoading={isLoading}
          openActionMenuId={openActionMenuId}
          onToggleActionMenu={onToggleActionMenu}
          onCloseActionMenu={onCloseActionMenu}
          onSeeDetails={onSeeDetails}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
        />
      ) : (
        <div data-testid="customers-table-scroll" className={CUSTOMERS_TABLE_SCROLL_CLASS}>
          <table className={CUSTOMERS_TABLE_CLASS} aria-label={copy.tableLabel}>
            <colgroup>
              {CUSTOMERS_TABLE_COLUMN_WIDTHS.map((width, index) => (
                <col key={index} style={{ width }} />
              ))}
            </colgroup>
            <thead className={CUSTOMERS_TABLE_HEAD_CLASS}>
              <tr>
                {Object.values(copy.columns).map((column) => (
                  <th key={column} scope="col" className={getHeadCellClass(column, copy)}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                CUSTOMERS_SKELETON_ROWS.map((rowIndex) => (
                  <tr key={rowIndex} className="border-b border-[#e4e4e4]" aria-hidden="true">
                    {CUSTOMERS_TABLE_COLUMN_WIDTHS.map((_, colIndex) => (
                      <td key={colIndex} className="px-2 py-5 min-[768px]:py-6">
                        <div className="h-4 w-3/4 animate-pulse rounded bg-[#eef2f6]" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={CUSTOMERS_TABLE_COLUMN_COUNT} className={CUSTOMERS_EMPTY_ROW_CLASS}>
                    {copy.emptyResults}
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <CustomersTableRow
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
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
      <CustomersPagination copy={copy} {...pagination} />
    </section>
  );
};

export default CustomersTable;
