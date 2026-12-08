import { act, renderHook, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import { SETTINGS_COPY } from '../../components/admin/settings/settingsCopy';
import { SETTINGS_MODERATOR_PAGE_SIZE } from '../../components/admin/settings/settingsData';
import { API_ENDPOINTS } from '../../services/httpEndpoint';
import { httpMethods } from '../../services/httpMethods';
import useAdminSettings from '../useAdminSettings';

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
    post: jest.fn(),
    patch: jest.fn(),
  },
}));

const API_MODERATORS = [
  {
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
  },
];

const fillInviteForm = (result) => {
  act(() => {
    result.current.onInviteFieldChange({
      target: { name: 'fullName', value: 'Albert Flores' },
    });
  });
  act(() => {
    result.current.onInviteFieldChange({
      target: { name: 'email', value: 'yoleho4807@bankours1.com' },
    });
  });
  act(() => {
    result.current.onInviteFieldChange({
      target: { name: 'phone', value: '(239) 555-0108' },
    });
  });
  act(() => {
    result.current.onInviteFieldChange({
      target: { name: 'password', value: 'Moderator@123' },
    });
  });
};

describe('useAdminSettings', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    httpMethods.get.mockResolvedValue({
      data: {
        success: true,
        page: 1,
        limit: SETTINGS_MODERATOR_PAGE_SIZE,
        total: 1,
        moderators: API_MODERATORS,
      },
      error: null,
    });
    httpMethods.post.mockResolvedValue({
      data: {
        success: true,
        message: 'Invitation sent',
        moderator: {
          id: 'cmx8jmfvz0000ql0t6k10d8mf',
          fullName: 'Albert Flores',
          email: 'yoleho4807@bankours1.com',
          phone: '(239) 555-0108',
          address: null,
          avatarUrl: null,
          role: 'MODERATOR',
          status: 'ACTIVE',
          access: ['OVERVIEW'],
          createdAt: '2026-12-04T06:28:36.327Z',
        },
      },
      error: null,
    });
    httpMethods.patch.mockResolvedValue({
      data: {
        success: true,
        moderator: {
          ...API_MODERATORS[0],
          access: ['BOOKINGS', 'REVIEWS'],
          status: 'DISABLED',
        },
      },
      error: null,
    });
  });

  it('loads moderators from /api/settings/moderators', async () => {
    const { result } = renderHook(() => useAdminSettings());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.SETTINGS.MODERATORS, {
      params: { page: 1, limit: SETTINGS_MODERATOR_PAGE_SIZE },
    });
    expect(result.current.copy.title).toBe(SETTINGS_COPY.title);
    expect(result.current.moderators).toHaveLength(1);
    expect(result.current.moderators[0]).toMatchObject({
      id: 'cmx7d43210000w5i8xuvkoup9',
      name: 'Albert Flores',
      email: 'yoleho4807@bankours.com',
      status: 'active',
      access: 'Dashboard/ Overview, Bookings, Customers, Services',
    });
    expect(result.current.moderatorCountLabel).toBe('1 moderator');
    expect(result.current.pagination.rangeLabel).toBe('Showing 1 to 1 of 1 results');
  });

  it('shows inline errors and does not toast when invite form is invalid', async () => {
    const { result } = renderHook(() => useAdminSettings());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onInviteFieldChange({
        target: { name: 'email', value: 'bad' },
      });
    });
    await act(async () => {
      await result.current.onSendInvite({ preventDefault: jest.fn() });
    });

    expect(result.current.inviteErrors.fullName).toBe(SETTINGS_COPY.invite.fullNameRequired);
    expect(result.current.inviteErrors.email).toBe(SETTINGS_COPY.invite.emailInvalid);
    expect(result.current.inviteErrors.phone).toBe(SETTINGS_COPY.invite.phoneRequired);
    expect(result.current.inviteErrors.password).toBe(SETTINGS_COPY.invite.passwordRequired);
    expect(httpMethods.post).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('posts invite payload, clears the form, and toasts success', async () => {
    const { result } = renderHook(() => useAdminSettings());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    fillInviteForm(result);

    await act(async () => {
      await result.current.onSendInvite({ preventDefault: jest.fn() });
    });

    expect(httpMethods.post).toHaveBeenCalledWith(API_ENDPOINTS.SETTINGS.MODERATORS, {
      fullName: 'Albert Flores',
      email: 'yoleho4807@bankours1.com',
      phone: '(239) 555-0108',
      password: 'Moderator@123',
    });
    expect(result.current.inviteForm).toEqual({
      fullName: '',
      email: '',
      phone: '',
      password: '',
    });
    expect(result.current.inviteErrors).toEqual({
      fullName: '',
      email: '',
      phone: '',
      password: '',
    });
    expect(result.current.moderators[0].id).toBe('cmx8jmfvz0000ql0t6k10d8mf');
    expect(result.current.moderatorCountLabel).toBe('2 moderator');
    expect(toast.success).toHaveBeenCalledWith('Invitation sent');
  });

  it('opens the Moderator access modal from the Action icon', async () => {
    const { result } = renderHook(() => useAdminSettings());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onEditModerator('cmx7d43210000w5i8xuvkoup9');
    });

    expect(result.current.isAccessModalOpen).toBe(true);
    expect(result.current.accessModerator.id).toBe('cmx7d43210000w5i8xuvkoup9');
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('patches moderator access, closes the modal, and toasts success', async () => {
    const { result } = renderHook(() => useAdminSettings());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onEditModerator('cmx7d43210000w5i8xuvkoup9');
    });

    await act(async () => {
      await result.current.onSaveModeratorAccess({
        moderatorId: 'cmx7d43210000w5i8xuvkoup9',
        permissionIds: ['bookings', 'reviews'],
        status: 'disabled',
      });
    });

    expect(httpMethods.patch).toHaveBeenCalledWith(
      API_ENDPOINTS.SETTINGS.MODERATOR_BY_ID('cmx7d43210000w5i8xuvkoup9'),
      {
        access: ['BOOKINGS', 'REVIEWS'],
        status: 'DISABLED',
      },
    );
    expect(result.current.isAccessModalOpen).toBe(false);
    expect(result.current.accessModerator).toBeNull();
    expect(
      result.current.moderators.find((item) => item.id === 'cmx7d43210000w5i8xuvkoup9'),
    ).toMatchObject({
      access: 'Bookings, Reviews',
      status: 'disabled',
    });
    expect(toast.success).toHaveBeenCalledWith(SETTINGS_COPY.toasts.accessSaved);
  });

  it('closes the Moderator access modal without saving', async () => {
    const { result } = renderHook(() => useAdminSettings());

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onEditModerator('cmx7d43210000w5i8xuvkoup9');
    });
    act(() => {
      result.current.onCloseAccessModal();
    });

    expect(result.current.isAccessModalOpen).toBe(false);
    expect(result.current.accessModerator).toBeNull();
    expect(toast.success).not.toHaveBeenCalled();
  });
});
