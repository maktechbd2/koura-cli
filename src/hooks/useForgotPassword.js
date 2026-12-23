import { useCallback, useState } from 'react';
import {
  FORGOT_PASSWORD_COPY,
  FORGOT_PASSWORD_STEPS,
} from '../components/login/forgotPasswordCopy';
import { LOGIN_EMAIL_REGEX, LOGIN_MIN_PASSWORD_LENGTH } from '../components/login/loginData';
import {
  requestPasswordResetOtp,
  resetPasswordWithToken,
  verifyPasswordResetOtp,
} from '../services/authPasswordReset';
import { showWarningToast, showSuccessToast } from '../utils/notify';

const getErrorMessage = (error, fallback) =>
  error?.data?.message ?? error?.message ?? fallback;

const useForgotPassword = ({ onBackToLogin, onCompleted } = {}) => {
  const [step, setStep] = useState(FORGOT_PASSWORD_STEPS.EMAIL);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const resetFlowState = useCallback(() => {
    setStep(FORGOT_PASSWORD_STEPS.EMAIL);
    setEmail('');
    setOtp('');
    setPassword('');
    setConfirmPassword('');
    setResetToken('');
    setShowPassword(false);
    setErrors({});
    setIsLoading(false);
    setIsResending(false);
  }, []);

  const handleBackToLogin = useCallback(() => {
    resetFlowState();
    onBackToLogin?.();
  }, [onBackToLogin, resetFlowState]);

  const handleEmailChange = useCallback((event) => {
    setEmail(event.target.value);
    setErrors((current) => ({ ...current, email: '', form: '' }));
  }, []);

  const handleOtpChange = useCallback((event) => {
    setOtp(event.target.value.replace(/\D/g, '').slice(0, 8));
    setErrors((current) => ({ ...current, otp: '', form: '' }));
  }, []);

  const handlePasswordChange = useCallback((event) => {
    setPassword(event.target.value);
    setErrors((current) => ({ ...current, password: '', form: '' }));
  }, []);

  const handleConfirmPasswordChange = useCallback((event) => {
    setConfirmPassword(event.target.value);
    setErrors((current) => ({ ...current, confirmPassword: '', form: '' }));
  }, []);

  const handleTogglePasswordVisibility = useCallback(() => {
    setShowPassword((current) => !current);
  }, []);

  const sendOtp = useCallback(async () => {
    const trimmedEmail = email.trim();
    const nextErrors = {};

    if (!trimmedEmail) {
      nextErrors.email = FORGOT_PASSWORD_COPY.validation.emailRequired;
    } else if (!LOGIN_EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = FORGOT_PASSWORD_COPY.validation.emailInvalid;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showWarningToast(Object.values(nextErrors)[0]);
      return false;
    }

    setErrors({});
    setIsLoading(true);

    const { data, error } = await requestPasswordResetOtp(trimmedEmail);
    setIsLoading(false);

    if (error) {
      const message = getErrorMessage(error, FORGOT_PASSWORD_COPY.toasts.requestFailed);
      setErrors({ form: message });
      showWarningToast(message);
      return false;
    }

    setEmail(trimmedEmail);
    setStep(FORGOT_PASSWORD_STEPS.OTP);
    showSuccessToast(data?.message || FORGOT_PASSWORD_COPY.toasts.otpSent);
    return true;
  }, [email]);

  const handleResendOtp = useCallback(async () => {
    if (!email.trim()) {
      return;
    }

    setIsResending(true);
    const { data, error } = await requestPasswordResetOtp(email.trim());
    setIsResending(false);

    if (error) {
      showWarningToast(getErrorMessage(error, FORGOT_PASSWORD_COPY.toasts.requestFailed));
      return;
    }

    showSuccessToast(data?.message || FORGOT_PASSWORD_COPY.toasts.otpSent);
  }, [email]);

  const verifyOtp = useCallback(async () => {
    const trimmedOtp = otp.trim();
    const nextErrors = {};

    if (!trimmedOtp) {
      nextErrors.otp = FORGOT_PASSWORD_COPY.validation.otpRequired;
    } else if (trimmedOtp.length < 4) {
      nextErrors.otp = FORGOT_PASSWORD_COPY.validation.otpInvalid;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showWarningToast(Object.values(nextErrors)[0]);
      return false;
    }

    setErrors({});
    setIsLoading(true);

    const { token, data, error } = await verifyPasswordResetOtp({
      email: email.trim(),
      otp: trimmedOtp,
    });
    setIsLoading(false);

    if (error) {
      const message = getErrorMessage(error, FORGOT_PASSWORD_COPY.toasts.requestFailed);
      setErrors({ form: message });
      showWarningToast(message);
      return false;
    }

    setResetToken(token || '');
    setStep(FORGOT_PASSWORD_STEPS.RESET);
    showSuccessToast(data?.message || FORGOT_PASSWORD_COPY.toasts.otpVerified);
    return true;
  }, [email, otp]);

  const submitNewPassword = useCallback(async () => {
    const nextErrors = {};

    if (!password) {
      nextErrors.password = FORGOT_PASSWORD_COPY.validation.passwordRequired;
    } else if (password.length < LOGIN_MIN_PASSWORD_LENGTH) {
      nextErrors.password = FORGOT_PASSWORD_COPY.validation.passwordTooShort;
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = FORGOT_PASSWORD_COPY.validation.confirmPasswordRequired;
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = FORGOT_PASSWORD_COPY.validation.confirmPasswordMismatch;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showWarningToast(Object.values(nextErrors)[0]);
      return false;
    }

    setErrors({});
    setIsLoading(true);

    const { data, error } = await resetPasswordWithToken({
      email: email.trim(),
      token: resetToken,
      otp: otp.trim(),
      password,
      confirmPassword,
    });
    setIsLoading(false);

    if (error) {
      const message = getErrorMessage(error, FORGOT_PASSWORD_COPY.toasts.requestFailed);
      setErrors({ form: message });
      showWarningToast(message);
      return false;
    }

    showSuccessToast(data?.message || FORGOT_PASSWORD_COPY.toasts.passwordReset);
    resetFlowState();
    onCompleted?.();
    return true;
  }, [confirmPassword, email, onCompleted, otp, password, resetFlowState, resetToken]);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();

      if (step === FORGOT_PASSWORD_STEPS.EMAIL) {
        await sendOtp();
        return;
      }

      if (step === FORGOT_PASSWORD_STEPS.OTP) {
        await verifyOtp();
        return;
      }

      await submitNewPassword();
    },
    [sendOtp, step, submitNewPassword, verifyOtp],
  );

  return {
    copy: FORGOT_PASSWORD_COPY,
    step,
    email,
    otp,
    password,
    confirmPassword,
    showPassword,
    errors,
    isLoading,
    isResending,
    onEmailChange: handleEmailChange,
    onOtpChange: handleOtpChange,
    onPasswordChange: handlePasswordChange,
    onConfirmPasswordChange: handleConfirmPasswordChange,
    onTogglePasswordVisibility: handleTogglePasswordVisibility,
    onResendOtp: handleResendOtp,
    onBackToLogin: handleBackToLogin,
    onSubmit: handleSubmit,
  };
};

export default useForgotPassword;
