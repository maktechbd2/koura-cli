import { LOGIN_MIN_PASSWORD_LENGTH } from './loginData';

export const FORGOT_PASSWORD_STEPS = {
  EMAIL: 'email',
  OTP: 'otp',
  RESET: 'reset',
};

export const FORGOT_PASSWORD_COPY = {
  email: {
    title: 'Forgot password?',
    subtitle: 'Enter your account email and we will send a one-time code.',
    emailLabel: 'Email Address',
    emailPlaceholder: 'you@example.com',
    submit: 'Send OTP',
    submitting: 'Sending OTP…',
  },
  otp: {
    title: 'Verify OTP',
    subtitle: (email) => `Enter the code we sent to ${email}.`,
    otpLabel: 'OTP Code',
    otpPlaceholder: '6-digit code',
    submit: 'Verify OTP',
    submitting: 'Verifying…',
    resend: 'Resend OTP',
    resending: 'Resending…',
  },
  reset: {
    title: 'Reset password',
    subtitle: 'Choose a new password for your account.',
    passwordLabel: 'New Password',
    passwordPlaceholder: 'Enter a new password',
    confirmPasswordLabel: 'Confirm Password',
    confirmPasswordPlaceholder: 'Re-enter new password',
    submit: 'Reset Password',
    submitting: 'Updating password…',
  },
  backToLogin: 'Back to sign in',
  validation: {
    emailRequired: 'Email is required.',
    emailInvalid: 'Please enter a valid email address.',
    otpRequired: 'OTP is required.',
    otpInvalid: 'Please enter a valid OTP code.',
    passwordRequired: 'Password is required.',
    passwordTooShort: `Password must be at least ${LOGIN_MIN_PASSWORD_LENGTH} characters.`,
    confirmPasswordRequired: 'Please confirm your password.',
    confirmPasswordMismatch: 'Passwords do not match.',
  },
  toasts: {
    otpSent: 'OTP sent to your email.',
    otpVerified: 'OTP verified successfully.',
    passwordReset: 'Password updated. You can sign in now.',
    requestFailed: 'Unable to process your request. Please try again.',
  },
};
