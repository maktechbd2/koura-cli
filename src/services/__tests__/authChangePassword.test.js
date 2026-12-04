import { changePassword } from '../authChangePassword';
import { API_ENDPOINTS } from '../httpEndpoint';
import { httpMethods } from '../httpMethods';

jest.mock('../httpMethods', () => ({
  httpMethods: {
    post: jest.fn(),
  },
}));

describe('authChangePassword service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('posts current/new/confirm password to /api/auth/change-password', async () => {
    httpMethods.post.mockResolvedValue({
      data: { success: true, message: 'Password changed' },
      error: null,
    });

    const result = await changePassword({
      currentPassword: '123456789',
      newPassword: 'xopecaf884@bonuscable.com',
      confirmPassword: 'xopecaf884@bonuscable.com',
    });

    expect(httpMethods.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, {
      currentPassword: '123456789',
      newPassword: 'xopecaf884@bonuscable.com',
      confirmPassword: 'xopecaf884@bonuscable.com',
    });
    expect(result.data.message).toBe('Password changed');
  });
});
