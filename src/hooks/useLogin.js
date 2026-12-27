import { useCallback, useEffect, useState } from 'react';
import { showWarningToast, showSuccessToast } from '../utils/notify';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../config';
import { LOGIN_COPY } from '../components/login/loginCopy';
import { LOGIN_AUTH_MODES } from '../components/login/loginData';

import {
  buildAuthUser,
  isAdminUser,
  resolveLoginRole,
  resolvePostLoginPath,
  validateCreateAccountForm,
  validateLoginForm,
} from '../components/login/loginUtils';
import { API_ENDPOINTS } from '../services/httpEndpoint';
import { httpMethods } from '../services/httpMethods';
import {
  loginSuccess,
  selectIsAuthenticated,
  selectUser,
} from '../store/slices/authSlice';

const extractAuthPayload = (data) => ({
  token: data?.token ?? data?.data?.token ?? data?.accessToken ?? null,
  user: data?.user ?? data?.data?.user ?? null,
});

const useLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authUser = useSelector(selectUser);

  const [authMode, setAuthMode] = useState(LOGIN_AUTH_MODES.LOGIN);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const isDashboardPortal = location.pathname === ROUTES.ADMIN_LOGIN;
  const fromPath = location.state?.from?.pathname;

  useEffect(() => {
    if (isDashboardPortal && authMode !== LOGIN_AUTH_MODES.LOGIN) {
      setAuthMode(LOGIN_AUTH_MODES.LOGIN);
    }
  }, [authMode, isDashboardPortal]);

  useEffect(() => {
    if (!isAuthenticated || !authUser) {
      return;
    }

    if (isDashboardPortal && !isAdminUser(authUser)) {
      return;
    }

    navigate(resolvePostLoginPath(authUser, fromPath), { replace: true });
  }, [authUser, fromPath, isAuthenticated, isDashboardPortal, navigate]);

  const completeAuth = useCallback(
    (user, token, successMessage = LOGIN_COPY.toasts.loginSuccess) => {
      showSuccessToast(successMessage);
      dispatch(loginSuccess({ user, token }));
      navigate(resolvePostLoginPath(user, fromPath), { replace: true });
    },
    [dispatch, fromPath, navigate],
  );

  const handleNameChange = useCallback((event) => {
    setName(event.target.value);
  }, []);

  const handlePhoneChange = useCallback((event) => {
    setPhone(event.target.value);
  }, []);

  const handleAddressChange = useCallback((event) => {
    setAddress(event.target.value);
  }, []);

  const handleEmailChange = useCallback((event) => {
    setEmail(event.target.value);
  }, []);

  const handlePasswordChange = useCallback((event) => {
    setPassword(event.target.value);
  }, []);

  const handleTogglePasswordVisibility = useCallback(() => {
    setShowPassword((currentValue) => !currentValue);
  }, []);

  const handleSwitchToCreateAccount = useCallback(() => {
    setAuthMode(LOGIN_AUTH_MODES.CREATE_ACCOUNT);
    setName('');
    setPhone('');
    setAddress('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setErrors({});
  }, []);

  const handleSwitchToLogin = useCallback(() => {
    setAuthMode(LOGIN_AUTH_MODES.LOGIN);
    setName('');
    setPhone('');
    setAddress('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    setErrors({});
  }, []);

  const submitLogin = useCallback(async () => {
    const validationErrors = validateLoginForm(email, password);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstError = Object.values(validationErrors)[0];
      if (firstError) {
        showWarningToast(firstError);
      }
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      const { data, error } = await httpMethods.post(API_ENDPOINTS.AUTH.LOGIN, {
        email,
        password,
      });

      if (error) {
        const errorMessage =
          error?.data?.message ??
          error?.message ??
          LOGIN_COPY.validation.invalidCredentials;
        setErrors({ form: errorMessage });
        showWarningToast(errorMessage);
        return;
      }

      const { token, user: apiUser } = extractAuthPayload(data);

      if (!token || !apiUser) {
        const errorMessage = LOGIN_COPY.validation.invalidCredentials;
        setErrors({ form: errorMessage });
        showWarningToast(errorMessage);
        return;
      }

      const role = resolveLoginRole(email, apiUser);
      const nextUser = buildAuthUser({
        ...apiUser,
        email,
        name: apiUser.fullName || apiUser.name,
        role,
      });

      if (isDashboardPortal && !isAdminUser(nextUser)) {
        const errorMessage = LOGIN_COPY.validation.dashboardAccessRequired;
        setErrors({ form: errorMessage });
        showWarningToast(errorMessage);
        return;
      }

      completeAuth(nextUser, token);
    } catch (err) {
      const errorMessage = err?.message || LOGIN_COPY.validation.invalidCredentials;
      setErrors({ form: errorMessage });
      showWarningToast(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [completeAuth, email, isDashboardPortal, password]);

  const submitCreateAccount = useCallback(async () => {
    const validationErrors = validateCreateAccountForm({
      name,
      phone,
      address,
      email,
      password,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstError = Object.values(validationErrors)[0];
      if (firstError) {
        showWarningToast(firstError);
      }
      return;
    }

    setErrors({});
    setIsLoading(true);

    const fullName = name.trim();
    const profile = {
      fullName,
      phone: phone.trim(),
      address: address.trim(),
      email: email.trim(),
    };

    try {
      const { data, error } = await httpMethods.post(API_ENDPOINTS.AUTH.REGISTER, {
        fullName: profile.fullName,
        phone: profile.phone,
        address: profile.address,
        email: profile.email,
        password,
      });

      if (error) {
        const errorMessage =
          error?.data?.message ??
          error?.message ??
          LOGIN_COPY.validation.registerFailed;
        setErrors({ form: errorMessage });
        showWarningToast(errorMessage);
        return;
      }

      const { token, user: apiUser } = extractAuthPayload(data);

      if (!token || !apiUser) {
        const errorMessage = LOGIN_COPY.validation.registerFailed;
        setErrors({ form: errorMessage });
        showWarningToast(errorMessage);
        return;
      }

      completeAuth(
        buildAuthUser({
          ...apiUser,
          email: profile.email,
          phone: profile.phone,
          address: profile.address,
          role: resolveLoginRole(profile.email, apiUser),
          name: apiUser.fullName || profile.fullName || apiUser.name,
        }),
        token,
        LOGIN_COPY.toasts.registerSuccess,
      );
    } catch (err) {
      const errorMessage = err?.message || LOGIN_COPY.validation.registerFailed;
      setErrors({ form: errorMessage });
      showWarningToast(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [address, completeAuth, email, name, password, phone]);

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();

      if (authMode === LOGIN_AUTH_MODES.CREATE_ACCOUNT) {
        await submitCreateAccount();
        return;
      }

      await submitLogin();
    },
    [authMode, submitCreateAccount, submitLogin],
  );

  return {
    copy: LOGIN_COPY,
    isDashboardPortal,
    authMode,
    name,
    phone,
    address,
    email,
    password,
    showPassword,
    errors,
    isLoading,
    onNameChange: handleNameChange,
    onPhoneChange: handlePhoneChange,
    onAddressChange: handleAddressChange,
    onEmailChange: handleEmailChange,
    onPasswordChange: handlePasswordChange,
    onTogglePasswordVisibility: handleTogglePasswordVisibility,
    onSwitchToCreateAccount: handleSwitchToCreateAccount,
    onSwitchToLogin: handleSwitchToLogin,
    onSubmit: handleSubmit,
  };
};

export default useLogin;
