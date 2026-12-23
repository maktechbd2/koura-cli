import { useCallback, useEffect, useMemo, useState } from 'react';
import { CUSTOMERS_COPY } from '../components/admin/customers/customersCopy';
import {
  CUSTOMERS_PAGE_SIZE,
  CUSTOMERS_STATUS_OPTIONS,
} from '../components/admin/customers/customersData';
import { buildCustomerDetails } from '../components/admin/customers/customersDetailsUtils';
import { CUSTOMERS_SUSPEND_COPY } from '../components/admin/customers/customersSuspendCopy';
import { suspendCustomer } from '../components/admin/customers/customersSuspendUtils';
import {
  filterCustomersByStatus,
  getCustomersSummary,
  getPaginationRangeLabel,
  getTotalPages,
  updateCustomerStatus,
} from '../components/admin/customers/customersUtils';
import {
  fetchAdminCustomerById,
  fetchAdminCustomers,
  updateAdminCustomerStatus,
} from '../services/adminCustomers';
import { showWarningToast, showSuccessToast } from '../utils/notify';

const CUSTOMERS_STATUS_SUSPEND = 'suspend';
const CUSTOMERS_STATUS_ACTIVE = 'active';

const useAdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [selectedStatusId, setSelectedStatusId] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionMenuId, setOpenActionMenuId] = useState(null);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [suspendCustomerId, setSuspendCustomerId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    let isActive = true;

    const loadCustomers = async () => {
      setIsLoading(true);

      const result = await fetchAdminCustomers({
        page: currentPage,
        limit: CUSTOMERS_PAGE_SIZE,
      });

      if (!isActive) {
        return;
      }

      if (result.error) {
        setCustomers([]);
        setTotalCustomers(0);
        showWarningToast(
          result.error?.data?.message ??
            result.error?.message ??
            CUSTOMERS_COPY.toasts.loadFailed,
        );
        setIsLoading(false);
        return;
      }

      setCustomers(result.customers);
      setTotalCustomers(result.total);
      setIsLoading(false);
    };

    loadCustomers();

    return () => {
      isActive = false;
    };
  }, [currentPage]);

  const filteredCustomers = useMemo(
    () => filterCustomersByStatus(customers, selectedStatusId),
    [customers, selectedStatusId],
  );

  const totalPages = useMemo(
    () => getTotalPages(totalCustomers, CUSTOMERS_PAGE_SIZE),
    [totalCustomers],
  );

  const summarySubtitle = useMemo(
    () => getCustomersSummary(totalCustomers).subtitle,
    [totalCustomers],
  );

  const pagination = useMemo(
    () => ({
      rangeLabel: getPaginationRangeLabel(
        currentPage,
        CUSTOMERS_PAGE_SIZE,
        totalCustomers,
      ),
      canGoPrevious: currentPage > 1,
      canGoNext: currentPage < totalPages,
      onPrevious: () => setCurrentPage((page) => Math.max(1, page - 1)),
      onNext: () => setCurrentPage((page) => Math.min(totalPages, page + 1)),
    }),
    [currentPage, totalCustomers, totalPages],
  );

  const handleStatusFilterChange = useCallback((event) => {
    setSelectedStatusId(event.target.value);
    setCurrentPage(1);
  }, []);

  const handleToggleActionMenu = useCallback((customerId) => {
    setOpenActionMenuId((currentId) => (currentId === customerId ? null : customerId));
  }, []);

  const handleCloseActionMenu = useCallback(() => {
    setOpenActionMenuId(null);
  }, []);

  const handleSeeDetails = useCallback(async (customerId) => {
    setOpenActionMenuId(null);

    const { customer, error } = await fetchAdminCustomerById(customerId);

    if (error || !customer) {
      showWarningToast(
        error?.data?.message ?? error?.message ?? CUSTOMERS_COPY.toasts.detailsFailed,
      );
      return;
    }

    setCustomerDetails(buildCustomerDetails(customer));
  }, []);

  const handleCloseDetails = useCallback(() => {
    setCustomerDetails(null);
  }, []);

  const handleStatusChange = useCallback(async (customerId, statusId) => {
    setOpenActionMenuId(null);

    if (statusId === CUSTOMERS_STATUS_SUSPEND) {
      setSuspendCustomerId(customerId);
      return;
    }

    setIsUpdatingStatus(true);

    const { error } = await updateAdminCustomerStatus(customerId, CUSTOMERS_STATUS_ACTIVE);

    setIsUpdatingStatus(false);

    if (error) {
      showWarningToast(
        error?.data?.message ?? error?.message ?? CUSTOMERS_COPY.toasts.statusFailed,
      );
      return;
    }

    setCustomers((currentCustomers) =>
      updateCustomerStatus(currentCustomers, customerId, CUSTOMERS_STATUS_ACTIVE),
    );
    showSuccessToast(CUSTOMERS_COPY.toasts.statusUpdated);
  }, []);

  const handleCloseSuspend = useCallback(() => {
    if (isUpdatingStatus) {
      return;
    }

    setSuspendCustomerId(null);
  }, [isUpdatingStatus]);

  const handleConfirmSuspend = useCallback(
    async (reason) => {
      if (!suspendCustomerId || isUpdatingStatus) {
        return;
      }

      setIsUpdatingStatus(true);

      const { error } = await updateAdminCustomerStatus(
        suspendCustomerId,
        CUSTOMERS_STATUS_SUSPEND,
      );

      setIsUpdatingStatus(false);

      if (error) {
        showWarningToast(
          error?.data?.message ?? error?.message ?? CUSTOMERS_COPY.toasts.statusFailed,
        );
        return;
      }

      setCustomers((currentCustomers) =>
        suspendCustomer(currentCustomers, suspendCustomerId, reason),
      );
      setSuspendCustomerId(null);
      showSuccessToast(CUSTOMERS_SUSPEND_COPY.successToast);
    },
    [isUpdatingStatus, suspendCustomerId],
  );

  return {
    copy: CUSTOMERS_COPY,
    customers: filteredCustomers,
    summarySubtitle,
    statusOptions: CUSTOMERS_STATUS_OPTIONS,
    selectedStatusId,
    onStatusFilterChange: handleStatusFilterChange,
    pagination,
    openActionMenuId,
    onToggleActionMenu: handleToggleActionMenu,
    onCloseActionMenu: handleCloseActionMenu,
    onSeeDetails: handleSeeDetails,
    onCloseDetails: handleCloseDetails,
    customerDetails,
    onStatusChange: handleStatusChange,
    isSuspendModalOpen: Boolean(suspendCustomerId),
    onCloseSuspend: handleCloseSuspend,
    onConfirmSuspend: handleConfirmSuspend,
    isLoading,
    isUpdatingStatus,
  };
};

export default useAdminCustomers;
