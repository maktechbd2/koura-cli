import { memo } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { SETTINGS_COPY } from './settingsCopy';
import {
  SETTINGS_MODERATOR_ACCESS_BODY_CLASS,
  SETTINGS_MODERATOR_ACCESS_CLOSE_CLASS,
  SETTINGS_MODERATOR_ACCESS_CLOSE_ICON_SIZE_PX,
  SETTINGS_MODERATOR_ACCESS_DIALOG_CLASS,
  SETTINGS_MODERATOR_ACCESS_HEADER_CLASS,
  SETTINGS_MODERATOR_ACCESS_OVERLAY_CLASS,
  SETTINGS_MODERATOR_ACCESS_TITLE_CLASS,
} from './settingsAccessData';
import { SettingsModeratorStatusBadge } from './SettingsModeratorStatusBadge';

const DetailsRow = ({ label, children }) => (
  <div className="flex flex-col gap-1 border-b border-[#f1f3f5] py-3 last:border-b-0">
    <span className="text-xs font-medium uppercase tracking-[0.04em] text-[#9aa3af]">{label}</span>
    <div className="text-sm leading-5 text-[#202838] break-words">{children}</div>
  </div>
);

const SettingsModeratorDetailsModal = memo(
  ({
    copy = SETTINGS_COPY,
    details,
    isLoading = false,
    onClose,
  }) => {
    const handleOverlayClick = (event) => {
      if (event.target === event.currentTarget) {
        onClose();
      }
    };

    const accessLabels = details?.access || '—';
    const createdLabel = details?.createdAt
      ? new Date(details.createdAt).toLocaleString()
      : '—';

    return createPortal(
      <div
        className={SETTINGS_MODERATOR_ACCESS_OVERLAY_CLASS}
        onClick={handleOverlayClick}
        role="presentation"
        data-testid="settings-moderator-details-overlay"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.moderators.details.regionLabel}
          className={SETTINGS_MODERATOR_ACCESS_DIALOG_CLASS}
        >
          <div className={SETTINGS_MODERATOR_ACCESS_HEADER_CLASS}>
            <h2 className={SETTINGS_MODERATOR_ACCESS_TITLE_CLASS}>
              {copy.moderators.details.title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.moderators.details.closeLabel}
              className={SETTINGS_MODERATOR_ACCESS_CLOSE_CLASS}
            >
              <X size={SETTINGS_MODERATOR_ACCESS_CLOSE_ICON_SIZE_PX} aria-hidden="true" />
            </button>
          </div>

          <div className={SETTINGS_MODERATOR_ACCESS_BODY_CLASS}>
            {isLoading ? (
              <p className="py-6 text-center text-sm text-[#6b7280]">
                {copy.moderators.details.loadingLabel}
              </p>
            ) : details ? (
              <>
                <DetailsRow label={copy.moderators.details.fields.name}>
                  {details.name || '—'}
                </DetailsRow>
                <DetailsRow label={copy.moderators.details.fields.email}>
                  {details.email || '—'}
                </DetailsRow>
                <DetailsRow label={copy.moderators.details.fields.phone}>
                  {details.phone || '—'}
                </DetailsRow>
                <DetailsRow label={copy.moderators.details.fields.address}>
                  {details.address || copy.moderators.details.emptyAddress}
                </DetailsRow>
                <DetailsRow label={copy.moderators.details.fields.role}>
                  {details.role || 'MODERATOR'}
                </DetailsRow>
                <DetailsRow label={copy.moderators.details.fields.status}>
                  <SettingsModeratorStatusBadge status={details.status} copy={copy} />
                </DetailsRow>
                <DetailsRow label={copy.moderators.details.fields.access}>
                  {accessLabels}
                </DetailsRow>
                <DetailsRow label={copy.moderators.details.fields.createdAt}>
                  {createdLabel}
                </DetailsRow>
              </>
            ) : null}
          </div>
        </div>
      </div>,
      document.body,
    );
  },
);

SettingsModeratorDetailsModal.displayName = 'SettingsModeratorDetailsModal';

export default SettingsModeratorDetailsModal;
