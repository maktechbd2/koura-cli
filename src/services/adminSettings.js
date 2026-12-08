import {
  SETTINGS_MODERATOR_ACCESS_PERMISSION_ADS,
  SETTINGS_MODERATOR_ACCESS_PERMISSION_BLOG,
  SETTINGS_MODERATOR_ACCESS_PERMISSION_BOOKINGS,
  SETTINGS_MODERATOR_ACCESS_PERMISSION_CATEGORIES,
  SETTINGS_MODERATOR_ACCESS_PERMISSION_CUSTOMERS,
  SETTINGS_MODERATOR_ACCESS_PERMISSION_MESSAGE,
  SETTINGS_MODERATOR_ACCESS_PERMISSION_OVERVIEW,
  SETTINGS_MODERATOR_ACCESS_PERMISSION_REVIEWS,
  SETTINGS_MODERATOR_ACCESS_PERMISSION_SERVICES,
  SETTINGS_MODERATOR_STATUS_ACTIVE,
  SETTINGS_MODERATOR_STATUS_DISABLED,
} from '../components/admin/settings/settingsAccessData';
import { getAccessLabelFromPermissionIds } from '../components/admin/settings/settingsAccessUtils';
import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';

/** Canonical API access enum values for moderators. */
export const SETTINGS_MODERATOR_API_ACCESS = [
  'OVERVIEW',
  'BOOKINGS',
  'CUSTOMERS',
  'SERVICES',
  'CATEGORIES',
  'REVIEWS',
  'BLOG_POST',
  'ADS',
  'SUPPORT',
];

const API_ACCESS_KEY_TO_PERMISSION_ID = {
  OVERVIEW: SETTINGS_MODERATOR_ACCESS_PERMISSION_OVERVIEW,
  BOOKINGS: SETTINGS_MODERATOR_ACCESS_PERMISSION_BOOKINGS,
  CUSTOMERS: SETTINGS_MODERATOR_ACCESS_PERMISSION_CUSTOMERS,
  SERVICES: SETTINGS_MODERATOR_ACCESS_PERMISSION_SERVICES,
  CATEGORIES: SETTINGS_MODERATOR_ACCESS_PERMISSION_CATEGORIES,
  REVIEWS: SETTINGS_MODERATOR_ACCESS_PERMISSION_REVIEWS,
  BLOG_POST: SETTINGS_MODERATOR_ACCESS_PERMISSION_BLOG,
  ADS: SETTINGS_MODERATOR_ACCESS_PERMISSION_ADS,
  SUPPORT: SETTINGS_MODERATOR_ACCESS_PERMISSION_MESSAGE,
  // Legacy aliases still accepted from older payloads.
  OVERVIEW_ANALYTICS: SETTINGS_MODERATOR_ACCESS_PERMISSION_OVERVIEW,
  CATEGORIES_MANAGEMENT: SETTINGS_MODERATOR_ACCESS_PERMISSION_CATEGORIES,
  BLOG: SETTINGS_MODERATOR_ACCESS_PERMISSION_BLOG,
  ADS_MANAGEMENT: SETTINGS_MODERATOR_ACCESS_PERMISSION_ADS,
  MESSAGE: SETTINGS_MODERATOR_ACCESS_PERMISSION_MESSAGE,
};

const PERMISSION_ID_TO_API_ACCESS_KEY = {
  [SETTINGS_MODERATOR_ACCESS_PERMISSION_OVERVIEW]: 'OVERVIEW',
  [SETTINGS_MODERATOR_ACCESS_PERMISSION_BOOKINGS]: 'BOOKINGS',
  [SETTINGS_MODERATOR_ACCESS_PERMISSION_CUSTOMERS]: 'CUSTOMERS',
  [SETTINGS_MODERATOR_ACCESS_PERMISSION_SERVICES]: 'SERVICES',
  [SETTINGS_MODERATOR_ACCESS_PERMISSION_CATEGORIES]: 'CATEGORIES',
  [SETTINGS_MODERATOR_ACCESS_PERMISSION_REVIEWS]: 'REVIEWS',
  [SETTINGS_MODERATOR_ACCESS_PERMISSION_BLOG]: 'BLOG_POST',
  [SETTINGS_MODERATOR_ACCESS_PERMISSION_ADS]: 'ADS',
  [SETTINGS_MODERATOR_ACCESS_PERMISSION_MESSAGE]: 'SUPPORT',
};

export const mapApiAccessKeyToPermissionId = (key) => {
  const normalized = String(key || '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_');

  return API_ACCESS_KEY_TO_PERMISSION_ID[normalized] || null;
};

export const mapApiAccessToPermissionIds = (access) => {
  if (!Array.isArray(access)) {
    return [];
  }

  return access
    .map(mapApiAccessKeyToPermissionId)
    .filter(Boolean)
    .filter((id, index, list) => list.indexOf(id) === index);
};

export const mapApiModeratorStatus = (status) => {
  const normalized = String(status || '').toUpperCase();
  return normalized === 'ACTIVE'
    ? SETTINGS_MODERATOR_STATUS_ACTIVE
    : SETTINGS_MODERATOR_STATUS_DISABLED;
};

export const mapStatusIdToApiModeratorStatus = (statusId) => {
  const normalized = String(statusId || '').toLowerCase();
  return normalized === SETTINGS_MODERATOR_STATUS_ACTIVE ? 'ACTIVE' : 'DISABLED';
};

export const mapPermissionIdsToApiAccess = (permissionIds = []) =>
  permissionIds
    .map((permissionId) => PERMISSION_ID_TO_API_ACCESS_KEY[permissionId])
    .filter(Boolean)
    .filter((key, index, list) => list.indexOf(key) === index);

export const mapApiModeratorToUi = (moderator) => {
  if (!moderator) {
    return null;
  }

  const permissionIds = mapApiAccessToPermissionIds(moderator.access);

  return {
    id: moderator.id,
    name: String(moderator.fullName || moderator.name || '').trim(),
    phone: moderator.phone || '',
    email: moderator.email || '',
    address: moderator.address || '',
    avatarUrl: moderator.avatarUrl || null,
    role: moderator.role || '',
    status: mapApiModeratorStatus(moderator.status),
    accessKeys: Array.isArray(moderator.access) ? [...moderator.access] : [],
    permissionIds,
    access: getAccessLabelFromPermissionIds(permissionIds),
    createdAt: moderator.createdAt || null,
  };
};

export const fetchAdminModerators = async ({ page = 1, limit = 20 } = {}) => {
  const { data, error } = await httpMethods.get(API_ENDPOINTS.SETTINGS.MODERATORS, {
    params: { page, limit },
  });

  if (error) {
    return { moderators: [], total: 0, page, limit, error };
  }

  const moderators = (Array.isArray(data?.moderators) ? data.moderators : [])
    .map(mapApiModeratorToUi)
    .filter(Boolean);

  return {
    moderators,
    total: Number(data?.total) || moderators.length,
    page: Number(data?.page) || page,
    limit: Number(data?.limit) || limit,
    error: null,
  };
};

export const fetchAdminModeratorById = async (moderatorId) => {
  if (!moderatorId) {
    return { moderator: null, error: { message: 'Missing moderator id' } };
  }

  const { data, error } = await httpMethods.get(
    API_ENDPOINTS.SETTINGS.MODERATOR_BY_ID(moderatorId),
  );

  if (error) {
    return { moderator: null, error };
  }

  return {
    moderator: mapApiModeratorToUi(data?.moderator ?? null),
    error: null,
  };
};

export const inviteAdminModerator = async ({
  fullName,
  email,
  phone,
  password,
} = {}) => {
  const { data, error } = await httpMethods.post(API_ENDPOINTS.SETTINGS.MODERATORS, {
    fullName: String(fullName || '').trim(),
    email: String(email || '').trim(),
    phone: String(phone || '').trim(),
    password: String(password || ''),
  });

  if (error) {
    return { moderator: null, message: null, error };
  }

  return {
    moderator: mapApiModeratorToUi(data?.moderator ?? null),
    message: data?.message || null,
    error: null,
  };
};

export const updateAdminModeratorAccess = async (
  moderatorId,
  { permissionIds = [], status } = {},
) => {
  if (!moderatorId) {
    return { moderator: null, error: { message: 'Missing moderator id' } };
  }

  const payload = {
    access: mapPermissionIdsToApiAccess(permissionIds),
    status: mapStatusIdToApiModeratorStatus(status),
  };

  const { data, error } = await httpMethods.patch(
    API_ENDPOINTS.SETTINGS.MODERATOR_BY_ID(moderatorId),
    payload,
  );

  if (error) {
    return { moderator: null, error };
  }

  const moderator =
    mapApiModeratorToUi(data?.moderator ?? null) ||
    mapApiModeratorToUi({
      id: moderatorId,
      access: payload.access,
      status: payload.status,
    });

  return { moderator, error: null };
};
