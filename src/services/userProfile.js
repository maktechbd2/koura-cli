import { extractAuthMeUser, normalizeAuthMeUser } from './authMe';
import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';

export const buildUserProfileFormData = ({
  fullName,
  email,
  phone,
  address,
  avatarFile,
} = {}) => {
  const formData = new FormData();

  if (fullName != null && String(fullName).trim()) {
    formData.append('fullName', String(fullName).trim());
  }

  if (email != null && String(email).trim()) {
    formData.append('email', String(email).trim());
  }

  if (phone != null && String(phone).trim()) {
    formData.append('phone', String(phone).trim());
  }

  if (address != null && String(address).trim()) {
    formData.append('address', String(address).trim());
  }

  if (avatarFile instanceof File) {
    formData.append('avatar', avatarFile);
  }

  return formData;
};

export const updateUserProfile = async (profileFields) => {
  const formData = buildUserProfileFormData(profileFields);
  const { data, error } = await httpMethods.patch(
    API_ENDPOINTS.USERS.UPDATE_PROFILE,
    formData,
  );

  if (error) {
    return { user: null, error };
  }

  const user = normalizeAuthMeUser(extractAuthMeUser(data) ?? data);

  return { user, error: null };
};
