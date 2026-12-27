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
  deleteAdminCustomer,
  fetchAdminCustomerById,
  fetchAdminCustomers,
  updateAdminCustomerStatus,
} from '../services/adminCustomers';
import { showWarningToast, showSuccessToast } from '../utils/notify';

const CUSTOMERS_STATUS_SUSPEND = 'suspend';
const CUSTOMERS_STATUS_ACTIVE = 'active';
const cachedCustomerPages = new Map();

const useAdminCustomers = () => {
  const initialCache = cachedCustomerPages.get(1);
  const [customers, setCustomers] = useState(() => initialCache?.customers ?? []);
  const [totalCustomers, setTotalCustomers] = useState(() => initialCache?.total ?? 0);
  const [selectedStatusId, setSelectedStatusId] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionMenuId, setOpenActionMenuId] = useState(null);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [suspendCustomerId, setSuspendCustomerId] = useState(null);
  const [deleteCustomer, setDeleteCustomer] = useState(null);
  const [isLoading, setIsLoading] = useState(() => !initialCache);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let isActive = true;
    const cached = cachedCustomerPages.get(currentPage);

    if (cached) {
      setCustomers(cached.customers);
      setTotalCustomers(cached.total);
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }

    const loadCustomers = async () => {
      const result = await fetchAdminCustomers({
        page: currentPage,
        limit: CUSTOMERS_PAGE_SIZE,
      });

      if (!isActive) {
        return;
      }

      if (result.error) {
        if (!cached) {
          setCustomers([]);
          setTotalCustomers(0);
          showWarningToast(
            result.error?.data?.message ??
              result.error?.message ??
              CUSTOMERS_COPY.toasts.loadFailed,
          );
        }
        setIsLoading(false);
        return;
      }

      cachedCustomerPages.set(currentPage, {
        customers: result.customers,
        total: result.total,
      });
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
    () => (isLoading ? CUSTOMERS_COPY.loadingSubtitle : getCustomersSummary(totalCustomers).subtitle),
    [isLoading, totalCustomers],
  );

  const pagination = useMemo(
    () => ({
      rangeLabel: isLoading
        ? CUSTOMERS_COPY.loadingResults
        : getPaginationRangeLabel(currentPage, CUSTOMERS_PAGE_SIZE, totalCustomers),
      canGoPrevious: !isLoading && currentPage > 1,
      canGoNext: !isLoading && currentPage < totalPages,
      onPrevious: () => setCurrentPage((page) => Math.max(1, page - 1)),
      onNext: () => setCurrentPage((page) => Math.min(totalPages, page + 1)),
    }),
    [currentPage, isLoading, totalCustomers, totalPages],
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

    setCustomers((currentCustomers) => {
      const next = updateCustomerStatus(currentCustomers, customerId, CUSTOMERS_STATUS_ACTIVE);
      const cached = cachedCustomerPages.get(currentPage);
      if (cached) cachedCustomerPages.set(currentPage, { ...cached, customers: next });
      return next;
    });
    showSuccessToast(CUSTOMERS_COPY.toasts.statusUpdated);
  }, [currentPage]);

  const handleCloseSuspend = useCallback(() => {
    if (isUpdatingStatus) {
      return;
    }

    setSuspendCustomerId(null);
  }, [isUpdatingStatus]);

  const handleDeleteRequest = useCallback(
    (customerId) => {
      setOpenActionMenuId(null);
      const customer = customers.find((item) => item.id === customerId) || null;
      setDeleteCustomer(customer);
    },
    [customers],
  );

  const handleCloseDelete = useCallback(() => {
    if (isDeleting) {
      return;
    }

    setDeleteCustomer(null);
  }, [isDeleting]);

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteCustomer?.id || isDeleting) {
      return;
    }

    setIsDeleting(true);

    const { error } = await deleteAdminCustomer(deleteCustomer.id);

    setIsDeleting(false);

    if (error) {
      showWarningToast(
        error?.data?.message ?? error?.message ?? CUSTOMERS_COPY.toasts.deleteFailed,
      );
      return;
    }

    cachedCustomerPages.clear();
    setCustomers((currentCustomers) =>
      currentCustomers.filter((customer) => customer.id !== deleteCustomer.id),
    );
    setTotalCustomers((currentTotal) => Math.max(0, currentTotal - 1));
    setDeleteCustomer(null);
    showSuccessToast(CUSTOMERS_COPY.toasts.deleted);

    if (customers.length === 1 && currentPage > 1) {
      setCurrentPage((page) => page - 1);
    }
  }, [currentPage, customers.length, deleteCustomer, isDeleting]);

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

      setCustomers((currentCustomers) => {
        const next = suspendCustomer(currentCustomers, suspendCustomerId, reason);
        const cached = cachedCustomerPages.get(currentPage);
        if (cached) cachedCustomerPages.set(currentPage, { ...cached, customers: next });
        return next;
      });
      setSuspendCustomerId(null);
      showSuccessToast(CUSTOMERS_SUSPEND_COPY.successToast);
    },
    [currentPage, isUpdatingStatus, suspendCustomerId],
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
    onDelete: handleDeleteRequest,
    isSuspendModalOpen: Boolean(suspendCustomerId),
    onCloseSuspend: handleCloseSuspend,
    onConfirmSuspend: handleConfirmSuspend,
    deleteCustomer,
    isDeleting,
    onCloseDelete: handleCloseDelete,
    onConfirmDelete: handleConfirmDelete,
    isLoading,
    isUpdatingStatus,
  };
};

export default useAdminCustomers;
