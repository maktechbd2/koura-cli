import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { buildAdminAdsEditRoute, buildAdminAdsNewRoute } from '../config';
import { ADS_COPY } from '../components/admin/ads/adsCopy';
import {
  ADS_ALL_FILTER_ID,
  ADS_CATEGORY_OPTIONS,
  ADS_FIRST_PAGE,
  ADS_PAGE_SIZE,
} from '../components/admin/ads/adsData';
import {
  clampPage,
  deleteAdById,
  filterAds,
  getPaginationItems,
  getSubcategoryOptionsForCategory,
  getTotalPages,
  shouldShowAdsPagination,
} from '../components/admin/ads/adsUtils';
import { deleteAdminAd, fetchAdminAds } from '../services/adminAds';
import { showWarningToast, showSuccessToast } from '../utils/notify';

const cachedAdsPages = new Map();

const useAdminAds = () => {
  const navigate = useNavigate();
  const initialCache = cachedAdsPages.get(ADS_FIRST_PAGE);
  const [ads, setAds] = useState(() => initialCache?.ads ?? []);
  const [totalAds, setTotalAds] = useState(() => initialCache?.total ?? 0);
  const [selectedCategoryId, setSelectedCategoryId] = useState(ADS_ALL_FILTER_ID);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState(ADS_ALL_FILTER_ID);
  const [currentPage, setCurrentPage] = useState(ADS_FIRST_PAGE);
  const [pendingDeleteAdId, setPendingDeleteAdId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(() => !initialCache);

  useEffect(() => {
    let isActive = true;
    const cached = cachedAdsPages.get(currentPage);

    if (cached) {
      setAds(cached.ads);
      setTotalAds(cached.total);
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }

    const loadAds = async () => {
      const result = await fetchAdminAds({
        page: currentPage,
        limit: ADS_PAGE_SIZE,
      });

      if (!isActive) {
        return;
      }

      if (result.error) {
        if (!cached) {
          setAds([]);
          setTotalAds(0);
          showWarningToast(
            result.error?.data?.message ??
              result.error?.message ??
              ADS_COPY.toasts.loadFailed,
          );
        }
        setIsLoading(false);
        return;
      }

      cachedAdsPages.set(currentPage, {
        ads: result.ads,
        total: result.total,
      });
      setAds(result.ads);
      setTotalAds(result.total);
      setIsLoading(false);
    };

    loadAds();

    return () => {
      isActive = false;
    };
  }, [currentPage]);

  const filteredAds = useMemo(
    () => filterAds(ads, selectedCategoryId, selectedSubcategoryId),
    [ads, selectedCategoryId, selectedSubcategoryId],
  );

  const hasActiveFilters =
    selectedCategoryId !== ADS_ALL_FILTER_ID ||
    selectedSubcategoryId !== ADS_ALL_FILTER_ID;

  const listTotal = hasActiveFilters ? filteredAds.length : totalAds;

  const totalPages = useMemo(
    () => getTotalPages(listTotal, ADS_PAGE_SIZE),
    [listTotal],
  );

  const activePage = useMemo(
    () => clampPage(currentPage, totalPages),
    [currentPage, totalPages],
  );

  const subcategoryOptions = useMemo(
    () => getSubcategoryOptionsForCategory(selectedCategoryId),
    [selectedCategoryId],
  );

  const pendingDeleteAd = useMemo(
    () => ads.find((ad) => ad.id === pendingDeleteAdId) ?? null,
    [ads, pendingDeleteAdId],
  );

  const pagination = useMemo(
    () => ({
      isVisible: shouldShowAdsPagination(listTotal, ADS_PAGE_SIZE),
      currentPage: activePage,
      totalPages,
      pageItems: getPaginationItems(activePage, totalPages),
      canGoPrevious: activePage > ADS_FIRST_PAGE,
      canGoNext: activePage < totalPages,
      onPrevious: () => setCurrentPage((page) => clampPage(page - 1, totalPages)),
      onNext: () => setCurrentPage((page) => clampPage(page + 1, totalPages)),
      onPageChange: (page) => setCurrentPage(clampPage(page, totalPages)),
    }),
    [activePage, listTotal, totalPages],
  );

  const handleCategoryFilterChange = useCallback((event) => {
    setSelectedCategoryId(event.target.value);
    setSelectedSubcategoryId(ADS_ALL_FILTER_ID);
    setCurrentPage(ADS_FIRST_PAGE);
  }, []);

  const handleSubcategoryFilterChange = useCallback((event) => {
    setSelectedSubcategoryId(event.target.value);
    setCurrentPage(ADS_FIRST_PAGE);
  }, []);

  const handleAddNewAd = useCallback(() => {
    navigate(buildAdminAdsNewRoute());
  }, [navigate]);

  const handleEditAd = useCallback(
    (adId) => {
      navigate(buildAdminAdsEditRoute(adId));
    },
    [navigate],
  );

  const handleDeleteAd = useCallback((adId) => {
    setPendingDeleteAdId(adId);
  }, []);

  const handleCloseDeleteModal = useCallback(() => {
    if (isDeleting) {
      return;
    }

    setPendingDeleteAdId(null);
  }, [isDeleting]);

  const handleConfirmDeleteAd = useCallback(async () => {
    if (!pendingDeleteAdId || isDeleting) {
      return;
    }

    setIsDeleting(true);

    const { success, error } = await deleteAdminAd(pendingDeleteAdId);

    setIsDeleting(false);

    if (!success || error) {
      showWarningToast(
        error?.data?.message ??
          error?.message ??
          ADS_COPY.toasts.deleteFailed,
      );
      return;
    }

    const deletedId = pendingDeleteAdId;
    const remainingOnPage = ads.filter((ad) => ad.id !== deletedId).length;
    const nextTotal = Math.max(0, totalAds - 1);

    cachedAdsPages.clear();
    setPendingDeleteAdId(null);
    showSuccessToast(ADS_COPY.toasts.deleted);

    if (remainingOnPage === 0 && currentPage > ADS_FIRST_PAGE) {
      setCurrentPage((page) => Math.max(ADS_FIRST_PAGE, page - 1));
      setTotalAds(nextTotal);
      return;
    }

    setAds((currentAds) => deleteAdById(currentAds, deletedId));
    setTotalAds(nextTotal);
  }, [ads, currentPage, isDeleting, pendingDeleteAdId, totalAds]);

  return {
    copy: ADS_COPY,
    ads: filteredAds,
    categoryOptions: ADS_CATEGORY_OPTIONS,
    subcategoryOptions,
    selectedCategoryId,
    selectedSubcategoryId,
    pagination,
    deleteAdTitle: pendingDeleteAd?.title ?? '',
    isDeleteModalOpen: Boolean(pendingDeleteAdId),
    isDeleting,
    isLoading,
    onCategoryFilterChange: handleCategoryFilterChange,
    onSubcategoryFilterChange: handleSubcategoryFilterChange,
    onAddNewAd: handleAddNewAd,
    onEditAd: handleEditAd,
    onDeleteAd: handleDeleteAd,
    onCloseDeleteModal: handleCloseDeleteModal,
    onConfirmDeleteAd: handleConfirmDeleteAd,
  };
};

export default useAdminAds;
