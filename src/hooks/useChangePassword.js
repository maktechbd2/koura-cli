import { useCallback, useMemo, useState } from 'react';
import { ACCOUNT_CONTENT } from '../components/account/accountCopy';
import {
  ACCOUNT_MIN_PASSWORD_LENGTH,
  ACCOUNT_PASSWORD_FIELDS,
} from '../components/account/accountData';
import { hasChangePasswordInput } from '../components/account/accountUtils';
import { changePassword } from '../services/authChangePassword';
import { showWarningToast, showSuccessToast } from '../utils/notify';

const createEmptyPasswordFields = () => ({
  [ACCOUNT_PASSWORD_FIELDS.CURRENT]: '',
  [ACCOUNT_PASSWORD_FIELDS.NEW]: '',
  [ACCOUNT_PASSWORD_FIELDS.CONFIRM]: '',
});

const createInitialVisibility = () => ({
  [ACCOUNT_PASSWORD_FIELDS.CURRENT]: false,
  [ACCOUNT_PASSWORD_FIELDS.NEW]: false,
  [ACCOUNT_PASSWORD_FIELDS.CONFIRM]: false,
});

const useChangePassword = () => {
  const [fields, setFields] = useState(createEmptyPasswordFields);
  const [visibility, setVisibility] = useState(createInitialVisibility);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePasswordChange = useCallback((field) => (event) => {
    setFields((currentFields) => ({
      ...currentFields,
      [field]: event.target.value,
    }));
  }, []);

  const handleTogglePasswordVisibility = useCallback((field) => {
    setVisibility((currentVisibility) => ({
      ...currentVisibility,
      [field]: !currentVisibility[field],
    }));
  }, []);

  const isPasswordSubmitDisabled = useMemo(
    () => isSubmitting || !hasChangePasswordInput(fields),
    [fields, isSubmitting],
  );

  const resetPasswordFields = useCallback(() => {
    setFields(createEmptyPasswordFields());
    setVisibility(createInitialVisibility());
  }, []);

  const handlePasswordSubmit = useCallback(
    async (event) => {
      event.preventDefault();

      const currentPassword = fields[ACCOUNT_PASSWORD_FIELDS.CURRENT].trim();
      const newPassword = fields[ACCOUNT_PASSWORD_FIELDS.NEW].trim();
      const confirmPassword = fields[ACCOUNT_PASSWORD_FIELDS.CONFIRM].trim();

      if (!currentPassword) {
        showWarningToast(ACCOUNT_CONTENT.toasts.currentPasswordRequired);
        return;
      }

      if (newPassword.length < ACCOUNT_MIN_PASSWORD_LENGTH) {
        showWarningToast(ACCOUNT_CONTENT.toasts.passwordTooShort);
        return;
      }

      if (newPassword !== confirmPassword) {
        showWarningToast(ACCOUNT_CONTENT.toasts.passwordMismatch);
        return;
      }

      setIsSubmitting(true);

      const { data, error } = await changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setIsSubmitting(false);

      if (error) {
        showWarningToast(
          error?.data?.message ?? error?.message ?? 'Failed to change password.',
        );
        return;
      }

      resetPasswordFields();
      showSuccessToast(data?.message || ACCOUNT_CONTENT.toasts.passwordChanged);
    },
    [fields, resetPasswordFields],
  );

  return {
    passwordFields: fields,
    passwordVisibility: visibility,
    isPasswordSubmitDisabled,
    isSubmitting,
    passwordCopy: ACCOUNT_CONTENT.changePassword,
    handlePasswordChange,
    handleTogglePasswordVisibility,
    handlePasswordSubmit,
    passwordFieldNames: ACCOUNT_PASSWORD_FIELDS,
  };
};

export default useChangePassword;
