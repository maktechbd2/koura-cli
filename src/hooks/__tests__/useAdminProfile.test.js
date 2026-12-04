import { configureStore } from '@reduxjs/toolkit';
import { act, renderHook, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import { Provider } from 'react-redux';
import { PROFILE_COPY } from '../../components/admin/profile/profileCopy';
import { API_ENDPOINTS } from '../../services/httpEndpoint';
import { httpMethods } from '../../services/httpMethods';
import authReducer from '../../store/slices/authSlice';
import useAdminProfile from '../useAdminProfile';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
  },
}));

jest.mock('../../services/httpMethods', () => ({
  httpMethods: {
    get: jest.fn(),
    patch: jest.fn(),
    post: jest.fn(),
  },
}));

jest.mock('../../services/authChangePassword', () => ({
  changePassword: jest.fn().mockResolvedValue({
    data: { success: true, message: 'Password changed' },
    error: null,
  }),
}));



const ME_USER = {
  id: 'cmww14vaz0001w5qkgxyovig6',
  fullName: 'user123',
  email: 'user123@gmail.com',
  phone: '5550101234',
  address: '12 Oak Street',
  avatarUrl: null,
  role: 'USER',
  status: 'ACTIVE',
  access: null,
};

const createWrapper = () => {
  const store = configureStore({
    reducer: { auth: authReducer },
  });

  const Wrapper = ({ children }) => <Provider store={store}>{children}</Provider>;
  return Wrapper;
};

describe('useAdminProfile', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    httpMethods.get.mockResolvedValue({
      data: { success: true, user: ME_USER },
      error: null,
    });
    httpMethods.patch.mockResolvedValue({
      data: {
        success: true,
        user: {
          ...ME_USER,
          fullName: 'Updated Industries',
          email: 'updated@example.com',
        },
      },
      error: null,
    });
  });


  it('loads profile values from /api/auth/me', async () => {
    const { result } = renderHook(() => useAdminProfile(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(httpMethods.get).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.ME);
    expect(result.current.copy.title).toBe(PROFILE_COPY.title);
    expect(result.current.displayName).toBe('user123');
    expect(result.current.displayEmail).toBe('user123@gmail.com');
    expect(result.current.name).toBe('user123');
    expect(result.current.email).toBe('user123@gmail.com');
    expect(result.current.currentPassword).toBe('');
    expect(result.current.newPassword).toBe('');
    expect(result.current.confirmPassword).toBe('');
  });

  it('shows inline account errors and does not toast on invalid update', async () => {
    const { result } = renderHook(() => useAdminProfile(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onNameChange({ target: { value: '' } });
      result.current.onEmailChange({ target: { value: 'bad' } });
    });
    act(() => {
      result.current.onUpdateProfile({ preventDefault: jest.fn() });
    });

    expect(result.current.accountErrors.email).toBe(PROFILE_COPY.errors.emailInvalid);
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('updates profile display values and toasts on valid save', async () => {
    const { result } = renderHook(() => useAdminProfile(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onNameChange({ target: { value: 'Updated Industries' } });
      result.current.onEmailChange({ target: { value: 'updated@example.com' } });
    });
    await act(async () => {
      await result.current.onUpdateProfile({ preventDefault: jest.fn() });
    });

    expect(httpMethods.patch).toHaveBeenCalled();
    expect(result.current.displayName).toBe('Updated Industries');
    expect(result.current.displayEmail).toBe('updated@example.com');
    expect(result.current.accountErrors).toEqual({ name: '', email: '' });
    expect(toast.success).toHaveBeenCalledWith(PROFILE_COPY.toasts.profileUpdated);
  });


  it('shows inline password errors and does not toast on mismatch', async () => {
    const { result } = renderHook(() => useAdminProfile(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onCurrentPasswordChange({ target: { value: 'old-password' } });
      result.current.onNewPasswordChange({ target: { value: 'password123' } });
      result.current.onConfirmPasswordChange({ target: { value: 'password999' } });
    });
    act(() => {
      result.current.onChangePassword({ preventDefault: jest.fn() });
    });

    expect(result.current.passwordErrors.confirmPassword).toBe(
      PROFILE_COPY.errors.confirmPasswordMismatch,
    );
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('clears password fields and toasts on valid password change', async () => {
    const { result } = renderHook(() => useAdminProfile(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onCurrentPasswordChange({ target: { value: 'old-password' } });
      result.current.onNewPasswordChange({ target: { value: 'password123' } });
      result.current.onConfirmPasswordChange({ target: { value: 'password123' } });
    });
    await act(async () => {
      await result.current.onChangePassword({ preventDefault: jest.fn() });
    });

    expect(result.current.currentPassword).toBe('');
    expect(result.current.newPassword).toBe('');
    expect(result.current.confirmPassword).toBe('');
    expect(toast.success).toHaveBeenCalled();
  });


  it('toggles password field visibility independently', async () => {
    const { result } = renderHook(() => useAdminProfile(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.onTogglePasswordVisibility('currentPassword');
    });
    expect(result.current.passwordVisibility.currentPassword).toBe(true);

    act(() => {
      result.current.onTogglePasswordVisibility('newPassword');
    });
    expect(result.current.passwordVisibility.newPassword).toBe(true);
    expect(result.current.passwordVisibility.confirmPassword).toBe(false);
  });
});
