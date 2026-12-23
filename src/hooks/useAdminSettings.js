import { useCallback, useEffect, useMemo, useState } from 'react';
import { SETTINGS_COPY } from '../components/admin/settings/settingsCopy';
import { SETTINGS_MODERATOR_PAGE_SIZE } from '../components/admin/settings/settingsData';
import { updateModeratorAccess } from '../components/admin/settings/settingsAccessUtils';
import {
  EMPTY_INVITE_ERRORS,
  EMPTY_INVITE_FORM,
  getModeratorCountLabel,
  getPaginationRangeLabel,
  getTotalPages,
  hasInviteErrors,
  validateInviteForm,
} from '../components/admin/settings/settingsUtils';
import {
  fetchAdminModeratorById,
  fetchAdminModerators,
  inviteAdminModerator,
  updateAdminModeratorAccess,
} from '../services/adminSettings';
import { showWarningToast, showSuccessToast } from '../utils/notify';

const useAdminSettings = () => {
  const [inviteForm, setInviteForm] = useState(EMPTY_INVITE_FORM);
  const [inviteErrors, setInviteErrors] = useState(EMPTY_INVITE_ERRORS);
  const [isSendingInvite, setIsSendingInvite] = useState(false);
  const [moderators, setModerators] = useState([]);
  const [totalModerators, setTotalModerators] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [accessModeratorId, setAccessModeratorId] = useState(null);
  const [detailsModerator, setDetailsModerator] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingAccess, setIsSavingAccess] = useState(false);

  useEffect(() => {
    let isActive = true;

    const loadModerators = async () => {
      setIsLoading(true);

      const result = await fetchAdminModerators({
        page: currentPage,
        limit: SETTINGS_MODERATOR_PAGE_SIZE,
      });

      if (!isActive) {
        return;
      }

      if (result.error) {
        setModerators([]);
        setTotalModerators(0);
        showWarningToast(
          result.error?.data?.message ??
            result.error?.message ??
            SETTINGS_COPY.toasts.loadFailed,
        );
        setIsLoading(false);
        return;
      }

      setModerators(result.moderators);
      setTotalModerators(result.total);
      setIsLoading(false);
    };

    loadModerators();

    return () => {
      isActive = false;
    };
  }, [currentPage]);

  const totalPages = useMemo(
    () => getTotalPages(totalModerators, SETTINGS_MODERATOR_PAGE_SIZE),
    [totalModerators],
  );

  const moderatorCountLabel = useMemo(
    () => getModeratorCountLabel(totalModerators, SETTINGS_COPY),
    [totalModerators],
  );

  const pagination = useMemo(
    () => ({
      rangeLabel: getPaginationRangeLabel(
        currentPage,
        SETTINGS_MODERATOR_PAGE_SIZE,
        totalModerators,
      ),
      canGoPrevious: currentPage > 1,
      canGoNext: currentPage < totalPages,
    }),
    [currentPage, totalModerators, totalPages],
  );

  const accessModerator = useMemo(
    () => moderators.find((moderator) => moderator.id === accessModeratorId) || null,
    [accessModeratorId, moderators],
  );

  const handleInviteFieldChange = useCallback((event) => {
    const { name, value } = event.target;

    setInviteForm((current) => ({
      ...current,
      [name]: value,
    }));
    setInviteErrors((current) => ({
      ...current,
      [name]: '',
    }));
  }, []);

  const handleSendInvite = useCallback(
    async (event) => {
      event.preventDefault();

      const errors = validateInviteForm(inviteForm, SETTINGS_COPY);
      if (hasInviteErrors(errors)) {
        setInviteErrors(errors);
        return;
      }

      setIsSendingInvite(true);

      const { moderator, message, error } = await inviteAdminModerator(inviteForm);

      setIsSendingInvite(false);

      if (error) {
        showWarningToast(
          error?.data?.message ?? error?.message ?? SETTINGS_COPY.toasts.inviteFailed,
        );
        return;
      }

      setInviteForm(EMPTY_INVITE_FORM);
      setInviteErrors(EMPTY_INVITE_ERRORS);

      if (moderator && currentPage === 1) {
        setModerators((current) => [
          moderator,
          ...current.filter((item) => item.id !== moderator.id),
        ].slice(0, SETTINGS_MODERATOR_PAGE_SIZE));
        setTotalModerators((count) => count + 1);
      } else if (moderator) {
        setCurrentPage(1);
        setTotalModerators((count) => count + 1);
      }

      showSuccessToast(message || SETTINGS_COPY.toasts.inviteSent);
    },
    [currentPage, inviteForm],
  );

  const handlePreviousPage = useCallback(() => {
    setCurrentPage((page) => Math.max(1, page - 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setCurrentPage((page) => Math.min(totalPages, page + 1));
  }, [totalPages]);

  const handleEditModerator = useCallback((moderatorId) => {
    setAccessModeratorId(moderatorId);
  }, []);

  const handleViewModerator = useCallback(async (moderatorId) => {
    setIsDetailsModalOpen(true);
    setIsLoadingDetails(true);
    setDetailsModerator(null);

    const { moderator, error } = await fetchAdminModeratorById(moderatorId);

    setIsLoadingDetails(false);

    if (error || !moderator) {
      setIsDetailsModalOpen(false);
      showWarningToast(
        error?.data?.message ?? error?.message ?? SETTINGS_COPY.toasts.detailsFailed,
      );
      return;
    }

    setDetailsModerator(moderator);
  }, []);

  const handleCloseDetailsModal = useCallback(() => {
    setIsDetailsModalOpen(false);
    setDetailsModerator(null);
    setIsLoadingDetails(false);
  }, []);

  const handleCloseAccessModal = useCallback(() => {
    if (isSavingAccess) {
      return;
    }

    setAccessModeratorId(null);
  }, [isSavingAccess]);

  const handleSaveModeratorAccess = useCallback(async (payload) => {
    if (isSavingAccess) {
      return;
    }

    setIsSavingAccess(true);

    const { moderator, error } = await updateAdminModeratorAccess(payload.moderatorId, {
      permissionIds: payload.permissionIds,
      status: payload.status,
    });

    setIsSavingAccess(false);

    if (error) {
      showWarningToast(
        error?.data?.message ?? error?.message ?? SETTINGS_COPY.toasts.accessFailed,
      );
      return;
    }

    setModerators((currentModerators) =>
      updateModeratorAccess(currentModerators, {
        ...payload,
        accessKeys: moderator?.accessKeys,
        moderator,
      }),
    );
    setAccessModeratorId(null);
    showSuccessToast(SETTINGS_COPY.toasts.accessSaved);
  }, [isSavingAccess]);

  return {
    copy: SETTINGS_COPY,
    inviteForm,
    inviteErrors,
    isSendingInvite,
    moderators,
    moderatorCountLabel,
    pagination,
    onInviteFieldChange: handleInviteFieldChange,
    onSendInvite: handleSendInvite,
    onPreviousPage: handlePreviousPage,
    onNextPage: handleNextPage,
    onEditModerator: handleEditModerator,
    onViewModerator: handleViewModerator,
    isAccessModalOpen: Boolean(accessModerator),
    accessModerator,
    onCloseAccessModal: handleCloseAccessModal,
    onSaveModeratorAccess: handleSaveModeratorAccess,
    isDetailsModalOpen,
    detailsModerator,
    isLoadingDetails,
    onCloseDetailsModal: handleCloseDetailsModal,
    isLoading,
    isSavingAccess,
  };
};

export default useAdminSettings;
