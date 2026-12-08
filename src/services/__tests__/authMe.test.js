import { extractAuthMeUser, normalizeAuthMeUser } from '../authMe';

describe('authMe helpers', () => {
  it('extracts the user from an /api/auth/me response', () => {
    expect(
      extractAuthMeUser({
        success: true,
        user: { id: '1', fullName: 'user123' },
      }),
    ).toEqual({ id: '1', fullName: 'user123' });
  });

  it('normalizes fullName, role, and contact fields', () => {
    expect(
      normalizeAuthMeUser({
        id: 'cmww14vaz0001w5qkgxyovig6',
        fullName: 'user123',
        email: 'user123@gmail.com',
        phone: '5550101234',
        address: '12 Oak Street',
        avatarUrl: null,
        role: 'USER',
        status: 'ACTIVE',
        access: null,
      }),
    ).toEqual({
      id: 'cmww14vaz0001w5qkgxyovig6',
      fullName: 'user123',
      name: 'user123',
      email: 'user123@gmail.com',
      phone: '5550101234',
      address: '12 Oak Street',
      avatarUrl: null,
      role: 'user',
      status: 'ACTIVE',
      access: null,
    });
  });
});
