import { ROUTES } from '../../config';
import { USER_ROLES } from '../../components/login/loginData';
import {
  canAccessAdminPath,
  filterSidebarNavGroupsForUser,
  getDefaultAdminPathForUser,
  normalizeUserAccess,
} from '../adminAccess';

const moderator = {
  role: USER_ROLES.MODERATOR,
  access: ['OVERVIEW', 'SUPPORT', 'ADS', 'BLOG_POST', 'REVIEWS'],
};

describe('adminAccess', () => {
  it('normalizes access keys', () => {
    expect(normalizeUserAccess(['overview', 'Blog Post', 'SUPPORT'])).toEqual([
      'OVERVIEW',
      'BLOG_POST',
      'SUPPORT',
    ]);
  });

  it('filters sidebar pages for moderators by access', () => {
    const groups = filterSidebarNavGroupsForUser(undefined, moderator);
    const names = groups.flatMap((group) => group.items.map((item) => item.name));

    expect(names).toEqual([
      'Overview',
      'Reviews',
      'Blog Post',
      'Ads Management',
      'Support',
      'Profile',
    ]);
    expect(names).not.toContain('Settings');
    expect(names).not.toContain('Customers');
  });

  it('keeps full sidebar for admins', () => {
    const groups = filterSidebarNavGroupsForUser(undefined, {
      role: USER_ROLES.ADMIN,
    });
    const names = groups.flatMap((group) => group.items.map((item) => item.name));

    expect(names).toContain('Settings');
    expect(names).toContain('Customers');
  });

  it('blocks unauthorized admin paths for moderators', () => {
    expect(canAccessAdminPath(moderator, ROUTES.ADMIN_CUSTOMERS)).toBe(false);
    expect(canAccessAdminPath(moderator, ROUTES.ADMIN_SETTINGS)).toBe(false);
    expect(canAccessAdminPath(moderator, ROUTES.ADMIN_REVIEWS)).toBe(true);
    expect(canAccessAdminPath(moderator, `${ROUTES.ADMIN_BLOG}/new`)).toBe(true);
    expect(canAccessAdminPath(moderator, ROUTES.ADMIN_PROFILE)).toBe(true);
  });

  it('defaults moderators to the first allowed page', () => {
    expect(getDefaultAdminPathForUser(moderator)).toBe(ROUTES.ADMIN_DASHBOARD);
    expect(
      getDefaultAdminPathForUser({
        role: USER_ROLES.MODERATOR,
        access: ['SUPPORT'],
      }),
    ).toBe(ROUTES.ADMIN_MESSAGES);
  });
});
