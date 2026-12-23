import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ROUTES } from '../config';
import { ADMIN_BLOG_FORM_COPY } from '../components/admin/blogForm/blogFormCopy';
import {
  ADMIN_BLOG_FORM_EMPTY_VALUES,
  ADMIN_BLOG_FORM_FIELDS,
  ADMIN_BLOG_FORM_MODE,
} from '../components/admin/blogForm/blogFormData';
import {
  assertBlogBannerFileLimit,
  createBlogBannerImageFromFile,
  createBlogFormValues,
  getAdminBlogFormSeo,
  getAdminBlogFormTitle,
  isBlogFormReady,
  resolveAdminBlogFormMode,
  revokeBlogBannerPreview,
  validateBlogForm,
} from '../components/admin/blogForm/blogFormUtils';
import { filterAcceptedImageFiles, toFileArray } from '../components/admin/serviceForm/adminServiceFormUtils';
import {
  createAdminBlog,
  fetchAdminBlogById,
  updateAdminBlog,
} from '../services/adminBlogs';
import { showWarningToast, showSuccessToast } from '../utils/notify';

const useAdminBlogForm = () => {
  const navigate = useNavigate();
  const { blogId } = useParams();
  const mode = resolveAdminBlogFormMode(blogId);
  const isEditMode = mode === ADMIN_BLOG_FORM_MODE.EDIT;
  const formOptions = useMemo(() => ({ requireBanner: !isEditMode }), [isEditMode]);

  const [post, setPost] = useState(null);
  const [isLoadingPost, setIsLoadingPost] = useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isNotFound, setIsNotFound] = useState(false);
  const [values, setValues] = useState(() => createBlogFormValues());
  const [errors, setErrors] = useState({});
  const valuesRef = useRef(values);
  const initialBannerUrlRef = useRef(null);
  valuesRef.current = values;

  useEffect(() => {
    if (!isEditMode) {
      setPost(null);
      setIsLoadingPost(false);
      setIsNotFound(false);
      setValues(createBlogFormValues());
      setErrors({});
      initialBannerUrlRef.current = null;
      return undefined;
    }

    let isActive = true;

    const loadPost = async () => {
      setIsLoadingPost(true);
      setIsNotFound(false);

      const { post: nextPost, error } = await fetchAdminBlogById(blogId);

      if (!isActive) {
        return;
      }

      if (error || !nextPost) {
        setPost(null);
        setIsNotFound(true);
        setIsLoadingPost(false);
        initialBannerUrlRef.current = null;
        showWarningToast(
          error?.data?.message ??
            error?.message ??
            ADMIN_BLOG_FORM_COPY.toasts.loadFailed,
        );
        return;
      }

      setPost(nextPost);
      initialBannerUrlRef.current = nextPost.bannerUrl || null;
      setValues(createBlogFormValues(nextPost));
      setErrors({});
      setIsLoadingPost(false);
    };

    loadPost();

    return () => {
      isActive = false;
    };
  }, [blogId, isEditMode]);

  useEffect(
    () => () => {
      revokeBlogBannerPreview(valuesRef.current[ADMIN_BLOG_FORM_FIELDS.BANNER_IMAGE]);
    },
    [],
  );

  const isSubmitDisabled = useMemo(
    () => isLoadingPost || isSubmitting || !isBlogFormReady(values, formOptions),
    [formOptions, isLoadingPost, isSubmitting, values],
  );

  const handleFieldChange = useCallback(
    (fieldName) => (event) => {
      const nextValue = event.target.value;

      setValues((current) => ({
        ...current,
        [fieldName]: nextValue,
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

  const handleBannerFilesSelected = useCallback(async (fileList) => {
    const files = filterAcceptedImageFiles(toFileArray(fileList));
    const limitError = assertBlogBannerFileLimit(files.length);

    if (limitError) {
      setErrors((current) => ({
        ...current,
        [ADMIN_BLOG_FORM_FIELDS.BANNER_IMAGE]: limitError,
      }));
      return;
    }

    if (files.length === 0) {
      return;
    }

    const bannerImage = await createBlogBannerImageFromFile(files[0]);

    setValues((current) => {
      revokeBlogBannerPreview(current[ADMIN_BLOG_FORM_FIELDS.BANNER_IMAGE]);
      return {
        ...current,
        [ADMIN_BLOG_FORM_FIELDS.BANNER_IMAGE]: bannerImage,
      };
    });

    setErrors((current) => {
      if (!current[ADMIN_BLOG_FORM_FIELDS.BANNER_IMAGE]) {
        return current;
      }

      const nextErrors = { ...current };
      delete nextErrors[ADMIN_BLOG_FORM_FIELDS.BANNER_IMAGE];
      return nextErrors;
    });
  }, []);

  const handleBannerRemove = useCallback(() => {
    setValues((current) => {
      revokeBlogBannerPreview(current[ADMIN_BLOG_FORM_FIELDS.BANNER_IMAGE]);
      return {
        ...current,
        [ADMIN_BLOG_FORM_FIELDS.BANNER_IMAGE]: null,
      };
    });
  }, []);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();

      const nextErrors = validateBlogForm(values, formOptions);
      setErrors(nextErrors);

      if (Object.keys(nextErrors).length > 0 || isSubmitting) {
        return;
      }

      const bannerImage = values[ADMIN_BLOG_FORM_FIELDS.BANNER_IMAGE];
      const bannerFile = bannerImage?.file instanceof File ? bannerImage.file : null;

      setIsSubmitting(true);

      if (isEditMode) {
        const removeBanner = Boolean(initialBannerUrlRef.current && !bannerImage);

        const { post: updatedPost, error } = await updateAdminBlog(blogId, {
          title: values[ADMIN_BLOG_FORM_FIELDS.TITLE],
          shortDescription: values[ADMIN_BLOG_FORM_FIELDS.SHORT_DESCRIPTION],
          longDescription: values[ADMIN_BLOG_FORM_FIELDS.LONG_DESCRIPTION],
          bannerFile,
          removeBanner,
        });

        setIsSubmitting(false);

        if (error || !updatedPost) {
          showWarningToast(
            error?.data?.message ??
              error?.message ??
              ADMIN_BLOG_FORM_COPY.toasts.updateFailed,
          );
          return;
        }

        showSuccessToast(ADMIN_BLOG_FORM_COPY.toasts.updated);
        revokeBlogBannerPreview(bannerImage);
        setValues({ ...ADMIN_BLOG_FORM_EMPTY_VALUES });
        navigate(ROUTES.ADMIN_BLOG, { replace: true });
        return;
      }

      if (!(bannerFile instanceof File)) {
        setIsSubmitting(false);
        setErrors((current) => ({
          ...current,
          [ADMIN_BLOG_FORM_FIELDS.BANNER_IMAGE]:
            ADMIN_BLOG_FORM_COPY.errors.bannerRequired,
        }));
        return;
      }

      const { post: createdPost, error } = await createAdminBlog({
        title: values[ADMIN_BLOG_FORM_FIELDS.TITLE],
        shortDescription: values[ADMIN_BLOG_FORM_FIELDS.SHORT_DESCRIPTION],
        longDescription: values[ADMIN_BLOG_FORM_FIELDS.LONG_DESCRIPTION],
        bannerFile,
      });

      setIsSubmitting(false);

      if (error || !createdPost) {
        showWarningToast(
          error?.data?.message ??
            error?.message ??
            ADMIN_BLOG_FORM_COPY.toasts.createFailed,
        );
        return;
      }

      showSuccessToast(ADMIN_BLOG_FORM_COPY.toasts.created);
      revokeBlogBannerPreview(bannerImage);
      setValues({ ...ADMIN_BLOG_FORM_EMPTY_VALUES });
      navigate(ROUTES.ADMIN_BLOG, { replace: true });
    },
    [blogId, formOptions, isEditMode, isSubmitting, navigate, values],
  );

  return {
    copy: ADMIN_BLOG_FORM_COPY,
    seo: getAdminBlogFormSeo(mode),
    pageTitle: getAdminBlogFormTitle(mode),
    mode,
    values,
    errors,
    isNotFound,
    isLoadingPost,
    isSubmitting,
    isSubmitDisabled,
    onFieldChange: handleFieldChange,
    onBannerFilesSelected: handleBannerFilesSelected,
    onBannerRemove: handleBannerRemove,
    onSubmit: handleSubmit,
    post,
  };
};

export default useAdminBlogForm;
