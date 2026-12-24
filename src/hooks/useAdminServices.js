import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  buildAdminServiceEditRoute,
  buildAdminServiceNewRoute,
} from '../config';
import { SERVICES_COPY } from '../components/admin/services/servicesCopy';
import {
  SERVICES_ALL_FILTER_ID,
  SERVICES_CATEGORY_OPTIONS,
  SERVICES_PAGE_SIZE,
} from '../components/admin/services/servicesData';
import {
  clampPage,
  deleteServiceById,
  filterServices,
  getPaginationItems,
  getSubcategoryOptionsForCategory,
  getTotalPages,
  shouldShowServicesPagination,
} from '../components/admin/services/servicesUtils';
import {
  deleteAdminService,
  fetchAdminCategories,
  fetchAdminServices,
  readAdminServicesCache,
  removeAdminServiceFromCache,
} from '../services/adminServices';
import { showWarningToast, showSuccessToast } from '../utils/notify';

const useAdminServices = () => {
  const navigate = useNavigate();
  const initialPage = readAdminServicesCache({ page: 1, limit: SERVICES_PAGE_SIZE });
  const [services, setServices] = useState(initialPage?.services ?? []);
  const [totalServices, setTotalServices] = useState(initialPage?.total ?? 0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState(SERVICES_ALL_FILTER_ID);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState(SERVICES_ALL_FILTER_ID);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(!initialPage);
  const [apiCategories, setApiCategories] = useState([]);

  const selectedCategory = apiCategories.find(
    (category) => category.label === selectedCategoryId,
  );
  const selectedSubcategory = selectedCategory?.subCategories?.find(
    (subCategory) => subCategory.label === selectedSubcategoryId,
  );
  const categoryApiId =
    selectedCategoryId === SERVICES_ALL_FILTER_ID ? '' : selectedCategory?.id || '';
  const subCategoryApiId =
    selectedSubcategoryId === SERVICES_ALL_FILTER_ID
      ? ''
      : selectedSubcategory?.id || '';
  const filtersReady =
    (selectedCategoryId === SERVICES_ALL_FILTER_ID || Boolean(categoryApiId)) &&
    (selectedSubcategoryId === SERVICES_ALL_FILTER_ID || Boolean(subCategoryApiId));

  useEffect(() => {
    let isActive = true;

    const loadCategories = async () => {
      const result = await fetchAdminCategories();

      if (!isActive || result.error) {
        return;
      }

      setApiCategories(result.categories);
    };

    loadCategories();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    let isActive = true;

    const loadServices = async () => {
      if (!filtersReady) {
        setIsLoading(true);
        return;
      }

      setIsLoading(true);

      const result = await fetchAdminServices({
        page: currentPage,
        limit: SERVICES_PAGE_SIZE,
        categoryId: categoryApiId,
        subCategoryId: subCategoryApiId,
      });

      if (!isActive) {
        return;
      }

      if (result.error) {
        const cached = readAdminServicesCache({
          page: currentPage,
          limit: SERVICES_PAGE_SIZE,
          categoryId: categoryApiId,
          subCategoryId: subCategoryApiId,
        });

        if (!cached) {
          setServices([]);
          setTotalServices(0);
        }

        showWarningToast(
          result.error?.data?.message ??
            result.error?.message ??
            SERVICES_COPY.toasts.loadFailed,
        );
        setIsLoading(false);
        return;
      }

      setServices(result.services);
      setTotalServices(result.total);
      setIsLoading(false);
    };

    loadServices();

    return () => {
      isActive = false;
    };
  }, [categoryApiId, currentPage, filtersReady, subCategoryApiId]);

  const filteredServices = useMemo(
    () => filterServices(services, selectedCategoryId, selectedSubcategoryId),
    [selectedCategoryId, selectedSubcategoryId, services],
  );

  const listTotal = totalServices;

  const totalPages = useMemo(
    () => getTotalPages(totalServices, SERVICES_PAGE_SIZE),
    [totalServices],
  );

  const activePage = useMemo(
    () => clampPage(currentPage, totalPages),
    [currentPage, totalPages],
  );

  const summarySubtitle = useMemo(() => {
    if (isLoading && services.length === 0 && totalServices === 0) {
      return SERVICES_COPY.loading;
    }

    return `${totalServices} services`;
  }, [isLoading, services.length, totalServices]);

  const subcategoryOptions = useMemo(
    () => getSubcategoryOptionsForCategory(selectedCategoryId),
    [selectedCategoryId],
  );

  const pagination = useMemo(
    () => ({
      isVisible: shouldShowServicesPagination(listTotal, SERVICES_PAGE_SIZE),
      currentPage: activePage,
      totalPages,
      pageItems: getPaginationItems(activePage, totalPages),
      canGoPrevious: activePage > 1,
      canGoNext: activePage < totalPages,
      onPrevious: () => setCurrentPage((page) => clampPage(page - 1, totalPages)),
      onNext: () => setCurrentPage((page) => clampPage(page + 1, totalPages)),
      onPageChange: (page) => setCurrentPage(clampPage(page, totalPages)),
    }),
    [activePage, listTotal, totalPages],
  );

  const handleCategoryFilterChange = useCallback((event) => {
    setSelectedCategoryId(event.target.value);
    setSelectedSubcategoryId(SERVICES_ALL_FILTER_ID);
    setCurrentPage(1);
  }, []);

  const handleSubcategoryFilterChange = useCallback((event) => {
    setSelectedSubcategoryId(event.target.value);
    setCurrentPage(1);
  }, []);

  const handleAddNewService = useCallback(() => {
    navigate(buildAdminServiceNewRoute());
  }, [navigate]);

  const handleEditService = useCallback(
    (serviceId) => {
      navigate(buildAdminServiceEditRoute(serviceId));
    },
    [navigate],
  );

  const handleDeleteService = useCallback(
    async (serviceId) => {
      if (!serviceId || isDeleting) {
        return;
      }

      setIsDeleting(true);

      const { success, error } = await deleteAdminService(serviceId);

      setIsDeleting(false);

      if (!success || error) {
        showWarningToast(
          error?.data?.message ??
            error?.message ??
            SERVICES_COPY.toasts.deleteFailed,
        );
        return;
      }

      const remainingOnPage = services.filter((service) => service.id !== serviceId).length;
      const nextTotal = Math.max(0, totalServices - 1);

      removeAdminServiceFromCache(serviceId);
      showSuccessToast(SERVICES_COPY.toasts.deleteService);

      if (remainingOnPage === 0 && currentPage > 1) {
        setCurrentPage((page) => Math.max(1, page - 1));
        setTotalServices(nextTotal);
        return;
      }

      setServices((currentServices) => deleteServiceById(currentServices, serviceId));
      setTotalServices(nextTotal);
    },
    [currentPage, isDeleting, services, totalServices],
  );

  return {
    copy: SERVICES_COPY,
    services: filteredServices,
    summarySubtitle,
    categoryOptions: SERVICES_CATEGORY_OPTIONS,
    subcategoryOptions,
    selectedCategoryId,
    selectedSubcategoryId,
    onCategoryFilterChange: handleCategoryFilterChange,
    onSubcategoryFilterChange: handleSubcategoryFilterChange,
    onAddNewService: handleAddNewService,
    onEditService: handleEditService,
    onDeleteService: handleDeleteService,
    pagination,
    isLoading,
    isDeleting,
  };
};

export default useAdminServices;
