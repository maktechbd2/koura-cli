import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ROUTES } from '../config';
import { ADMIN_AD_FORM_COPY } from '../components/admin/adsForm/adsFormCopy';
import {
  assertAdBannerFileLimit,
  createAdminAdFormValues,
  getAdminAdFormSeo,
  getAdminAdFormTitle,
  resolveAdminAdFormMode,
  validateAdminAdForm,
} from '../components/admin/adsForm/adsFormUtils';
import {
  ADMIN_SERVICE_FORM_CATEGORY_OPTIONS,
  ADMIN_SERVICE_FORM_FIELDS,
  ADMIN_SERVICE_FORM_MODE,
  createEmptyAdminServiceFormValues,
  getAdminServiceFormSubcategoryOptions,
} from '../components/admin/serviceForm/adminServiceFormData';
import {
  createBannerImageFromFile,
  createOtherImagesFromFiles,
  revokePreviewUrl,
  revokePreviewUrls,
} from '../components/admin/serviceForm/adminServiceFormUtils';
import { fetchAdminAdById } from '../services/adminAds';
import { fetchAdminCategories } from '../services/adminServices';

const useAdminAdForm = () => {
  const navigate = useNavigate();
  const { adId } = useParams();
  const mode = resolveAdminAdFormMode(adId);
  const isEditMode = mode === ADMIN_SERVICE_FORM_MODE.EDIT;

  const [details, setDetails] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(isEditMode);
  const [isNotFound, setIsNotFound] = useState(false);
  const [apiCategories, setApiCategories] = useState([]);
  const [values, setValues] = useState(() => createEmptyAdminServiceFormValues());
  const [errors, setErrors] = useState({});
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
        toast.error(
          error?.data?.message ??
            error?.message ??
            ADMIN_AD_FORM_COPY.toasts.categoriesLoadFailed,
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
      return undefined;
    }

    let isActive = true;

    const loadDetails = async () => {
      setIsLoadingDetails(true);
      setIsNotFound(false);

      const { details: nextDetails, error } = await fetchAdminAdById(adId);

      if (!isActive) {
        return;
      }

      if (error || !nextDetails) {
        setDetails(null);
        setIsNotFound(true);
        setIsLoadingDetails(false);
        toast.error(
          error?.data?.message ??
            error?.message ??
            ADMIN_AD_FORM_COPY.toasts.loadFailed,
        );
        return;
      }

      setDetails(nextDetails);
      setValues(createAdminAdFormValues(nextDetails));
      setErrors({});
      setIsLoadingDetails(false);
    };

    loadDetails();

    return () => {
      isActive = false;
    };
  }, [adId, isEditMode]);

  useEffect(
    () => () => {
      revokePreviewUrl(valuesRef.current[ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE]);
      revokePreviewUrls(valuesRef.current[ADMIN_SERVICE_FORM_FIELDS.OTHER_IMAGES]);
    },
    [],
  );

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

  const handleBannerFilesSelected = useCallback(async (files) => {
    const selectedFiles = Array.isArray(files) ? files : Array.from(files ?? []);
    const limitError = assertAdBannerFileLimit(selectedFiles);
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

  const handleSubmit = useCallback(
    (event) => {
      event.preventDefault();

      const nextErrors = validateAdminAdForm(values, {
        requireBanner: !values[ADMIN_SERVICE_FORM_FIELDS.BANNER_IMAGE],
      });

      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        return;
      }

      toast.success(
        isEditMode
          ? ADMIN_AD_FORM_COPY.toasts.updated
          : ADMIN_AD_FORM_COPY.toasts.created,
      );
      navigate(ROUTES.ADMIN_ADS);
    },
    [isEditMode, navigate, values],
  );

  return {
    copy: ADMIN_AD_FORM_COPY,
    seo: getAdminAdFormSeo(mode),
    pageTitle: getAdminAdFormTitle(mode),
    listRoute: ROUTES.ADMIN_ADS,
    mode,
    values,
    errors,
    categoryOptions,
    subcategoryOptions,
    isNotFound,
    isLoadingDetails,
    details,
    onFieldChange: handleFieldChange,
    onBannerFilesSelected: handleBannerFilesSelected,
    onOtherFilesSelected: handleOtherFilesSelected,
    onSubmit: handleSubmit,
  };
};

export default useAdminAdForm;
