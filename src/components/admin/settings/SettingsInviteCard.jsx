import { memo } from 'react';
import { SETTINGS_COPY } from './settingsCopy';
import {
  SETTINGS_INVITE_ACTIONS_CLASS,
  SETTINGS_INVITE_BUTTON_CLASS,
  SETTINGS_INVITE_CARD_CLASS,
  SETTINGS_INVITE_DESCRIPTION_CLASS,
  SETTINGS_INVITE_FIELD_CLASS,
  SETTINGS_INVITE_FIELD_WRAP_CLASS,
  SETTINGS_INVITE_FORM_CLASS,
  SETTINGS_INVITE_TITLE_CLASS,
} from './settingsData';
import { EMPTY_INVITE_ERRORS, EMPTY_INVITE_FORM } from './settingsUtils';

const InviteField = ({
  id,
  label,
  type = 'text',
  name,
  value,
  placeholder,
  autoComplete,
  error,
  disabled,
  onChange,
}) => (
  <div className={SETTINGS_INVITE_FIELD_WRAP_CLASS}>
    <label className="sr-only" htmlFor={id}>
      {label}
    </label>
    <input
      id={id}
      type={type}
      name={name}
      autoComplete={autoComplete}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      className={SETTINGS_INVITE_FIELD_CLASS}
    />
    {error ? (
      <p id={`${id}-error`} className="text-sm text-red-600" role="alert">
        {error}
      </p>
    ) : null}
  </div>
);

const SettingsInviteCard = memo(
  ({
    copy = SETTINGS_COPY,
    inviteForm = EMPTY_INVITE_FORM,
    inviteErrors = EMPTY_INVITE_ERRORS,
    isSendingInvite = false,
    onInviteFieldChange,
    onSendInvite,
  }) => (
    <section className={SETTINGS_INVITE_CARD_CLASS} aria-labelledby="settings-invite-title">
      <h2 id="settings-invite-title" className={SETTINGS_INVITE_TITLE_CLASS}>
        {copy.invite.title}
      </h2>

      <div className={SETTINGS_INVITE_DESCRIPTION_CLASS}>
        <p className="mb-0 leading-6">{copy.invite.descriptionLineOne}</p>
        <p className="leading-6">{copy.invite.descriptionLineTwo}</p>
      </div>

      <form className={SETTINGS_INVITE_FORM_CLASS} onSubmit={onSendInvite} noValidate>
        <InviteField
          id="settings-invite-full-name"
          label={copy.invite.fullNameLabel}
          name="fullName"
          value={inviteForm.fullName}
          placeholder={copy.invite.fullNamePlaceholder}
          autoComplete="name"
          error={inviteErrors.fullName}
          disabled={isSendingInvite}
          onChange={onInviteFieldChange}
        />
        <InviteField
          id="settings-invite-email"
          label={copy.invite.emailLabel}
          type="email"
          name="email"
          value={inviteForm.email}
          placeholder={copy.invite.emailPlaceholder}
          autoComplete="email"
          error={inviteErrors.email}
          disabled={isSendingInvite}
          onChange={onInviteFieldChange}
        />
        <InviteField
          id="settings-invite-phone"
          label={copy.invite.phoneLabel}
          type="tel"
          name="phone"
          value={inviteForm.phone}
          placeholder={copy.invite.phonePlaceholder}
          autoComplete="tel"
          error={inviteErrors.phone}
          disabled={isSendingInvite}
          onChange={onInviteFieldChange}
        />
        <InviteField
          id="settings-invite-password"
          label={copy.invite.passwordLabel}
          type="password"
          name="password"
          value={inviteForm.password}
          placeholder={copy.invite.passwordPlaceholder}
          autoComplete="new-password"
          error={inviteErrors.password}
          disabled={isSendingInvite}
          onChange={onInviteFieldChange}
        />

        <div className={SETTINGS_INVITE_ACTIONS_CLASS}>
          <button
            type="submit"
            className={SETTINGS_INVITE_BUTTON_CLASS}
            disabled={isSendingInvite}
          >
            {isSendingInvite ? copy.invite.sendingLabel : copy.invite.sendLabel}
          </button>
        </div>
      </form>
    </section>
  ),
);

SettingsInviteCard.displayName = 'SettingsInviteCard';

export default SettingsInviteCard;
