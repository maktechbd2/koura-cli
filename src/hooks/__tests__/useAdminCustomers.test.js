import { act, renderHook, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import { CUSTOMERS_COPY } from '../../components/admin/customers/customersCopy';
import { CUSTOMERS_PAGE_SIZE } from '../../components/admin/customers/customersData';
import { CUSTOMERS_SUSPEND_COPY } from '../../components/admin/customers/customersSuspendCopy';
import { API_ENDPOINTS } from '../../services/httpEndpoint';
import { httpMethods } from '../../services/httpMethods';
import useAdminCustomers from '../useAdminCustomers';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock('../../services/httpMethods', () => ({
  httpMethods: {
    get: jest.fn(),
    patch: jest.fn(),
  },
}));

const API_USERS = [
  {
    id: 'user-active-1',
    fullName: 'user123',
    email: 'user123@gmail.com',
    phone: '5550101234',
    address: '12 Oak Street',
    avatarUrl: 'https://example.com/a.png',
    role: 'USER',
    status: 'ACTIVE',
    access: null,
    createdAt: '2026-11-25T11:17:49.307Z',
  },
  {
    id: 'user-suspend-1',
    fullName: 'xopecaf',
    email: 'xopecaf884@bonuscable.com',
    phone: '5550101234',
    address: '12 Oak Street',
    avatarUrl: null,
    role: 'USER',
    status: 'SUSPENDED',
    access: null,
    createdAt: '2026-11-24T08:23:40.280Z',
  },
];

const mockListResponse = (users = API_USERS, total = users.length) => {
  httpMethods.get.mockImplementation((url) => {
    if (url === API_ENDPOINTS.USERS.LIST) {
      return Promise.resolve({
        data: {
          success: true,
          page: 1,
          limit: CUSTOMERS_PAGE_SIZE,
          total,
          users,
        },
        error: null,
      });
    }

    if (url === API_ENDPOINTS.USERS.BY_ID('user-active-1')) {
      return Promise.resolve({
        data: {
          success: true,
          user: {
            ...API_USERS[0],
            bookingCount: 4,
            revenue: '1200.00',
          },
        },
        error: null,
      });
    }

    return Promise.resolve({ data: null, error: { message: 'Not found' } });
  });
};

describe('useAdminCustomers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockListResponse();
    httpMethods.patch.mockResolvedValue({
      data: { success: true },
      error: null,
    });
  });

  it('loads customers from /api/users and exposes the summary subtitle', async () => {
    const { result } = renderHook(() => useAdminCustomers());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.USERS.LIST, {
      params: { page: 1, limit: CUSTOMERS_PAGE_SIZE },
    });
    expect(result.current.customers).toHaveLength(2);
    expect(result.current.customers[0]).toMatchObject({
      id: 'user-active-1',
      name: 'user123',
      statusId: 'active',
    });
    expect(result.current.summarySubtitle).toBe('2 customers');
    expect(result.current.selectedStatusId).toBe('all');
  });

  it('filters customers by status and resets to the first page', async () => {
    const { result } = renderHook(() => useAdminCustomers());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onStatusFilterChange({ target: { value: 'suspend' } });
    });

    expect(result.current.selectedStatusId).toBe('suspend');
    expect(result.current.customers.every((customer) => customer.statusId === 'suspend')).toBe(
      true,
    );
  });

  it('activates a customer immediately and closes the action menu', async () => {
    const { result } = renderHook(() => useAdminCustomers());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onToggleActionMenu('user-suspend-1');
    });

    expect(result.current.openActionMenuId).toBe('user-suspend-1');

    await act(async () => {
      await result.current.onStatusChange('user-suspend-1', 'active');
    });

    expect(httpMethods.patch).toHaveBeenCalledWith(
      API_ENDPOINTS.USERS.STATUS('user-suspend-1'),
      { status: 'ACTIVE' },
    );
    expect(result.current.openActionMenuId).toBeNull();
    expect(result.current.isSuspendModalOpen).toBe(false);
    expect(toast.success).toHaveBeenCalledWith(CUSTOMERS_COPY.toasts.statusUpdated);
  });

  it('opens the suspend modal instead of suspending immediately', async () => {
    const { result } = renderHook(() => useAdminCustomers());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onToggleActionMenu('user-active-1');
    });

    act(() => {
      result.current.onStatusChange('user-active-1', 'suspend');
    });

    expect(result.current.openActionMenuId).toBeNull();
    expect(result.current.isSuspendModalOpen).toBe(true);
    expect(toast.success).not.toHaveBeenCalled();
    expect(
      result.current.customers.find((customer) => customer.id === 'user-active-1')?.statusId,
    ).toBe('active');
  });

  it('confirms suspend with a reason and closes the modal', async () => {
    const { result } = renderHook(() => useAdminCustomers());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onStatusChange('user-active-1', 'suspend');
    });

    await act(async () => {
      await result.current.onConfirmSuspend('Policy violation');
    });

    expect(httpMethods.patch).toHaveBeenCalledWith(
      API_ENDPOINTS.USERS.STATUS('user-active-1'),
      { status: 'SUSPENDED' },
    );
    expect(result.current.isSuspendModalOpen).toBe(false);
    expect(toast.success).toHaveBeenCalledWith(CUSTOMERS_SUSPEND_COPY.successToast);

    act(() => {
      result.current.onStatusFilterChange({ target: { value: 'suspend' } });
    });

    expect(result.current.customers.some((customer) => customer.id === 'user-active-1')).toBe(
      true,
    );
  });

  it('closes the suspend modal without changing status', async () => {
    const { result } = renderHook(() => useAdminCustomers());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onStatusChange('user-active-1', 'suspend');
    });

    act(() => {
      result.current.onCloseSuspend();
    });

    expect(result.current.isSuspendModalOpen).toBe(false);
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('loads customer details from /api/users/:id when see details is requested', async () => {
    const { result } = renderHook(() => useAdminCustomers());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      await result.current.onSeeDetails('user-active-1');
    });

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.USERS.BY_ID('user-active-1'));
    expect(result.current.openActionMenuId).toBeNull();
    expect(result.current.customerDetails).toMatchObject({
      id: 'user-active-1',
      name: 'user123',
      initials: 'US',
      bookingsCount: 4,
      revenueLabel: '$1,200',
      avatarUrl: 'https://example.com/a.png',
    });

    act(() => {
      result.current.onCloseDetails();
    });

    expect(result.current.customerDetails).toBeNull();
  });
});
