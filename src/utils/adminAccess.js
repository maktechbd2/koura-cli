import { ROUTES } from '../config';
import { USER_ROLES } from '../components/login/loginData';
import { SIDEBAR_NAV_GROUPS } from '../components/layout/admin/adminSidebar/sidebarNav';

export const normalizeUserAccess = (access) => {
  if (!Array.isArray(access)) {
    return [];
  }

  return access
    .map((key) =>
      String(key || '')
        .trim()
        .toUpperCase()
        .replace(/[\s-]+/g, '_'),
    )
    .filter(Boolean)
    .filter((key, index, list) => list.indexOf(key) === index);
};

export const isModeratorUser = (user) =>
  String(user?.role || '').toLowerCase() === USER_ROLES.MODERATOR;

export const isFullAdminUser = (user) => {
  if (!user) {
    return false;
  }

  const role = String(user.role || '').toLowerCase();
  if (role === USER_ROLES.ADMIN) {
    return true;
  }

  if (role === USER_ROLES.USER || role === USER_ROLES.MODERATOR) {
    return false;
  }

  return /admin/i.test(user.email || '');
};

export const getUserAccessKeys = (user) => normalizeUserAccess(user?.access);

export const canModeratorSeeNavItem = (item, accessKeys) => {
  if (item?.alwaysVisible) {
    return true;
  }

  if (item?.adminOnly) {
    return false;
  }

  if (!item?.accessKey) {
    return false;
  }

  return accessKeys.includes(item.accessKey);
};

export const filterSidebarNavGroupsForUser = (groups = SIDEBAR_NAV_GROUPS, user) => {
  if (!isModeratorUser(user)) {
    return groups;
  }

  const accessKeys = getUserAccessKeys(user);

  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => canModeratorSeeNavItem(item, accessKeys)),
    }))
    .filter((group) => group.items.length > 0);
};

export const getDefaultAdminPathForUser = (user) => {
  if (!isModeratorUser(user)) {
    return ROUTES.ADMIN_DASHBOARD;
  }

  const accessKeys = getUserAccessKeys(user);
  const allowedItems = SIDEBAR_NAV_GROUPS.flatMap((group) => group.items).filter((item) =>
    canModeratorSeeNavItem(item, accessKeys),
  );

  const overviewItem = allowedItems.find((item) => item.accessKey === 'OVERVIEW');
  if (overviewItem?.path) {
    return overviewItem.path;
  }

  const firstLinkedItem = allowedItems.find((item) => item.path);
  return firstLinkedItem?.path || ROUTES.ADMIN_PROFILE;
};

export const canAccessAdminPath = (user, pathname = '') => {
  if (!user) {
    return false;
  }

  if (!isModeratorUser(user)) {
    return true;
  }

  if (pathname === ROUTES.ADMIN || pathname === `${ROUTES.ADMIN}/`) {
    return true;
  }

  const accessKeys = getUserAccessKeys(user);
  const matchedItem = SIDEBAR_NAV_GROUPS.flatMap((group) => group.items).find((item) => {
    if (!item.path) {
      return false;
    }

    return pathname === item.path || pathname.startsWith(`${item.path}/`);
  });

  if (!matchedItem) {
    return false;
  }

  return canModeratorSeeNavItem(matchedItem, accessKeys);
};
