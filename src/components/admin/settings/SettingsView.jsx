import { memo } from 'react';
import { SETTINGS_COPY } from './settingsCopy';
import { SETTINGS_PAGE_CLASS } from './settingsData';
import SettingsHeader from './SettingsHeader';
import SettingsInviteCard from './SettingsInviteCard';
import SettingsModeratorAccessModal from './SettingsModeratorAccessModal';
import SettingsModeratorDetailsModal from './SettingsModeratorDetailsModal';
import SettingsModeratorManagement from './SettingsModeratorManagement';
import { EMPTY_INVITE_ERRORS, EMPTY_INVITE_FORM } from './settingsUtils';

const SettingsView = memo(
  ({
    copy = SETTINGS_COPY,
    inviteForm = EMPTY_INVITE_FORM,
    inviteErrors = EMPTY_INVITE_ERRORS,
    isSendingInvite = false,
    moderators,
    moderatorCountLabel,
    pagination,
    onInviteFieldChange,
    onSendInvite,
    onEditModerator,
    onViewModerator,
    onPreviousPage,
    onNextPage,
    isAccessModalOpen = false,
    accessModerator = null,
    onCloseAccessModal,
    onSaveModeratorAccess,
    isDetailsModalOpen = false,
    detailsModerator = null,
    isLoadingDetails = false,
    onCloseDetailsModal,
  }) => (
    <div className={SETTINGS_PAGE_CLASS} role="region" aria-label={copy.regionLabel}>
      <SettingsHeader copy={copy} />
      <SettingsInviteCard
        copy={copy}
        inviteForm={inviteForm}
        inviteErrors={inviteErrors}
        isSendingInvite={isSendingInvite}
        onInviteFieldChange={onInviteFieldChange}
        onSendInvite={onSendInvite}
      />
      <SettingsModeratorManagement
        copy={copy}
        moderators={moderators}
        moderatorCountLabel={moderatorCountLabel}
        pagination={pagination}
        onEditModerator={onEditModerator}
        onViewModerator={onViewModerator}
        onPreviousPage={onPreviousPage}
        onNextPage={onNextPage}
      />
      {isAccessModalOpen && accessModerator ? (
        <SettingsModeratorAccessModal
          moderator={accessModerator}
          onClose={onCloseAccessModal}
          onSave={onSaveModeratorAccess}
        />
      ) : null}
      {isDetailsModalOpen ? (
        <SettingsModeratorDetailsModal
          copy={copy}
          details={detailsModerator}
          isLoading={isLoadingDetails}
          onClose={onCloseDetailsModal}
        />
      ) : null}
    </div>
  ),
);

SettingsView.displayName = 'SettingsView';

export default SettingsView;
