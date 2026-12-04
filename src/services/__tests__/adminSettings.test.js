import { API_ENDPOINTS } from '../httpEndpoint';
import { httpMethods } from '../httpMethods';
import {
  fetchAdminModeratorById,
  fetchAdminModerators,
  inviteAdminModerator,
  mapApiModeratorToUi,
  mapPermissionIdsToApiAccess,
  SETTINGS_MODERATOR_API_ACCESS,
  updateAdminModeratorAccess,
} from '../adminSettings';

jest.mock('../httpMethods', () => ({
  httpMethods: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
  },
}));

describe('adminSettings', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('maps UI permission ids onto the canonical API access enum', () => {
    expect(SETTINGS_MODERATOR_API_ACCESS).toEqual([
      'OVERVIEW',
      'BOOKINGS',
      'CUSTOMERS',
      'SERVICES',
      'CATEGORIES',
      'REVIEWS',
      'BLOG_POST',
      'ADS',
      'SUPPORT',
    ]);
    expect(
      mapPermissionIdsToApiAccess([
        'overview-analytics',
        'bookings',
        'customers',
        'services',
        'categories-management',
        'reviews',
        'blog-post',
        'ads-management',
        'message',
      ]),
    ).toEqual(SETTINGS_MODERATOR_API_ACCESS);
  });

  it('maps API moderator fields onto the settings table shape', () => {
    expect(
      mapApiModeratorToUi({
        id: 'cmx7d43210000w5i8xuvkoup9',
        fullName: 'Albert Flores',
        email: 'yoleho4807@bankours.com',
        phone: '(239) 555-0108',
        address: null,
        avatarUrl: null,
        role: 'MODERATOR',
        status: 'ACTIVE',
        access: ['OVERVIEW', 'BOOKINGS', 'CUSTOMERS', 'SERVICES'],
        createdAt: '2026-12-03T09:38:36.025Z',
      }),
    ).toEqual({
      id: 'cmx7d43210000w5i8xuvkoup9',
      name: 'Albert Flores',
      phone: '(239) 555-0108',
      email: 'yoleho4807@bankours.com',
      address: '',
      avatarUrl: null,
      role: 'MODERATOR',
      status: 'active',
      accessKeys: ['OVERVIEW', 'BOOKINGS', 'CUSTOMERS', 'SERVICES'],
      permissionIds: ['overview-analytics', 'bookings', 'customers', 'services'],
      access: 'Dashboard/ Overview, Bookings, Customers, Services',
      createdAt: '2026-12-03T09:38:36.025Z',
    });
  });

  it('fetches a single moderator from /api/settings/moderators/:id', async () => {
    httpMethods.get.mockResolvedValue({
      data: {
        success: true,
        moderator: {
          id: 'm1',
          fullName: 'Albert Flores',
          email: 'yoleho4807@bankours.com',
          phone: '(239) 555-0108',
          address: null,
          avatarUrl: null,
          role: 'MODERATOR',
          status: 'ACTIVE',
          access: ['OVERVIEW', 'BOOKINGS', 'CUSTOMERS', 'SERVICES'],
          createdAt: '2026-12-03T09:38:36.025Z',
        },
      },
      error: null,
    });

    const result = await fetchAdminModeratorById('m1');

    expect(httpMethods.get).toHaveBeenCalledWith(
      API_ENDPOINTS.SETTINGS.MODERATOR_BY_ID('m1'),
    );
    expect(result.moderator).toMatchObject({
      id: 'm1',
      name: 'Albert Flores',
      access: 'Dashboard/ Overview, Bookings, Customers, Services',
    });
  });

  it('fetches paginated moderators from /api/settings/moderators', async () => {
    httpMethods.get.mockResolvedValue({
      data: {
        success: true,
        page: 1,
        limit: 20,
        total: 1,
        moderators: [
          {
            id: 'm1',
            fullName: 'Ada',
            email: 'ada@example.com',
            phone: '1',
            role: 'MODERATOR',
            status: 'ACTIVE',
            access: ['BOOKINGS'],
          },
        ],
      },
      error: null,
    });

    const result = await fetchAdminModerators({ page: 1, limit: 20 });

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.SETTINGS.MODERATORS, {
      params: { page: 1, limit: 20 },
    });
    expect(result.total).toBe(1);
    expect(result.moderators[0].name).toBe('Ada');
    expect(result.moderators[0].access).toBe('Bookings');
    expect(result.error).toBeNull();
  });

  it('invites a moderator via POST /api/settings/moderators', async () => {
    httpMethods.post.mockResolvedValue({
      data: {
        success: true,
        message: 'Invitation sent',
        moderator: {
          id: 'm2',
          fullName: 'Albert Flores',
          email: 'yoleho4807@bankours1.com',
          phone: '(239) 555-0108',
          role: 'MODERATOR',
          status: 'ACTIVE',
          access: ['OVERVIEW'],
        },
      },
      error: null,
    });

    const result = await inviteAdminModerator({
      fullName: 'Albert Flores',
      email: 'yoleho4807@bankours1.com',
      phone: '(239) 555-0108',
      password: 'Moderator@123',
    });

    expect(httpMethods.post).toHaveBeenCalledWith(API_ENDPOINTS.SETTINGS.MODERATORS, {
      fullName: 'Albert Flores',
      email: 'yoleho4807@bankours1.com',
      phone: '(239) 555-0108',
      password: 'Moderator@123',
    });
    expect(result.message).toBe('Invitation sent');
    expect(result.moderator).toMatchObject({
      id: 'm2',
      name: 'Albert Flores',
      access: 'Dashboard/ Overview',
    });
  });

  it('updates moderator access via PATCH /api/settings/moderators/:id', async () => {
    httpMethods.patch.mockResolvedValue({
      data: {
        success: true,
        moderator: {
          id: 'm1',
          fullName: 'Ada',
          email: 'ada@example.com',
          phone: '1',
          role: 'MODERATOR',
          status: 'DISABLED',
          access: ['BOOKINGS', 'CUSTOMERS'],
        },
      },
      error: null,
    });

    const result = await updateAdminModeratorAccess('m1', {
      permissionIds: ['bookings', 'customers'],
      status: 'disabled',
    });

    expect(httpMethods.patch).toHaveBeenCalledWith(
      API_ENDPOINTS.SETTINGS.MODERATOR_BY_ID('m1'),
      {
        access: ['BOOKINGS', 'CUSTOMERS'],
        status: 'DISABLED',
      },
    );
    expect(result.moderator).toMatchObject({
      id: 'm1',
      status: 'disabled',
      access: 'Bookings, Customers',
    });
  });
});
