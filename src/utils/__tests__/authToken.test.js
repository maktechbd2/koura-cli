import { clearAuthToken, getAuthToken, setAuthToken } from '../authToken';

const buildJwt = (expSecondsFromNow) => {
  const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      exp: Math.floor(Date.now() / 1000) + expSecondsFromNow,
    }),
  );

  return `${header}.${payload}.sig`;
};

describe('authToken cookie helpers', () => {
  beforeEach(() => {
    clearAuthToken();
    document.cookie.split('; ').forEach((entry) => {
      const name = entry.split('=')[0];
      if (name) {
        document.cookie = `${name}=; Path=/; Max-Age=0`;
      }
    });
  });

  it('stores and reads the auth token from a JS cookie', () => {
    const token = buildJwt(3600);

    setAuthToken(token);

    expect(getAuthToken()).toBe(token);
    expect(document.cookie).toContain('token=');
  });

  it('clears the auth token cookie', () => {
    setAuthToken(buildJwt(3600));
    clearAuthToken();

    expect(getAuthToken()).toBeNull();
  });
});
