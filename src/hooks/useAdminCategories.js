import { useCallback, useEffect, useMemo, useState } from 'react';
import { CATEGORIES_COPY, CATEGORIES_VALIDATION } from '../components/admin/categories/categoriesCopy';
import { CATEGORIES_ADD_KIND } from '../components/admin/categories/categoriesData';
import {
  filterSubcategoriesByCategoryId,
  getValidationErrorMessage,
  normalizeItemName,
  removeItemById,
  removeSubcategoriesByCategoryId,
  reorderItemsById,
  resolveSelectedCategoryId,
  validateItemName,
} from '../components/admin/categories/categoriesUtils';
import {
  createAdminCategory,
  createAdminSubcategory,
  deleteAdminCategory,
  deleteAdminSubcategory,
  fetchAdminCategoriesList,
  reorderAdminCategories,
  reorderAdminSubcategories,
} from '../services/adminCategories';
import { refreshPublicCategories } from '../services/publicCategories';
import { showWarningToast, showSuccessToast } from '../utils/notify';

const getErrorMessage = (error, fallback) =>
  error?.data?.message ?? error?.message ?? fallback;

let cachedAdminCategories = null;

const useAdminCategories = () => {
  const [categories, setCategories] = useState(() => cachedAdminCategories?.categories ?? []);
  const [subcategories, setSubcategories] = useState(
    () => cachedAdminCategories?.subcategories ?? [],
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState(() =>
    resolveSelectedCategoryId(cachedAdminCategories?.categories ?? [], null),
  );
  const [isLoading, setIsLoading] = useState(() => !cachedAdminCategories);
  const [isSaving, setIsSaving] = useState(false);
  const [addModalKind, setAddModalKind] = useState(null);
  const [draftName, setDraftName] = useState('');
  const [draftError, setDraftError] = useState(null);
  const [draftCategoryId, setDraftCategoryId] = useState('');
  const [draftCategoryError, setDraftCategoryError] = useState(null);

  useEffect(() => {
    let isActive = true;
    const hasCache = Boolean(cachedAdminCategories);

    if (!hasCache) {
      setIsLoading(true);
    }

    const loadCategories = async () => {
      const result = await fetchAdminCategoriesList();

      if (!isActive) {
        return;
      }

      if (result.error) {
        if (!hasCache) {
          setCategories([]);
          setSubcategories([]);
          setSelectedCategoryId(null);
          showWarningToast(getErrorMessage(result.error, CATEGORIES_COPY.toasts.loadFailed));
        }
        setIsLoading(false);
        return;
      }

      cachedAdminCategories = {
        categories: result.categories,
        subcategories: result.subcategories,
      };
      setCategories(result.categories);
      setSubcategories(result.subcategories);
      setSelectedCategoryId((current) =>
        resolveSelectedCategoryId(result.categories, current),
      );
      setIsLoading(false);
    };

    loadCategories();

    return () => {
      isActive = false;
    };
  }, []);

  const categoryOptions = useMemo(
    () => categories.map((category) => ({ id: category.id, label: category.name })),
    [categories],
  );

  const visibleSubcategories = useMemo(
    () => filterSubcategoriesByCategoryId(subcategories, selectedCategoryId),
    [selectedCategoryId, subcategories],
  );

  const resetAddModal = useCallback(() => {
    setAddModalKind(null);
    setDraftName('');
    setDraftError(null);
    setDraftCategoryId('');
    setDraftCategoryError(null);
  }, []);

  const handleSelectCategory = useCallback((categoryId) => {
    setSelectedCategoryId(categoryId);
  }, []);

  const handleOpenAddCategory = useCallback(() => {
    setAddModalKind(CATEGORIES_ADD_KIND.CATEGORY);
    setDraftName('');
    setDraftError(null);
  }, []);

  const handleOpenAddSubcategory = useCallback(() => {
    setAddModalKind(CATEGORIES_ADD_KIND.SUBCATEGORY);
    setDraftName('');
    setDraftError(null);
    setDraftCategoryId(selectedCategoryId ?? '');
    setDraftCategoryError(null);
  }, [selectedCategoryId]);

  const handleDraftNameChange = useCallback((event) => {
    setDraftName(event.target.value);
    setDraftError(null);
  }, []);

  const handleDraftCategoryChange = useCallback((event) => {
    setDraftCategoryId(event.target.value);
    setDraftCategoryError(null);
  }, []);

  const handleSubmitAddModal = useCallback(
    async (event) => {
      event.preventDefault();

      if (isSaving) {
        return;
      }

      if (addModalKind === CATEGORIES_ADD_KIND.CATEGORY) {
        const validationCode = validateItemName(draftName, categories);
        if (validationCode) {
          setDraftError(getValidationErrorMessage(validationCode));
          return;
        }

        setIsSaving(true);
        const { category, error } = await createAdminCategory({
          name: normalizeItemName(draftName),
        });
        setIsSaving(false);

        if (error || !category) {
          showWarningToast(getErrorMessage(error, CATEGORIES_COPY.toasts.categorySaveFailed));
          return;
        }

        setCategories((current) => {
          const next = [...current, category];
          if (cachedAdminCategories) {
            cachedAdminCategories = { ...cachedAdminCategories, categories: next };
          }
          return next;
        });
        setSelectedCategoryId(category.id);
        showSuccessToast(CATEGORIES_COPY.toasts.categoryAdded);
        refreshPublicCategories();
        resetAddModal();
        return;
      }

      if (!draftCategoryId) {
        setDraftCategoryError(
          getValidationErrorMessage(CATEGORIES_VALIDATION.CATEGORY_REQUIRED),
        );
        return;
      }

      const siblingSubcategories = filterSubcategoriesByCategoryId(
        subcategories,
        draftCategoryId,
      );
      const validationCode = validateItemName(draftName, siblingSubcategories);
      if (validationCode) {
        setDraftError(getValidationErrorMessage(validationCode));
        return;
      }

      setIsSaving(true);
      const { subcategory, error } = await createAdminSubcategory({
        categoryId: draftCategoryId,
        name: normalizeItemName(draftName),
      });
      setIsSaving(false);

      if (error || !subcategory) {
        showWarningToast(getErrorMessage(error, CATEGORIES_COPY.toasts.subcategorySaveFailed));
        return;
      }

      setSubcategories((current) => {
        const next = [...current, subcategory];
        if (cachedAdminCategories) {
          cachedAdminCategories = { ...cachedAdminCategories, subcategories: next };
        }
        return next;
      });
      setSelectedCategoryId(draftCategoryId);
      showSuccessToast(CATEGORIES_COPY.toasts.subcategoryAdded);
      refreshPublicCategories();
      resetAddModal();
    },
    [
      addModalKind,
      categories,
      draftCategoryId,
      draftName,
      isSaving,
      resetAddModal,
      subcategories,
    ],
  );

  const handleDeleteCategory = useCallback(
    async (categoryId) => {
      const { error } = await deleteAdminCategory(categoryId);

      if (error) {
        showWarningToast(getErrorMessage(error, CATEGORIES_COPY.toasts.categoryDeleteFailed));
        return;
      }

      setCategories((current) => {
        const nextCategories = removeItemById(current, categoryId);
        if (cachedAdminCategories) {
          cachedAdminCategories = { ...cachedAdminCategories, categories: nextCategories };
        }
        setSelectedCategoryId((currentSelected) =>
          resolveSelectedCategoryId(nextCategories, currentSelected),
        );
        return nextCategories;
      });
      setSubcategories((current) => {
        const nextSubcategories = removeSubcategoriesByCategoryId(current, categoryId);
        if (cachedAdminCategories) {
          cachedAdminCategories = {
            ...cachedAdminCategories,
            subcategories: nextSubcategories,
          };
        }
        return nextSubcategories;
      });
      showSuccessToast(CATEGORIES_COPY.toasts.categoryDeleted);
      refreshPublicCategories();
    },
    [],
  );

  const handleDeleteSubcategory = useCallback(
    async (subcategoryId) => {
      const item = subcategories.find((subcategory) => subcategory.id === subcategoryId);

      if (!item?.categoryId) {
        showWarningToast(CATEGORIES_COPY.toasts.subcategoryDeleteFailed);
        return;
      }

      const { error } = await deleteAdminSubcategory(item.categoryId, subcategoryId);

      if (error) {
        showWarningToast(getErrorMessage(error, CATEGORIES_COPY.toasts.subcategoryDeleteFailed));
        return;
      }

      setSubcategories((current) => {
        const next = removeItemById(current, subcategoryId);
        if (cachedAdminCategories) {
          cachedAdminCategories = { ...cachedAdminCategories, subcategories: next };
        }
        return next;
      });
      showSuccessToast(CATEGORIES_COPY.toasts.subcategoryDeleted);
      refreshPublicCategories();
    },
    [subcategories],
  );

  const handleReorderCategory = useCallback(async (draggedId, targetId) => {
    const nextCategories = reorderItemsById(categories, draggedId, targetId);

    if (nextCategories === categories) {
      return;
    }

    setCategories(nextCategories);
    if (cachedAdminCategories) {
      cachedAdminCategories = { ...cachedAdminCategories, categories: nextCategories };
    }

    const { categories: savedCategories, error } = await reorderAdminCategories(
      nextCategories.map((category) => category.id),
    );

    if (error) {
      const result = await fetchAdminCategoriesList();
      if (!result.error) {
        cachedAdminCategories = {
          categories: result.categories,
          subcategories: result.subcategories,
        };
        setCategories(result.categories);
        setSubcategories(result.subcategories);
      }
      showWarningToast(getErrorMessage(error, CATEGORIES_COPY.toasts.categoryReorderFailed));
      return;
    }

    if (savedCategories.length > 0) {
      setCategories(savedCategories);
      if (cachedAdminCategories) {
        cachedAdminCategories = { ...cachedAdminCategories, categories: savedCategories };
      }
    }

    refreshPublicCategories();
  }, [categories]);

  const handleReorderSubcategory = useCallback(
    async (draggedId, targetId) => {
      const selectedItems = filterSubcategoriesByCategoryId(
        subcategories,
        selectedCategoryId,
      );
      const reorderedSelected = reorderItemsById(selectedItems, draggedId, targetId);

      if (reorderedSelected === selectedItems) {
        return;
      }

      const selectedIds = reorderedSelected.map((item) => item.id);
      let selectedIndex = 0;
      const nextSubcategories = subcategories.map((item) => {
        if (item.categoryId !== selectedCategoryId) {
          return item;
        }

        const nextItem = reorderedSelected[selectedIndex];
        selectedIndex += 1;
        return nextItem;
      });

      setSubcategories(nextSubcategories);
      if (cachedAdminCategories) {
        cachedAdminCategories = {
          ...cachedAdminCategories,
          subcategories: nextSubcategories,
        };
      }

      const { category, error } = await reorderAdminSubcategories({
        categoryId: selectedCategoryId,
        ids: selectedIds,
      });

      if (error) {
        const result = await fetchAdminCategoriesList();
        if (!result.error) {
          cachedAdminCategories = {
            categories: result.categories,
            subcategories: result.subcategories,
          };
          setCategories(result.categories);
          setSubcategories(result.subcategories);
        }
        showWarningToast(
          getErrorMessage(error, CATEGORIES_COPY.toasts.subcategoryReorderFailed),
        );
        return;
      }

      if (category?.subCategories) {
        setSubcategories((current) => {
          const others = current.filter((item) => item.categoryId !== selectedCategoryId);
          const next = [...others, ...category.subCategories];
          if (cachedAdminCategories) {
            cachedAdminCategories = { ...cachedAdminCategories, subcategories: next };
          }
          return next;
        });
      }

      refreshPublicCategories();
    },
    [selectedCategoryId, subcategories],
  );

  return {
    copy: CATEGORIES_COPY,
    categories,
    subcategories: visibleSubcategories,
    selectedCategoryId,
    isLoading,
    isSaving,
    draftName,
    draftError,
    draftCategoryId,
    draftCategoryError,
    categoryOptions,
    addModalKind,
    onSelectCategory: handleSelectCategory,
    onDeleteCategory: handleDeleteCategory,
    onDeleteSubcategory: handleDeleteSubcategory,
    onOpenAddCategory: handleOpenAddCategory,
    onOpenAddSubcategory: handleOpenAddSubcategory,
    onCloseAddModal: resetAddModal,
    onDraftNameChange: handleDraftNameChange,
    onDraftCategoryChange: handleDraftCategoryChange,
    onSubmitAddModal: handleSubmitAddModal,
    onReorderCategory: handleReorderCategory,
    onReorderSubcategory: handleReorderSubcategory,
  };
};

export default useAdminCategories;
