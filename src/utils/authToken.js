const AUTH_TOKEN_COOKIE = 'token';
const DEFAULT_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const canUseDocument = () => typeof document !== 'undefined';

const getTokenMaxAgeSeconds = (token) => {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));

    if (typeof payload?.exp === 'number') {
      return Math.max(0, Math.floor(payload.exp - Date.now() / 1000));
    }
  } catch {
    // Fall through to default max-age when the token is not a JWT.
  }

  return DEFAULT_MAX_AGE_SECONDS;
};

export const getAuthToken = () => {
  if (!canUseDocument()) {
    return null;
  }

  const match = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${AUTH_TOKEN_COOKIE}=`));

  if (!match) {
    return null;
  }

  return decodeURIComponent(match.slice(AUTH_TOKEN_COOKIE.length + 1)) || null;
};

export const setAuthToken = (token) => {
  if (!canUseDocument() || !token) {
    return;
  }

  const maxAge = getTokenMaxAgeSeconds(token);
  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:'
    ? '; Secure'
    : '';

  document.cookie = `${AUTH_TOKEN_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
};

export const clearAuthToken = () => {
  if (!canUseDocument()) {
    return;
  }

  document.cookie = `${AUTH_TOKEN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
};
