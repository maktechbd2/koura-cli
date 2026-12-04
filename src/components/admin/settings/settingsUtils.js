import { SETTINGS_COPY } from './settingsCopy';
import {
  SETTINGS_EMAIL_REGEX,
  SETTINGS_INVITE_PASSWORD_MIN_LENGTH,
} from './settingsData';

export const EMPTY_INVITE_FORM = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
};

export const EMPTY_INVITE_ERRORS = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
};

export const validateInviteEmail = (email, copy = SETTINGS_COPY) => {
  const trimmed = email.trim();
  if (!trimmed) {
    return copy.invite.emailRequired;
  }
  if (!SETTINGS_EMAIL_REGEX.test(trimmed)) {
    return copy.invite.emailInvalid;
  }
  return '';
};

export const validateInviteForm = (form, copy = SETTINGS_COPY) => {
  const errors = { ...EMPTY_INVITE_ERRORS };
  const fullName = String(form?.fullName || '').trim();
  const email = String(form?.email || '').trim();
  const phone = String(form?.phone || '').trim();
  const password = String(form?.password || '');

  if (!fullName) {
    errors.fullName = copy.invite.fullNameRequired;
  }

  errors.email = validateInviteEmail(email, copy);

  if (!phone) {
    errors.phone = copy.invite.phoneRequired;
  }

  if (!password.trim()) {
    errors.password = copy.invite.passwordRequired;
  } else if (password.length < SETTINGS_INVITE_PASSWORD_MIN_LENGTH) {
    errors.password = copy.invite.passwordMinLength;
  }

  return errors;
};

export const hasInviteErrors = (errors = {}) =>
  Object.values(errors).some((message) => Boolean(message));

export const getTotalPages = (totalItems, pageSize) =>
  Math.max(1, Math.ceil(totalItems / pageSize));

export const paginateModerators = (moderators, currentPage, pageSize) => {
  const startIndex = (currentPage - 1) * pageSize;
  return moderators.slice(startIndex, startIndex + pageSize);
};

export const getPaginationRangeLabel = (currentPage, pageSize, totalItems) => {
  if (totalItems === 0) {
    return 'Showing 0 to 0 of 0 results';
  }

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  return `Showing ${start} to ${end} of ${totalItems} results`;
};

export const getModeratorCountLabel = (count, copy = SETTINGS_COPY) =>
  copy.moderators.countLabel(count);

export const formatModeratorAccessPreview = (accessLabel, maxVisible = 2) => {
  const labels = String(accessLabel || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  if (labels.length === 0) {
    return { preview: '—', full: '' };
  }

  if (labels.length <= maxVisible) {
    const full = labels.join(', ');
    return { preview: full, full };
  }

  const visible = labels.slice(0, maxVisible).join(', ');
  const remaining = labels.length - maxVisible;

  return {
    preview: `${visible} +${remaining}`,
    full: labels.join(', '),
  };
};
