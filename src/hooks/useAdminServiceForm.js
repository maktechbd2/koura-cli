import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { buildAdminServiceDetailsRoute } from '../config';
import { ADMIN_SERVICE_FORM_COPY } from '../components/admin/serviceForm/adminServiceFormCopy';
import {
  ADMIN_SERVICE_FORM_CATEGORY_OPTIONS,
  ADMIN_SERVICE_FORM_FIELDS,
  ADMIN_SERVICE_FORM_MODE,
  ADMIN_SERVICE_FORM_ROW_ID_PREFIX,
  ADMIN_SERVICE_FORM_TEXT_LINE_KEYS,
  createEmptyAdditionalFeatureRow,
  createEmptyAdminServiceFormValues,
  createEmptyOptionRow,
  createEmptySizeRow,
  createEmptyTextLineRow,
  getAdminServiceFormSubcategoryOptions,
} from '../components/admin/serviceForm/adminServiceFormData';
import {
  appendAdminServiceFormRow,
  assertBannerFileLimit,
  createAdminServiceFormRowId,
  createAdminServiceFormValues,
  createBannerImageFromFile,
  createOtherImagesFromFiles,
  createResetAdditionalFeatureRows,
  createResetOptionRows,
  createResetSizeRows,
  getAdminServiceFormSeo,
  getAdminServiceFormTitle,
  isAdditionalFeatureSectionInUse,
  isOptionsSectionInUse,
  isSizesSectionInUse,
  removeAdminServiceFormRow,
  resolveAdminServiceFormMode,
  revokePreviewUrl,
  revokePreviewUrls,
  updateAdminServiceFormRowField,
  validateAdminServiceForm,
} from '../components/admin/serviceForm/adminServiceFormUtils';
import {
  createAdminService,
  deleteAdminServiceImage,
  fetchAdminCategories,
  fetchAdminServiceById,
  updateAdminService,
} from '../services/adminServices';
import { showWarningToast, showSuccessToast } from '../utils/notify';

const useAdminServiceForm = () => {
  const navigate = useNavigate();
  const { serviceId } = useParams();
  const mode = resolveAdminServiceFormMode(serviceId);
  const isEditMode = mode === ADMIN_SERVICE_FORM_MODE.EDIT;

  const [details, setDetails] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isNotFound, setIsNotFound] = useState(false);
  const [apiCategories, setApiCategories] = useState([]);
  const [values, setValues] = useState(() => createEmptyAdminServiceFormValues());
  const [errors, setErrors] = useState({});
  const initialBannerUrlRef = useRef(null);
  const getRowSequenceSeed = useCallback((formValues) => {
    const countRows = (fieldName) =>
      Math.max(1, (formValues?.[fieldName] ?? []).length);

    return {
      feature: countRows(ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES),
      size: countRows(ADMIN_SERVICE_FORM_FIELDS.SIZES),
      option: countRows(ADMIN_SERVICE_FORM_FIELDS.OPTIONS),
      standardFeatured: countRows(ADMIN_SERVICE_FORM_FIELDS.STANDARD_FEATURED),
      premiumFeatured: countRows(ADMIN_SERVICE_FORM_FIELDS.PREMIUM_FEATURED),
      included: countRows(ADMIN_SERVICE_FORM_FIELDS.INCLUDED),
      notIncluded: countRows(ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED),
    };
  }, []);
  const rowSequenceRef = useRef(getRowSequenceSeed(values));
  const valuesRef = useRef(values);
  valuesRef.current = values;

  useEffect(() => {
    let isActive = true;

    const loadCategories = async () => {
      const { categories, error } = await fetchAdminCategories();

      if (!isActive) {
        return;
      }

      if (error) {
        setApiCategories([]);
        showWarningToast(
          error?.data?.message ??
            error?.message ??
            ADMIN_SERVICE_FORM_COPY.toasts.categoriesLoadFailed,
        );
        return;
      }

      setApiCategories(categories);
    };

    loadCategories();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!isEditMode) {
      setDetails(null);
      setIsLoadingDetails(false);
      setIsNotFound(false);
      setValues(createEmptyAdminServiceFormValues());
      setErrors({});
      initialBannerUrlRef.current = null;
      return undefined;
    }

    let isActive = true;

    const loadDetails = async () => {
      setIsLoadingDetails(true);
      setIsNotFound(false);

      const { details: nextDetails, error } = await fetchAdminServiceById(serviceId);

      if (!isActive) {
        return;
      }

      if (error || !nextDetails) {
        setDetails(null);
        setIsNotFound(true);
        setIsLoadingDetails(false);
        initialBannerUrlRef.current = null;
        showWarningToast(
          error?.data?.message ??
            error?.message ??
            ADMIN_SERVICE_FORM_COPY.toasts.loadFailed,
        );
        return;
      }

      const nextValues = createAdminServiceFormValues(nextDetails);
      setDetails(nextDetails);
      initialBannerUrlRef.current =
        nextDetails.service?.bannerUrl || nextDetails.service?.image || null;
      setValues(nextValues);
      rowSequenceRef.current = getRowSequenceSeed(nextValues);
      setErrors({});
      setIsLoadingDetails(false);
    };

    loadDetails();

    return () => {
      isActive = false;
    };
  }, [getRowSequenceSeed, isEditMode, serviceId]);

  const categoryOptions = useMemo(() => {
    if (apiCategories.length > 0) {
      return apiCategories.map((category) => ({
        id: category.id,
        label: category.label,
      }));
    }

    return ADMIN_SERVICE_FORM_CATEGORY_OPTIONS;
  }, [apiCategories]);

  const subcategoryOptions = useMemo(() => {
    const selectedCategoryId = values[ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID];

    if (apiCategories.length > 0) {
      const selectedCategory = apiCategories.find(
        (category) => category.id === selectedCategoryId,
      );

      return (selectedCategory?.subCategories ?? []).map((subCategory) => ({
        id: subCategory.id,
        label: subCategory.label,
        categoryId: subCategory.categoryId,
      }));
    }

    return getAdminServiceFormSubcategoryOptions(selectedCategoryId);
  }, [apiCategories, values]);

  useEffect(
    () => () => {
      revokePreviewUrl(valuesRef.current[ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE]);
      revokePreviewUrls(valuesRef.current[ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES]);
    },
    [],
  );

  const handleFieldChange = useCallback(
    (fieldName) => (event) => {
      const nextValue = event.target.value;

      setValues((current) => {
        if (fieldName === ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID) {
          return {
            ...current,
            [ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID]: nextValue,
            [ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID]: '',
          };
        }

        return {
          ...current,
          [fieldName]: nextValue,
        };
      });

      setErrors((current) => {
        if (!current[fieldName] && fieldName !== ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID) {
          return current;
        }

        const nextErrors = { ...current };
        delete nextErrors[fieldName];
        if (fieldName === ADMIN_SERVICE_FORM_FIELDS.CATEGORY_ID) {
          delete nextErrors[ADMIN_SERVICE_FORM_FIELDS.SUBCATEGORY_ID];
        }
        return nextErrors;
      });
    },
    [],
  );

  const handleAdditionalFeatureChange = useCallback(
    (rowId, fieldKey) => (event) => {
      const nextValue = event.target.value;
      setValues((current) => {
        const nextFeatures = updateAdminServiceFormRowField(
          current[ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES],
          rowId,
          fieldKey,
          nextValue,
        );
        const next = {
          ...current,
          [ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES]: nextFeatures,
        };

        if (
          isAdditionalFeatureSectionInUse(nextFeatures) &&
          isOptionsSectionInUse(current[ADMIN_SERVICE_FORM_FIELDS.OPTIONS])
        ) {
          next[ADMIN_SERVICE_FORM_FIELDS.OPTIONS] = createResetOptionRows();
        }

        return next;
      });
    },
    [],
  );

  const handleSizeChange = useCallback(
    (rowId, fieldKey) => (event) => {
      const nextValue = event.target.value;
      setValues((current) => {
        const nextSizes = updateAdminServiceFormRowField(
          current[ADMIN_SERVICE_FORM_FIELDS.SIZES],
          rowId,
          fieldKey,
          nextValue,
        );
        const next = {
          ...current,
          [ADMIN_SERVICE_FORM_FIELDS.SIZES]: nextSizes,
        };

        if (
          isSizesSectionInUse(nextSizes) &&
          isOptionsSectionInUse(current[ADMIN_SERVICE_FORM_FIELDS.OPTIONS])
        ) {
          next[ADMIN_SERVICE_FORM_FIELDS.OPTIONS] = createResetOptionRows();
        }

        return next;
      });
    },
    [],
  );

  const handleOptionChange = useCallback(
    (rowId, fieldKey) => (event) => {
      const nextValue = event.target.value;
      setValues((current) => {
        const nextOptions = updateAdminServiceFormRowField(
          current[ADMIN_SERVICE_FORM_FIELDS.OPTIONS],
          rowId,
          fieldKey,
          nextValue,
        );
        const next = {
          ...current,
          [ADMIN_SERVICE_FORM_FIELDS.OPTIONS]: nextOptions,
        };

        if (!isOptionsSectionInUse(nextOptions)) {
          return next;
        }

        if (
          isAdditionalFeatureSectionInUse(
            current[ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES],
          )
        ) {
          next[ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES] =
            createResetAdditionalFeatureRows();
        }

        if (isSizesSectionInUse(current[ADMIN_SERVICE_FORM_FIELDS.SIZES])) {
          next[ADMIN_SERVICE_FORM_FIELDS.SIZES] = createResetSizeRows();
        }

        return next;
      });
    },
    [],
  );

  const handleAddAdditionalFeature = useCallback(() => {
    rowSequenceRef.current.feature += 1;
    const nextId = createAdminServiceFormRowId(
      ADMIN_SERVICE_FORM_ROW_ID_PREFIX.FEATURE,
      rowSequenceRef.current.feature,
    );

    setValues((current) => {
      const nextFeatures = appendAdminServiceFormRow(
        current[ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES],
        createEmptyAdditionalFeatureRow(nextId),
      );
      const next = {
        ...current,
        [ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES]: nextFeatures,
      };

      if (isOptionsSectionInUse(current[ADMIN_SERVICE_FORM_FIELDS.OPTIONS])) {
        next[ADMIN_SERVICE_FORM_FIELDS.OPTIONS] = createResetOptionRows();
      }

      return next;
    });
  }, []);

  const handleAddSize = useCallback(() => {
    rowSequenceRef.current.size += 1;
    const nextId = createAdminServiceFormRowId(
      ADMIN_SERVICE_FORM_ROW_ID_PREFIX.SIZE,
      rowSequenceRef.current.size,
    );

    setValues((current) => {
      const nextSizes = appendAdminServiceFormRow(
        current[ADMIN_SERVICE_FORM_FIELDS.SIZES],
        createEmptySizeRow(nextId),
      );
      const next = {
        ...current,
        [ADMIN_SERVICE_FORM_FIELDS.SIZES]: nextSizes,
      };

      if (isOptionsSectionInUse(current[ADMIN_SERVICE_FORM_FIELDS.OPTIONS])) {
        next[ADMIN_SERVICE_FORM_FIELDS.OPTIONS] = createResetOptionRows();
      }

      return next;
    });
  }, []);

  const handleAddOption = useCallback(() => {
    rowSequenceRef.current.option += 1;
    const nextId = createAdminServiceFormRowId(
      ADMIN_SERVICE_FORM_ROW_ID_PREFIX.OPTION,
      rowSequenceRef.current.option,
    );

    setValues((current) => {
      const nextOptions = appendAdminServiceFormRow(
        current[ADMIN_SERVICE_FORM_FIELDS.OPTIONS],
        createEmptyOptionRow(nextId),
      );
      const next = {
        ...current,
        [ADMIN_SERVICE_FORM_FIELDS.OPTIONS]: nextOptions,
      };

      if (
        isAdditionalFeatureSectionInUse(
          current[ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES],
        )
      ) {
        next[ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES] =
          createResetAdditionalFeatureRows();
      }

      if (isSizesSectionInUse(current[ADMIN_SERVICE_FORM_FIELDS.SIZES])) {
        next[ADMIN_SERVICE_FORM_FIELDS.SIZES] = createResetSizeRows();
      }

      return next;
    });
  }, []);

  const handleRemoveAdditionalFeature = useCallback((rowId) => {
    setValues((current) => ({
      ...current,
      [ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES]: removeAdminServiceFormRow(
        current[ADMIN_SERVICE_FORM_FIELDS.ADDITIONAL_FEATURES],
        rowId,
      ),
    }));
  }, []);

  const handleRemoveSize = useCallback((rowId) => {
    setValues((current) => ({
      ...current,
      [ADMIN_SERVICE_FORM_FIELDS.SIZES]: removeAdminServiceFormRow(
        current[ADMIN_SERVICE_FORM_FIELDS.SIZES],
        rowId,
      ),
    }));
  }, []);

  const handleRemoveOption = useCallback((rowId) => {
    setValues((current) => ({
      ...current,
      [ADMIN_SERVICE_FORM_FIELDS.OPTIONS]: removeAdminServiceFormRow(
        current[ADMIN_SERVICE_FORM_FIELDS.OPTIONS],
        rowId,
      ),
    }));
  }, []);

  const textLineFieldConfig = useMemo(
    () => ({
      [ADMIN_SERVICE_FORM_FIELDS.STANDARD_FEATURED]: {
        sequenceKey: 'standardFeatured',
        prefix: ADMIN_SERVICE_FORM_ROW_ID_PREFIX.STANDARD_FEATURED,
      },
      [ADMIN_SERVICE_FORM_FIELDS.PREMIUM_FEATURED]: {
        sequenceKey: 'premiumFeatured',
        prefix: ADMIN_SERVICE_FORM_ROW_ID_PREFIX.PREMIUM_FEATURED,
      },
      [ADMIN_SERVICE_FORM_FIELDS.INCLUDED]: {
        sequenceKey: 'included',
        prefix: ADMIN_SERVICE_FORM_ROW_ID_PREFIX.INCLUDED,
      },
      [ADMIN_SERVICE_FORM_FIELDS.NOT_INCLUDED]: {
        sequenceKey: 'notIncluded',
        prefix: ADMIN_SERVICE_FORM_ROW_ID_PREFIX.NOT_INCLUDED,
      },
    }),
    [],
  );

  const handleTextLineChange = useCallback(
    (fieldName) => (rowId) => (event) => {
      const nextValue = event.target.value;
      setValues((current) => ({
        ...current,
        [fieldName]: updateAdminServiceFormRowField(
          current[fieldName],
          rowId,
          ADMIN_SERVICE_FORM_TEXT_LINE_KEYS.VALUE,
          nextValue,
        ),
      }));
      setErrors((current) => {
        if (!current[fieldName]) {
          return current;
        }
        const nextErrors = { ...current };
        delete nextErrors[fieldName];
        return nextErrors;
      });
    },
    [],
  );

  const handleAddTextLine = useCallback(
    (fieldName) => () => {
      const config = textLineFieldConfig[fieldName];
      if (!config) {
        return;
      }

      rowSequenceRef.current[config.sequenceKey] += 1;
      const nextId = createAdminServiceFormRowId(
        config.prefix,
        rowSequenceRef.current[config.sequenceKey],
      );

      setValues((current) => ({
        ...current,
        [fieldName]: appendAdminServiceFormRow(
          current[fieldName],
          createEmptyTextLineRow(nextId),
        ),
      }));
    },
    [textLineFieldConfig],
  );

  const handleRemoveTextLine = useCallback(
    (fieldName) => (rowId) => {
      setValues((current) => ({
        ...current,
        [fieldName]: removeAdminServiceFormRow(current[fieldName], rowId),
      }));
    },
    [],
  );

  const handleBannerFilesSelected = useCallback(async (files) => {
    const selectedFiles = Array.isArray(files) ? files : Array.from(files ?? []);
    const limitError = assertBannerFileLimit(selectedFiles);
    if (limitError) {
      setErrors((current) => ({
        ...current,
        [ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE]: limitError,
      }));
      return;
    }

    const file = selectedFiles[0];
    if (!file) {
      return;
    }

    const bannerImage = await createBannerImageFromFile(file);

    setValues((current) => {
      revokePreviewUrl(current[ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE]);
      return {
        ...current,
        [ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE]: bannerImage,
      };
    });
    setErrors((current) => {
      const nextErrors = { ...current };
      delete nextErrors[ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE];
      return nextErrors;
    });
  }, []);

  const handleOtherFilesSelected = useCallback(async (files) => {
    const selectedFiles = Array.isArray(files) ? files : Array.from(files ?? []);
    if (selectedFiles.length === 0) {
      return;
    }

    const nextImages = await createOtherImagesFromFiles(selectedFiles);

    setValues((current) => ({
      ...current,
      [ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES]: [
        ...(current[ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES] ?? []),
        ...nextImages,
      ],
    }));
  }, []);

  const handleRemoveBannerImage = useCallback(() => {
    setValues((current) => {
      revokePreviewUrl(current[ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE]);
      return {
        ...current,
        [ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE]: null,
      };
    });
  }, []);

  const handleRemoveOtherImage = useCallback(
    async (imageId) => {
      const currentImages = valuesRef.current[ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES] ?? [];
      const imageToRemove = currentImages.find((image) => image.id === imageId);

      if (!imageToRemove) {
        return;
      }

      if (imageToRemove.isExisting) {
        const { success, error } = await deleteAdminServiceImage(imageId);

        if (!success || error) {
          showWarningToast(
            error?.data?.message ??
              error?.message ??
              ADMIN_SERVICE_FORM_COPY.toasts.imageDeleteFailed,
          );
          return;
        }

        showSuccessToast(ADMIN_SERVICE_FORM_COPY.toasts.imageDeleted);
      }

      revokePreviewUrl(imageToRemove);
      setValues((current) => ({
        ...current,
        [ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES]: (
          current[ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES] ?? []
        ).filter((image) => image.id !== imageId),
      }));
    },
    [],
  );

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();

      const nextErrors = validateAdminServiceForm(values, {
        requireBanner: !values[ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE],
      });

      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        return;
      }

      if (isSubmitting) {
        return;
      }

      const bannerImage = values[ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE];
      const bannerFile = bannerImage?.file instanceof File ? bannerImage.file : null;
      const imageFiles = (values[ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES] ?? [])
        .map((image) => image?.file)
        .filter((file) => file instanceof File);

      if (isEditMode) {
        const removeBanner = Boolean(initialBannerUrlRef.current && !bannerImage);

        setIsSubmitting(true);

        const { details: updatedDetails, error } = await updateAdminService(serviceId, {
          formValues: values,
          bannerFile,
          imageFiles,
          removeBanner,
        });

        setIsSubmitting(false);

        if (error || !updatedDetails?.service?.id) {
          showWarningToast(
            error?.data?.message ??
              error?.message ??
              ADMIN_SERVICE_FORM_COPY.toasts.updateFailed,
          );
          return;
        }

        showSuccessToast(ADMIN_SERVICE_FORM_COPY.toasts.updated);
        revokePreviewUrl(bannerImage);
        revokePreviewUrls(values[ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES]);
        navigate(buildAdminServiceDetailsRoute(updatedDetails.service.id), {
          replace: true,
        });
        return;
      }

      if (!(bannerFile instanceof File)) {
        setErrors((current) => ({
          ...current,
          [ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE]:
            ADMIN_SERVICE_FORM_COPY.errors.bannerRequired,
        }));
        return;
      }

      setIsSubmitting(true);

      const { details: createdDetails, error } = await createAdminService({
        formValues: values,
        bannerFile,
        imageFiles,
      });

      setIsSubmitting(false);

      if (error || !createdDetails?.service?.id) {
        showWarningToast(
          error?.data?.message ??
            error?.message ??
            ADMIN_SERVICE_FORM_COPY.toasts.createFailed,
        );
        return;
      }

      showSuccessToast(ADMIN_SERVICE_FORM_COPY.toasts.created);
      revokePreviewUrl(bannerImage);
      revokePreviewUrls(values[ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES]);
      navigate(buildAdminServiceDetailsRoute(createdDetails.service.id), {
        replace: true,
      });
    },
    [isEditMode, isSubmitting, navigate, serviceId, values],
  );

  return {
    copy: ADMIN_SERVICE_FORM_COPY,
    seo: getAdminServiceFormSeo(mode),
    pageTitle: getAdminServiceFormTitle(mode),
    mode,
    values,
    errors,
    categoryOptions,
    subcategoryOptions,
    isNotFound,
    isLoadingDetails,
    isSubmitting,
    details,
    onFieldChange: handleFieldChange,
    onAdditionalFeatureChange: handleAdditionalFeatureChange,
    onSizeChange: handleSizeChange,
    onOptionChange: handleOptionChange,
    onTextLineChange: handleTextLineChange,
    onAddAdditionalFeature: handleAddAdditionalFeature,
    onAddSize: handleAddSize,
    onAddOption: handleAddOption,
    onRemoveAdditionalFeature: handleRemoveAdditionalFeature,
    onRemoveSize: handleRemoveSize,
    onRemoveOption: handleRemoveOption,
    onAddTextLine: handleAddTextLine,
    onRemoveTextLine: handleRemoveTextLine,
    onBannerFilesSelected: handleBannerFilesSelected,
    onOtherFilesSelected: handleOtherFilesSelected,
    onRemoveBannerImage: handleRemoveBannerImage,
    onRemoveOtherImage: handleRemoveOtherImage,
    onSubmit: handleSubmit,
  };
};

export default useAdminServiceForm;
