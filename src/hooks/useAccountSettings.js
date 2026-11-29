import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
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
import { selectUser, updateUser } from '../store/slices/authSlice';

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
  const [loadError, setLoadError] = useState('');
  const [savedProfile, setSavedProfile] = useState(EMPTY_PROFILE);
  const [profile, setProfile] = useState(EMPTY_PROFILE);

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
      dispatch(updateUser(user));
      setIsLoading(false);
    };

    loadProfile();

    return () => {
      isActive = false;
    };
  }, [dispatch]);


  const handleProfileChange = useCallback((field) => (event) => {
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

    readAvatarPreview(file, (previewUrl) => {
      setProfile((currentProfile) => ({
        ...currentProfile,
        avatarUrl: previewUrl,
      }));
    });
  }, []);

  const handleSaveProfile = useCallback(
    (event) => {
      event.preventDefault();

      if (!profile.fullName?.trim()) {
        toast.error(ACCOUNT_CONTENT.validation.fullNameRequired);
        return;
      }

      if (!profile.email?.trim()) {
        toast.error(ACCOUNT_CONTENT.validation.emailRequired);
        return;
      }

      const nextUser = buildAuthUserFromProfile(profile);
      dispatch(updateUser(nextUser));
      setSavedProfile(profile);
      toast.success(ACCOUNT_CONTENT.toasts.profileSaved);
    },
    [dispatch, profile],
  );

  const isSaveDisabled = useMemo(
    () => isLoading || !hasAccountProfileChanges(profile, savedProfile),
    [isLoading, profile, savedProfile],
  );

  return {
    profile,
    avatarInputRef,
    isLoading,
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
