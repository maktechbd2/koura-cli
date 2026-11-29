import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { PROFILE_COPY } from '../components/admin/profile/profileCopy';
import {
  hasProfileErrors,
  validateProfileAccount,
  validateProfilePassword,
} from '../components/admin/profile/profileUtils';
import { extractAuthMeUser, normalizeAuthMeUser } from '../services/authMe';
import { API_ENDPOINTS } from '../services/httpEndpoint';
import { httpMethods } from '../services/httpMethods';
import { updateUser } from '../store/slices/authSlice';

const EMPTY_ACCOUNT_ERRORS = { name: '', email: '' };
const EMPTY_PASSWORD_ERRORS = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};
const DEFAULT_PASSWORD_VISIBILITY = {
  currentPassword: false,
  newPassword: false,
  confirmPassword: false,
};

const useAdminProfile = () => {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [displayEmail, setDisplayEmail] = useState('');
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accountErrors, setAccountErrors] = useState(EMPTY_ACCOUNT_ERRORS);
  const [passwordErrors, setPasswordErrors] = useState(EMPTY_PASSWORD_ERRORS);
  const [passwordVisibility, setPasswordVisibility] = useState(
    DEFAULT_PASSWORD_VISIBILITY,
  );

  useEffect(() => {
    let isActive = true;

    const loadProfile = async () => {
      setIsLoading(true);
      setLoadError('');

      const { data, error } = await httpMethods.get(API_ENDPOINTS.AUTH.ME);

      if (!isActive) {
        return;
      }

      if (error) {
        setLoadError(
          error?.data?.message ?? error?.message ?? 'Failed to load profile.',
        );
        setIsLoading(false);
        return;
      }

      const user = normalizeAuthMeUser(extractAuthMeUser(data));

      if (!user) {
        setLoadError('Failed to load profile.');
        setIsLoading(false);
        return;
      }

      setDisplayName(user.name);
      setDisplayEmail(user.email);
      setName(user.name);
      setEmail(user.email);
      setAvatarPreviewUrl(user.avatarUrl || '');
      dispatch(updateUser(user));
      setIsLoading(false);
    };

    loadProfile();

    return () => {
      isActive = false;
    };
  }, [dispatch]);

  const handleNameChange = useCallback((event) => {
    setName(event.target.value);
    setAccountErrors((current) => ({ ...current, name: '' }));
  }, []);

  const handleEmailChange = useCallback((event) => {
    setEmail(event.target.value);
    setAccountErrors((current) => ({ ...current, email: '' }));
  }, []);

  const handleCurrentPasswordChange = useCallback((event) => {
    setCurrentPassword(event.target.value);
    setPasswordErrors((current) => ({ ...current, currentPassword: '' }));
  }, []);

  const handleNewPasswordChange = useCallback((event) => {
    setNewPassword(event.target.value);
    setPasswordErrors((current) => ({ ...current, newPassword: '' }));
  }, []);

  const handleConfirmPasswordChange = useCallback((event) => {
    setConfirmPassword(event.target.value);
    setPasswordErrors((current) => ({ ...current, confirmPassword: '' }));
  }, []);

  const handleTogglePasswordVisibility = useCallback((fieldKey) => {
    setPasswordVisibility((current) => ({
      ...current,
      [fieldKey]: !current[fieldKey],
    }));
  }, []);

  const handleAvatarChange = useCallback((event) => {
    const [file] = event.target.files || [];
    if (!file) {
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setAvatarPreviewUrl((previousUrl) => {
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
      }
      return objectUrl;
    });
  }, []);

  const handleUpdateProfile = useCallback(
    (event) => {
      event.preventDefault();
      const nextErrors = validateProfileAccount({ name, email }, PROFILE_COPY);
      setAccountErrors(nextErrors);

      if (hasProfileErrors(nextErrors)) {
        return;
      }

      const nextName = name.trim();
      const nextEmail = email.trim();
      setName(nextName);
      setEmail(nextEmail);
      setDisplayName(nextName);
      setDisplayEmail(nextEmail);
      dispatch(
        updateUser({
          name: nextName,
          fullName: nextName,
          email: nextEmail,
        }),
      );
      toast.success(PROFILE_COPY.toasts.profileUpdated);
    },
    [dispatch, email, name],
  );

  const handleChangePassword = useCallback(
    (event) => {
      event.preventDefault();
      const nextErrors = validateProfilePassword(
        { currentPassword, newPassword, confirmPassword },
        PROFILE_COPY,
      );
      setPasswordErrors(nextErrors);

      if (hasProfileErrors(nextErrors)) {
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordVisibility(DEFAULT_PASSWORD_VISIBILITY);
      toast.success(PROFILE_COPY.toasts.passwordChanged);
    },
    [confirmPassword, currentPassword, newPassword],
  );

  return {
    copy: PROFILE_COPY,
    seo: PROFILE_COPY.seo,
    isLoading,
    loadError,
    displayName,
    displayEmail,
    avatarPreviewUrl,
    name,
    email,
    currentPassword,
    newPassword,
    confirmPassword,
    accountErrors,
    passwordErrors,
    passwordVisibility,
    onNameChange: handleNameChange,
    onEmailChange: handleEmailChange,
    onCurrentPasswordChange: handleCurrentPasswordChange,
    onNewPasswordChange: handleNewPasswordChange,
    onConfirmPasswordChange: handleConfirmPasswordChange,
    onTogglePasswordVisibility: handleTogglePasswordVisibility,
    onAvatarChange: handleAvatarChange,
    onUpdateProfile: handleUpdateProfile,
    onChangePassword: handleChangePassword,
  };
};

export default useAdminProfile;
