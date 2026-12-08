import {
  SETTINGS_MODERATOR_ACCESS_LABEL_ALIASES,
  SETTINGS_MODERATOR_ACCESS_PERMISSION_OVERVIEW,
  SETTINGS_MODERATOR_ACCESS_PERMISSIONS,
  SETTINGS_MODERATOR_ACCESS_SEED_OVERVIEW_LABEL,
} from './settingsAccessData';

export const getSelectedPermissionIds = (accessLabel) => {
  const permissionId = SETTINGS_MODERATOR_ACCESS_LABEL_ALIASES[accessLabel];
  return permissionId ? [permissionId] : [];
};

export const getAccessLabelFromPermissionIds = (permissionIds = []) => {
  const labels = SETTINGS_MODERATOR_ACCESS_PERMISSIONS.filter((permission) =>
    permissionIds.includes(permission.id),
  ).map((permission) =>
    permission.id === SETTINGS_MODERATOR_ACCESS_PERMISSION_OVERVIEW
      ? SETTINGS_MODERATOR_ACCESS_SEED_OVERVIEW_LABEL
      : permission.label,
  );

  return labels.join(', ');
};

export const getPrimaryAccessLabel = (permissionIds = []) => {
  const matchedPermission = SETTINGS_MODERATOR_ACCESS_PERMISSIONS.find((permission) =>
    permissionIds.includes(permission.id),
  );

  if (!matchedPermission) {
    return '';
  }

  if (matchedPermission.id === SETTINGS_MODERATOR_ACCESS_PERMISSION_OVERVIEW) {
    return SETTINGS_MODERATOR_ACCESS_SEED_OVERVIEW_LABEL;
  }

  return matchedPermission.label;
};

export const buildModeratorAccessDraft = (moderator) => {
  const permissionIds = Array.isArray(moderator?.permissionIds) && moderator.permissionIds.length
    ? [...moderator.permissionIds]
    : getSelectedPermissionIds(moderator?.access);

  return {
    moderatorId: moderator.id,
    permissionIds,
    status: moderator.status,
  };
};

export const togglePermissionId = (permissionIds, permissionId) => {
  if (permissionIds.includes(permissionId)) {
    return permissionIds.filter((id) => id !== permissionId);
  }

  return [...permissionIds, permissionId];
};

export const updateModeratorAccess = (
  moderators,
  { moderatorId, permissionIds, status, accessKeys, moderator: nextModerator },
) =>
  moderators.map((moderator) => {
    if (moderator.id !== moderatorId) {
      return moderator;
    }

    if (nextModerator) {
      return {
        ...moderator,
        ...nextModerator,
      };
    }

    return {
      ...moderator,
      permissionIds: [...permissionIds],
      accessKeys: Array.isArray(accessKeys) ? [...accessKeys] : moderator.accessKeys,
      access: getAccessLabelFromPermissionIds(permissionIds),
      status,
    };
  });
