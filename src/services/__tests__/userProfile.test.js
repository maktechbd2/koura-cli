import { buildUserProfileFormData } from '../userProfile';

describe('buildUserProfileFormData', () => {
  it('appends text fields and avatar file for multipart profile updates', () => {
    const avatarFile = new File(['avatar-bytes'], 'fb_page.jpg', {
      type: 'image/jpeg',
    });

    const formData = buildUserProfileFormData({
      fullName: 'user123',
      email: 'user123@gmail.com',
      phone: '5550101234',
      address: '12 Oak Street',
      avatarFile,
    });

    expect(formData.get('fullName')).toBe('user123');
    expect(formData.get('email')).toBe('user123@gmail.com');
    expect(formData.get('phone')).toBe('5550101234');
    expect(formData.get('address')).toBe('12 Oak Street');
    expect(formData.get('avatar')).toBe(avatarFile);
  });

  it('omits empty text fields and missing avatar files', () => {
    const formData = buildUserProfileFormData({
      fullName: '  ',
      address: '12 Oak Street',
    });

    expect(formData.get('fullName')).toBeNull();
    expect(formData.get('address')).toBe('12 Oak Street');
    expect(formData.get('avatar')).toBeNull();
  });
});
