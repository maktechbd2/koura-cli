import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ACCOUNT_CONTENT } from '../components/account/accountCopy';
import { ACCOUNT_PROFILE_FIELDS } from '../components/account/accountData';
import {
  buildAccountProfileFromUser,
  buildAuthUserFromProfile,
  hasAccountProfileChanges,
} from '../components/account/accountUtils';
import { extractAuthMeUser, normalizeAuthMeUser } from '../services/authMe';
import { API_ENDPOINTS } from '../services/httpEndpoint';
import { httpMethods } from '../services/httpMethods';
import { updateUserProfile } from '../services/userProfile';
import { selectUser, updateUser } from '../store/slices/authSlice';
import { showWarningToast, showSuccessToast } from '../utils/notify';

const EMPTY_PROFILE = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  avatarUrl: null,
  avatarAlt: 'Profile photo',
};

const readAvatarPreview = (file, onLoad) => {
  const reader = new FileReader();

  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onLoad(reader.result);
    }
  };

  reader.readAsDataURL(file);
};

const useAccountSettings = () => {
  const dispatch = useDispatch();
  const authUser = useSelector(selectUser);
  const authUserRef = useRef(authUser);
  const avatarInputRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [savedProfile, setSavedProfile] = useState(EMPTY_PROFILE);
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [avatarFile, setAvatarFile] = useState(null);

  authUserRef.current = authUser;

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
        const fallbackProfile = buildAccountProfileFromUser(authUserRef.current);
        setSavedProfile(fallbackProfile);
        setProfile(fallbackProfile);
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

      const nextProfile = buildAccountProfileFromUser(user);
      setSavedProfile(nextProfile);
      setProfile(nextProfile);
      setAvatarFile(null);
      dispatch(updateUser(user));
      setIsLoading(false);
    };

    loadProfile();

    return () => {
      isActive = false;
    };
  }, [dispatch]);

  const handleProfileChange = useCallback((field) => (event) => {
    if (field === ACCOUNT_PROFILE_FIELDS.EMAIL) {
      return;
    }

    setProfile((currentProfile) => ({
      ...currentProfile,
      [field]: event.target.value,
    }));
  }, []);

  const handleAvatarButtonClick = useCallback(() => {
    avatarInputRef.current?.click();
  }, []);

  const handleAvatarChange = useCallback((event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setAvatarFile(file);
    readAvatarPreview(file, (previewUrl) => {
      setProfile((currentProfile) => ({
        ...currentProfile,
        avatarUrl: previewUrl,
      }));
    });
  }, []);

  const handleSaveProfile = useCallback(
    async (event) => {
      event.preventDefault();

      if (!profile.fullName?.trim()) {
        showWarningToast(ACCOUNT_CONTENT.validation.fullNameRequired);
        return;
      }

      if (!profile.email?.trim()) {
        showWarningToast(ACCOUNT_CONTENT.validation.emailRequired);
        return;
      }

      setIsSaving(true);

      const { user, error } = await updateUserProfile({
        fullName: profile.fullName,
        phone: profile.phone,
        address: profile.address,
        avatarFile,
      });

      setIsSaving(false);

      if (error) {
        showWarningToast(
          error?.data?.message ?? error?.message ?? 'Failed to update profile.',
        );
        return;
      }

      const nextProfile = user
        ? buildAccountProfileFromUser(user)
        : {
            ...profile,
            ...buildAuthUserFromProfile(profile),
            fullName: profile.fullName.trim(),
            avatarUrl: avatarFile ? profile.avatarUrl : profile.avatarUrl,
          };

      if (user) {
        dispatch(updateUser(user));
      } else {
        dispatch(updateUser(buildAuthUserFromProfile(profile)));
      }

      setSavedProfile(nextProfile);
      setProfile(nextProfile);
      setAvatarFile(null);
      showSuccessToast(ACCOUNT_CONTENT.toasts.profileSaved);
    },
    [avatarFile, dispatch, profile],
  );

  const isSaveDisabled = useMemo(
    () =>
      isLoading ||
      isSaving ||
      (!avatarFile && !hasAccountProfileChanges(profile, savedProfile)),
    [avatarFile, isLoading, isSaving, profile, savedProfile],
  );

  return {
    profile,
    avatarInputRef,
    isLoading,
    isSaving,
    loadError,
    isSaveDisabled,
    profileCopy: ACCOUNT_CONTENT.accountSetting,
    handleProfileChange,
    handleAvatarButtonClick,
    handleAvatarChange,
    handleSaveProfile,
    profileFields: ACCOUNT_PROFILE_FIELDS,
  };
};

export default useAccountSettings;
