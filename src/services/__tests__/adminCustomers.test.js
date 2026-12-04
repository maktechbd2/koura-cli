import { API_ENDPOINTS } from '../httpEndpoint';
import { httpMethods } from '../httpMethods';
import {
  fetchAdminCustomerById,
  fetchAdminCustomers,
  mapApiUserToCustomer,
  updateAdminCustomerStatus,
} from '../adminCustomers';

jest.mock('../httpMethods', () => ({
  httpMethods: {
    get: jest.fn(),
    patch: jest.fn(),
  },
}));

describe('adminCustomers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('maps API user fields onto the customers table shape', () => {
    expect(
      mapApiUserToCustomer({
        id: 'cmww14vaz0001w5qkgxyovig6',
        fullName: 'user123',
        email: 'user123@gmail.com',
        phone: '5550101234',
        address: '12 Oak Street',
        avatarUrl: 'https://example.com/a.png',
        role: 'USER',
        status: 'ACTIVE',
        bookingCount: 2,
        revenue: '150.50',
      }),
    ).toEqual({
      id: 'cmww14vaz0001w5qkgxyovig6',
      name: 'user123',
      phone: '5550101234',
      email: 'user123@gmail.com',
      address: '12 Oak Street',
      avatarUrl: 'https://example.com/a.png',
      totalBookingsPrice: 150.5,
      bookingsCount: 2,
      statusId: 'active',
      role: 'USER',
      createdAt: null,
    });
  });

  it('fetches the paginated customers list from /api/users', async () => {
    httpMethods.get.mockResolvedValue({
      data: {
        success: true,
        page: 1,
        limit: 20,
        total: 1,
        users: [
          {
            id: 'u1',
            fullName: 'Ada',
            email: 'ada@example.com',
            phone: '1',
            address: 'A',
            avatarUrl: null,
            role: 'USER',
            status: 'ACTIVE',
          },
        ],
      },
      error: null,
    });

    const result = await fetchAdminCustomers({ page: 1, limit: 20 });

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.USERS.LIST, {
      params: { page: 1, limit: 20 },
    });
    expect(result.total).toBe(1);
    expect(result.customers[0].name).toBe('Ada');
    expect(result.error).toBeNull();
  });

  it('fetches a single customer from /api/users/:id', async () => {
    httpMethods.get.mockResolvedValue({
      data: {
        success: true,
        user: {
          id: 'u1',
          fullName: 'Ada',
          email: 'ada@example.com',
          phone: '1',
          address: 'A',
          avatarUrl: null,
          role: 'USER',
          status: 'ACTIVE',
          bookingCount: 0,
          revenue: '0.00',
        },
      },
      error: null,
    });

    const result = await fetchAdminCustomerById('u1');

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.USERS.BY_ID('u1'));
    expect(result.customer).toMatchObject({
      id: 'u1',
      name: 'Ada',
      bookingsCount: 0,
      totalBookingsPrice: 0,
    });
  });

  it('updates customer status via /api/users/:id/status', async () => {
    httpMethods.patch.mockResolvedValue({
      data: {
        success: true,
        user: {
          id: 'u1',
          fullName: 'Ada',
          email: 'ada@example.com',
          phone: '1',
          address: 'A',
          avatarUrl: null,
          role: 'USER',
          status: 'SUSPENDED',
        },
      },
      error: null,
    });

    const result = await updateAdminCustomerStatus('u1', 'suspend');

    expect(httpMethods.patch).toHaveBeenCalledWith(API_ENDPOINTS.USERS.STATUS('u1'), {
      status: 'SUSPENDED',
    });
    expect(result.customer.statusId).toBe('suspend');
    expect(result.error).toBeNull();
  });
});
