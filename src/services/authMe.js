import { normalizeUserAccess } from '../utils/adminAccess';

export const extractAuthMeUser = (data) =>
  data?.user ?? data?.data?.user ?? null;

export const normalizeAuthMeUser = (apiUser) => {
  if (!apiUser) {
    return null;
  }

  const fullName = String(apiUser.fullName || apiUser.name || '').trim();
  const role = String(apiUser.role || '').toLowerCase() || 'user';

  return {
    ...apiUser,
    name: fullName,
    fullName,
    email: apiUser.email || '',
    phone: apiUser.phone || '',
    address: apiUser.address || '',
    avatarUrl: apiUser.avatarUrl || null,
    role,
    access: normalizeUserAccess(apiUser.access),
  };
};
