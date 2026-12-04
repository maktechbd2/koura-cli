import {
  buildAccountProfileFromUser,
  buildAuthUserFromProfile,
  hasAccountProfileChanges,
  hasChangePasswordInput,
  isAccountProfileComplete,
  isChangePasswordReady,
} from '../accountUtils';
import { ACCOUNT_EMPTY_PROFILE, ACCOUNT_PASSWORD_FIELDS } from '../accountData';

describe('accountUtils', () => {
  it('returns an empty profile when no user is logged in', () => {
    expect(buildAccountProfileFromUser(null)).toEqual(ACCOUNT_EMPTY_PROFILE);
  });

  it('maps the logged-in user into a full name field', () => {
    expect(
      buildAccountProfileFromUser({
        name: 'Jane Doe',
        email: 'jane@test.com',
        phone: '555-0100',
        address: '12 Main St',
      }),
    ).toEqual({
      fullName: 'Jane Doe',
      email: 'jane@test.com',
      phone: '555-0100',
      address: '12 Main St',
      avatarUrl: null,
      avatarAlt: 'Jane Doe profile photo',
    });
  });

  it('prefers API fullName from /api/auth/me when present', () => {
    expect(
      buildAccountProfileFromUser({
        fullName: 'user123',
        email: 'user123@gmail.com',
        phone: '5550101234',
        address: '12 Oak Street',
        avatarUrl: null,
      }),
    ).toMatchObject({
      fullName: 'user123',
      email: 'user123@gmail.com',
      phone: '5550101234',
      address: '12 Oak Street',
      avatarUrl: null,
    });
  });

  it('builds auth user updates from the full name profile form', () => {
    expect(
      buildAuthUserFromProfile({
        fullName: 'Jane Doe',
        email: 'jane@test.com',
        phone: '555-0100',
        address: '12 Main St',
        avatarUrl: '/avatar.png',
      }),
    ).toEqual({
      firstName: 'Jane',
      lastName: 'Doe',
      name: 'Jane Doe',
      email: 'jane@test.com',
      phone: '555-0100',
      address: '12 Main St',
      avatarUrl: '/avatar.png',
    });
  });

  it('marks profile incomplete when phone or address is missing', () => {
    expect(
      isAccountProfileComplete({
        fullName: 'kamrul',
        email: 'kamrul@gmail.com',
        phone: '',
        address: '',
      }),
    ).toBe(false);

    expect(
      isAccountProfileComplete({
        fullName: 'kamrul',
        email: 'kamrul@gmail.com',
        phone: '555-0199',
        address: '42 Service Lane',
      }),
    ).toBe(true);
  });

  it('detects profile edits even when some fields stay empty', () => {
    const saved = {
      fullName: 'kamrul',
      email: 'kamrul@gmail.com',
      phone: '',
      address: '',
      avatarUrl: '/a.png',
    };

    expect(
      hasAccountProfileChanges(
        {
          ...saved,
          address: 'adsfdasf',
        },
        saved,
      ),
    ).toBe(true);
  });

  it('detects avatar changes as profile edits', () => {
    const saved = {
      fullName: 'kamrul',
      email: 'kamrul@gmail.com',
      phone: '',
      address: '',
      avatarUrl: null,
    };

    expect(
      hasAccountProfileChanges(
        {
          ...saved,
          avatarUrl: '/new.png',
        },
        saved,
      ),
    ).toBe(true);
  });

  it('validates change-password readiness', () => {
    expect(
      isChangePasswordReady({
        [ACCOUNT_PASSWORD_FIELDS.CURRENT]: 'old-pass',
        [ACCOUNT_PASSWORD_FIELDS.NEW]: 'password123',
        [ACCOUNT_PASSWORD_FIELDS.CONFIRM]: 'password123',
      }),
    ).toBe(true);

    expect(
      isChangePasswordReady({
        [ACCOUNT_PASSWORD_FIELDS.CURRENT]: 'old-pass',
        [ACCOUNT_PASSWORD_FIELDS.NEW]: 'short',
        [ACCOUNT_PASSWORD_FIELDS.CONFIRM]: 'short',
      }),
    ).toBe(false);
  });

  it('detects any password field input', () => {
    expect(
      hasChangePasswordInput({
        [ACCOUNT_PASSWORD_FIELDS.CURRENT]: '',
        [ACCOUNT_PASSWORD_FIELDS.NEW]: 'x',
        [ACCOUNT_PASSWORD_FIELDS.CONFIRM]: '',
      }),
    ).toBe(true);

    expect(
      hasChangePasswordInput({
        [ACCOUNT_PASSWORD_FIELDS.CURRENT]: '',
        [ACCOUNT_PASSWORD_FIELDS.NEW]: '',
        [ACCOUNT_PASSWORD_FIELDS.CONFIRM]: '',
      }),
    ).toBe(false);
  });
});
