import { CUSTOMERS_PAGE_CLASS } from './customersData';
import CustomersDeleteModal from './CustomersDeleteModal';
import CustomersDetailsModal from './CustomersDetailsModal';
import CustomersHeader from './CustomersHeader';
import CustomersSuspendModal from './CustomersSuspendModal';
import CustomersTable from './CustomersTable';

const CustomersView = ({
  copy,
  customers,
  isLoading,
  summarySubtitle,
  statusOptions,
  selectedStatusId,
  onStatusFilterChange,
  pagination,
  openActionMenuId,
  onToggleActionMenu,
  onCloseActionMenu,
  onSeeDetails,
  onCloseDetails,
  customerDetails,
  onStatusChange,
  onDelete,
  isSuspendModalOpen,
  onCloseSuspend,
  onConfirmSuspend,
  deleteCustomer,
  isDeleting,
  onCloseDelete,
  onConfirmDelete,
}) => (
  <div className={CUSTOMERS_PAGE_CLASS}>
    <CustomersHeader
      title={copy.title}
      summarySubtitle={summarySubtitle}
      statusOptions={statusOptions}
      selectedStatusId={selectedStatusId}
      statusFilterLabel={copy.statusFilterLabel}
      onStatusFilterChange={onStatusFilterChange}
    />
    <CustomersTable
      copy={copy}
      customers={customers}
      isLoading={isLoading}
      openActionMenuId={openActionMenuId}
      pagination={pagination}
      onToggleActionMenu={onToggleActionMenu}
      onCloseActionMenu={onCloseActionMenu}
      onSeeDetails={onSeeDetails}
      onStatusChange={onStatusChange}
      onDelete={onDelete}
    />
    {customerDetails ? (
      <CustomersDetailsModal details={customerDetails} onClose={onCloseDetails} />
    ) : null}
    {isSuspendModalOpen ? (
      <CustomersSuspendModal onClose={onCloseSuspend} onConfirm={onConfirmSuspend} />
    ) : null}
    {deleteCustomer ? (
      <CustomersDeleteModal
        customerName={deleteCustomer.name}
        isDeleting={isDeleting}
        onClose={onCloseDelete}
        onConfirm={onConfirmDelete}
      />
    ) : null}
  </div>
);

export default CustomersView;
