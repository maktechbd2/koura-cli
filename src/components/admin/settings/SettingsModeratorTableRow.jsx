import { memo } from 'react';
import { SETTINGS_COPY } from './settingsCopy';
import {
  SETTINGS_MODERATORS_ACCESS_CELL_CLASS,
  SETTINGS_MODERATORS_ACCESS_TEXT_CLASS,
  SETTINGS_MODERATORS_ACTION_CELL_CLASS,
  SETTINGS_MODERATORS_EMAIL_CELL_CLASS,
  SETTINGS_MODERATORS_NAME_CELL_CLASS,
  SETTINGS_MODERATORS_PHONE_CELL_CLASS,
  SETTINGS_MODERATORS_STATUS_CELL_CLASS,
  SETTINGS_MODERATORS_TABLE_ROW_CLASS,
} from './settingsData';
import { formatModeratorAccessPreview } from './settingsUtils';
import {
  SettingsModeratorActions,
  SettingsModeratorStatusBadge,
} from './SettingsModeratorStatusBadge';

const SettingsModeratorTableRow = memo(
  ({ moderator, copy = SETTINGS_COPY, onEditModerator, onViewModerator }) => {
    const accessPreview = formatModeratorAccessPreview(moderator.access);

    return (
      <tr className={SETTINGS_MODERATORS_TABLE_ROW_CLASS}>
        <td className={SETTINGS_MODERATORS_NAME_CELL_CLASS}>{moderator.name}</td>
        <td className={SETTINGS_MODERATORS_PHONE_CELL_CLASS}>{moderator.phone}</td>
        <td className={`${SETTINGS_MODERATORS_EMAIL_CELL_CLASS} max-w-0`}>
          <span className="block truncate" title={moderator.email}>
            {moderator.email}
          </span>
        </td>
        <td className={SETTINGS_MODERATORS_ACCESS_CELL_CLASS}>
          <span className={SETTINGS_MODERATORS_ACCESS_TEXT_CLASS} title={accessPreview.full}>
            {accessPreview.preview}
          </span>
        </td>
        <td className={SETTINGS_MODERATORS_STATUS_CELL_CLASS}>
          <SettingsModeratorStatusBadge status={moderator.status} copy={copy} />
        </td>
        <td className={SETTINGS_MODERATORS_ACTION_CELL_CLASS}>
          <SettingsModeratorActions
            moderator={moderator}
            copy={copy}
            onEditModerator={onEditModerator}
            onViewModerator={onViewModerator}
          />
        </td>
      </tr>
    );
  },
);

SettingsModeratorTableRow.displayName = 'SettingsModeratorTableRow';

export default SettingsModeratorTableRow;
