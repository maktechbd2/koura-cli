import {
  requestPasswordResetOtp,
  resetPasswordWithToken,
  verifyPasswordResetOtp,
} from '../authPasswordReset';
import { API_ENDPOINTS } from '../httpEndpoint';
import { httpMethods } from '../httpMethods';

jest.mock('../httpMethods', () => ({
  httpMethods: {
    post: jest.fn(),
  },
}));

describe('authPasswordReset service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('requests a forgot-password OTP for an email', async () => {
    httpMethods.post.mockResolvedValue({
      data: { success: true, message: 'OTP sent to your email' },
      error: null,
    });

    const result = await requestPasswordResetOtp('user@test.com');

    expect(httpMethods.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
      email: 'user@test.com',
    });
    expect(result.data.message).toBe('OTP sent to your email');
  });

  it('extracts a reset token from verify-otp response', async () => {
    httpMethods.post.mockResolvedValue({
      data: { success: true, resetToken: 'reset-123' },
      error: null,
    });

    const result = await verifyPasswordResetOtp({
      email: 'user@test.com',
      otp: '476042',
    });

    expect(httpMethods.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.VERIFY_OTP, {
      email: 'user@test.com',
      otp: '476042',
    });
    expect(result.token).toBe('reset-123');
  });

  it('posts reset-password with token aliases and password fields', async () => {
    httpMethods.post.mockResolvedValue({
      data: { success: true, message: 'Password updated' },
      error: null,
    });

    await resetPasswordWithToken({
      email: 'user@test.com',
      token: 'reset-123',
      otp: '476042',
      password: 'NewPass123',
      confirmPassword: 'NewPass123',
    });

    expect(httpMethods.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
      email: 'user@test.com',
      password: 'NewPass123',
      confirmPassword: 'NewPass123',
      token: 'reset-123',
      resetToken: 'reset-123',
      otp: '476042',
    });
  });
});
