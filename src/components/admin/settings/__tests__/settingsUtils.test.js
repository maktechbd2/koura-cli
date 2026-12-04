import {
  formatModeratorAccessPreview,
  getModeratorCountLabel,
  getPaginationRangeLabel,
  getTotalPages,
  hasInviteErrors,
  paginateModerators,
  validateInviteEmail,
  validateInviteForm,
} from '../settingsUtils';
import { SETTINGS_COPY } from '../settingsCopy';
import { SETTINGS_MODERATOR_PAGE_SIZE } from '../settingsData';
import { SETTINGS_MODERATORS_FIXTURE } from './settingsModeratorFixtures';

describe('settingsUtils', () => {
  it('requires a non-empty invite email', () => {
    expect(validateInviteEmail('')).toBe(SETTINGS_COPY.invite.emailRequired);
    expect(validateInviteEmail('   ')).toBe(SETTINGS_COPY.invite.emailRequired);
  });

  it('rejects invalid invite emails inline', () => {
    expect(validateInviteEmail('not-an-email')).toBe(SETTINGS_COPY.invite.emailInvalid);
  });

  it('accepts a valid invite email', () => {
    expect(validateInviteEmail('moderator@example.com')).toBe('');
  });

  it('validates the full invite form for POST /api/settings/moderators', () => {
    expect(
      validateInviteForm({
        fullName: '',
        email: 'bad',
        phone: '',
        password: 'short',
      }),
    ).toEqual({
      fullName: SETTINGS_COPY.invite.fullNameRequired,
      email: SETTINGS_COPY.invite.emailInvalid,
      phone: SETTINGS_COPY.invite.phoneRequired,
      password: SETTINGS_COPY.invite.passwordMinLength,
    });

    expect(
      hasInviteErrors(
        validateInviteForm({
          fullName: 'Albert Flores',
          email: 'yoleho4807@bankours1.com',
          phone: '(239) 555-0108',
          password: 'Moderator@123',
        }),
      ),
    ).toBe(false);
  });

  it('builds the moderator count label from Figma copy', () => {
    expect(getModeratorCountLabel(7)).toBe('7 moderator');
  });

  it('previews long access lists without overflowing the table', () => {
    expect(
      formatModeratorAccessPreview(
        'Dashboard/ Overview, Bookings, Customers, Services',
      ),
    ).toEqual({
      preview: 'Dashboard/ Overview, Bookings +2',
      full: 'Dashboard/ Overview, Bookings, Customers, Services',
    });
  });

  it('paginates moderators without mutating the source list', () => {
    const pageOne = paginateModerators(SETTINGS_MODERATORS_FIXTURE, 1, SETTINGS_MODERATOR_PAGE_SIZE);

    expect(pageOne).toHaveLength(SETTINGS_MODERATOR_PAGE_SIZE);
    expect(pageOne[0].name).toBe('Albert Flores');
    expect(SETTINGS_MODERATORS_FIXTURE).toHaveLength(7);
  });

  it('builds the pagination range label', () => {
    expect(getPaginationRangeLabel(1, SETTINGS_MODERATOR_PAGE_SIZE, 7)).toBe(
      'Showing 1 to 7 of 7 results',
    );
    expect(getPaginationRangeLabel(1, SETTINGS_MODERATOR_PAGE_SIZE, 0)).toBe(
      'Showing 0 to 0 of 0 results',
    );
  });

  it('calculates total pages', () => {
    expect(getTotalPages(7, SETTINGS_MODERATOR_PAGE_SIZE)).toBe(1);
    expect(getTotalPages(8, SETTINGS_MODERATOR_PAGE_SIZE)).toBe(2);
  });
});
