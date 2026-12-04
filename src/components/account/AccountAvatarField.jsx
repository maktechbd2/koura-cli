import React, { memo } from 'react';
import { Camera, User } from 'lucide-react';
import {
  ACCOUNT_AVATAR_IMAGE_CLASS,
  ACCOUNT_AVATAR_PLACEHOLDER_CLASS,
  ACCOUNT_AVATAR_WRAP_CLASS,
  ACCOUNT_CAMERA_BUTTON_CLASS,
  ACCOUNT_CAMERA_BUTTON_SIZE_PX,
  ACCOUNT_AVATAR_ICON_SIZE_PX,
} from './accountData';

const AccountAvatarField = memo(
  ({ avatarUrl, avatarAlt, inputRef, buttonLabel, onButtonClick, onFileChange }) => (
    <div className={`account-avatar-field ${ACCOUNT_AVATAR_WRAP_CLASS}`}>
      <div className="account-avatar-image-wrap">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={avatarAlt}
            width={176}
            height={176}
            className={ACCOUNT_AVATAR_IMAGE_CLASS}
          />
        ) : (
          <div
            role="img"
            aria-label={avatarAlt}
            className={ACCOUNT_AVATAR_PLACEHOLDER_CLASS}
          >
            <User size={ACCOUNT_AVATAR_ICON_SIZE_PX} className="text-[#989da1]" aria-hidden="true" />
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={onFileChange}
          className="sr-only"
          tabIndex={-1}
        />
        <button
          type="button"
          onClick={onButtonClick}
          aria-label={buttonLabel}
          className={ACCOUNT_CAMERA_BUTTON_CLASS}
        >
          <Camera size={ACCOUNT_CAMERA_BUTTON_SIZE_PX - 16} aria-hidden="true" />
        </button>
      </div>
      <div className="account-avatar-copy">
        <h3>Profile photo</h3>
        <p>Update the photo shown on your account.</p>
      </div>
    </div>
  ),
);

AccountAvatarField.displayName = 'AccountAvatarField';

export default AccountAvatarField;
