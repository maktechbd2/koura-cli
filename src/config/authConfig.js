/** Hostnames that historically used in-browser mock login. Kept for diagnostics. */
const MOCK_AUTH_HOST_SUFFIXES = ['.maktechgroup.tech'];

const MOCK_AUTH_HOSTS = ['localhost', '127.0.0.1'];

const hasMockAuthEnvFlag = () =>
  process.env.REACT_APP_DEV_MOCK_AUTH === 'true' ||
  process.env.REACT_APP_MOCK_AUTH === 'true';

export const isMockAuthHost = (hostname) => {
  if (!hostname) {
    return false;
  }

  if (MOCK_AUTH_HOSTS.includes(hostname)) {
    return true;
  }

  return MOCK_AUTH_HOST_SUFFIXES.some((suffix) => hostname.endsWith(suffix));
};

/** Skip API login only when an env flag explicitly opts into mock auth. */
export const isMockAuthEnabled = () => hasMockAuthEnvFlag();
