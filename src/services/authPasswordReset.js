import { API_ENDPOINTS } from './httpEndpoint';
import { httpMethods } from './httpMethods';

export const requestPasswordResetOtp = async (email) => {
  const { data, error } = await httpMethods.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
    email,
  });

  return { data, error };
};

export const verifyPasswordResetOtp = async ({ email, otp }) => {
  const { data, error } = await httpMethods.post(API_ENDPOINTS.AUTH.VERIFY_OTP, {
    email,
    otp,
  });

  if (error) {
    return { token: null, data: null, error };
  }

  const token =
    data?.token ??
    data?.resetToken ??
    data?.data?.token ??
    data?.data?.resetToken ??
    null;

  return { token, data, error: null };
};

export const resetPasswordWithToken = async ({
  email,
  token,
  otp,
  password,
  confirmPassword,
}) => {
  const payload = {
    email,
    password,
    confirmPassword,
  };

  if (token) {
    payload.token = token;
    payload.resetToken = token;
  }

  if (otp) {
    payload.otp = otp;
  }

  const { data, error } = await httpMethods.post(
    API_ENDPOINTS.AUTH.RESET_PASSWORD,
    payload,
  );

  return { data, error };
};
