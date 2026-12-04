import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';

export const changePassword = async ({
  currentPassword,
  newPassword,
  confirmPassword,
}) => {
  const { data, error } = await httpMethods.post(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, {
    currentPassword,
    newPassword,
    confirmPassword,
  });

  return { data, error };
};
