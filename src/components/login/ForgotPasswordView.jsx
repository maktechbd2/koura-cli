import { Eye, EyeOff, KeyRound, Mail, ShieldCheck } from 'lucide-react';
import { APP_CONFIG } from '../../config';
import { FORGOT_PASSWORD_STEPS } from './forgotPasswordCopy';
import {
  LOGIN_ERROR_TEXT_CLASS,
  LOGIN_FIELD_CLASS,
  LOGIN_FOOTER_NOTE_CLASS,
  LOGIN_FORM_CARD_CLASS,
  LOGIN_FORM_ERROR_CLASS,
  LOGIN_FORM_FIELDS_CLASS,
  LOGIN_FORM_PANEL_CLASS,
  LOGIN_FORM_SUBTITLE_CLASS,
  LOGIN_FORM_TITLE_CLASS,
  LOGIN_INPUT_CLASS,
  LOGIN_INPUT_ERROR_CLASS,
  LOGIN_LABEL_CLASS,
  LOGIN_MODE_HEADING_CLASS,
  LOGIN_MODE_SWITCH_BUTTON_CLASS,
  LOGIN_MODE_SWITCH_CLASS,
  LOGIN_PASSWORD_TOGGLE_CLASS,
  LOGIN_PASSWORD_WRAP_CLASS,
  LOGIN_SUBMIT_BUTTON_CLASS,
} from './loginData';

const StepIcon = ({ step }) => {
  if (step === FORGOT_PASSWORD_STEPS.OTP) {
    return <ShieldCheck size={18} aria-hidden="true" />;
  }

  if (step === FORGOT_PASSWORD_STEPS.RESET) {
    return <KeyRound size={18} aria-hidden="true" />;
  }

  return <Mail size={18} aria-hidden="true" />;
};

const ForgotPasswordView = ({
  copy,
  step,
  email,
  otp,
  password,
  confirmPassword,
  showPassword,
  errors,
  isLoading,
  isResending,
  onEmailChange,
  onOtpChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onTogglePasswordVisibility,
  onResendOtp,
  onBackToLogin,
  onSubmit,
}) => {
  const stepCopy = copy[step];
  const subtitle =
    step === FORGOT_PASSWORD_STEPS.OTP ? stepCopy.subtitle(email) : stepCopy.subtitle;
  const submitLabel = isLoading ? stepCopy.submitting : stepCopy.submit;

  return (
    <section className={LOGIN_FORM_PANEL_CLASS} aria-label={stepCopy.title}>
      <div className={LOGIN_FORM_CARD_CLASS}>
        <div key={step} className={LOGIN_MODE_HEADING_CLASS}>
          <h2 className={LOGIN_FORM_TITLE_CLASS}>{stepCopy.title}</h2>
          <p className={LOGIN_FORM_SUBTITLE_CLASS}>{subtitle}</p>
        </div>

        {errors.form ? (
          <div role="alert" className={`${LOGIN_FORM_ERROR_CLASS} mt-6`}>
            {errors.form}
          </div>
        ) : null}

        <form onSubmit={onSubmit} noValidate className="mt-8">
          <div className={LOGIN_FORM_FIELDS_CLASS}>
            {step === FORGOT_PASSWORD_STEPS.EMAIL ? (
              <div className={LOGIN_FIELD_CLASS}>
                <label htmlFor="forgot-email" className={LOGIN_LABEL_CLASS}>
                  {stepCopy.emailLabel}
                </label>
                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={onEmailChange}
                  placeholder={stepCopy.emailPlaceholder}
                  aria-invalid={!!errors.email}
                  className={`${LOGIN_INPUT_CLASS} ${errors.email ? LOGIN_INPUT_ERROR_CLASS : ''}`}
                />
                {errors.email ? (
                  <p className={LOGIN_ERROR_TEXT_CLASS}>{errors.email}</p>
                ) : null}
              </div>
            ) : null}

            {step === FORGOT_PASSWORD_STEPS.OTP ? (
              <div className={LOGIN_FIELD_CLASS}>
                <label htmlFor="forgot-otp" className={LOGIN_LABEL_CLASS}>
                  {stepCopy.otpLabel}
                </label>
                <input
                  id="forgot-otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={onOtpChange}
                  placeholder={stepCopy.otpPlaceholder}
                  aria-invalid={!!errors.otp}
                  className={`${LOGIN_INPUT_CLASS} ${errors.otp ? LOGIN_INPUT_ERROR_CLASS : ''}`}
                />
                {errors.otp ? <p className={LOGIN_ERROR_TEXT_CLASS}>{errors.otp}</p> : null}
              </div>
            ) : null}

            {step === FORGOT_PASSWORD_STEPS.RESET ? (
              <>
                <div className={LOGIN_FIELD_CLASS}>
                  <label htmlFor="forgot-password" className={LOGIN_LABEL_CLASS}>
                    {stepCopy.passwordLabel}
                  </label>
                  <div className={LOGIN_PASSWORD_WRAP_CLASS}>
                    <input
                      id="forgot-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={onPasswordChange}
                      placeholder={stepCopy.passwordPlaceholder}
                      aria-invalid={!!errors.password}
                      className={`${LOGIN_INPUT_CLASS} pr-11 ${errors.password ? LOGIN_INPUT_ERROR_CLASS : ''}`}
                    />
                    <button
                      type="button"
                      onClick={onTogglePasswordVisibility}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className={LOGIN_PASSWORD_TOGGLE_CLASS}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.password ? (
                    <p className={LOGIN_ERROR_TEXT_CLASS}>{errors.password}</p>
                  ) : null}
                </div>

                <div className={LOGIN_FIELD_CLASS}>
                  <label htmlFor="forgot-confirm-password" className={LOGIN_LABEL_CLASS}>
                    {stepCopy.confirmPasswordLabel}
                  </label>
                  <input
                    id="forgot-confirm-password"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={onConfirmPasswordChange}
                    placeholder={stepCopy.confirmPasswordPlaceholder}
                    aria-invalid={!!errors.confirmPassword}
                    className={`${LOGIN_INPUT_CLASS} ${errors.confirmPassword ? LOGIN_INPUT_ERROR_CLASS : ''}`}
                  />
                  {errors.confirmPassword ? (
                    <p className={LOGIN_ERROR_TEXT_CLASS}>{errors.confirmPassword}</p>
                  ) : null}
                </div>
              </>
            ) : null}

            <button type="submit" disabled={isLoading} className={LOGIN_SUBMIT_BUTTON_CLASS}>
              {isLoading ? (
                <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <StepIcon step={step} />
              )}
              {submitLabel}
            </button>
          </div>
        </form>

        {step === FORGOT_PASSWORD_STEPS.OTP ? (
          <p className={LOGIN_MODE_SWITCH_CLASS}>
            Didn&apos;t get a code?{' '}
            <button
              type="button"
              onClick={onResendOtp}
              disabled={isResending}
              className={LOGIN_MODE_SWITCH_BUTTON_CLASS}
            >
              {isResending ? stepCopy.resending : stepCopy.resend}
            </button>
          </p>
        ) : (
          <p className={LOGIN_MODE_SWITCH_CLASS}>
            <button
              type="button"
              onClick={onBackToLogin}
              className={LOGIN_MODE_SWITCH_BUTTON_CLASS}
            >
              {copy.backToLogin}
            </button>
          </p>
        )}

        {step === FORGOT_PASSWORD_STEPS.OTP ? (
          <p className={`${LOGIN_MODE_SWITCH_CLASS} mt-3`}>
            <button
              type="button"
              onClick={onBackToLogin}
              className={LOGIN_MODE_SWITCH_BUTTON_CLASS}
            >
              {copy.backToLogin}
            </button>
          </p>
        ) : null}

        <p className={LOGIN_FOOTER_NOTE_CLASS}>
          {`© ${new Date().getFullYear()} ${APP_CONFIG.NAME}`}
        </p>
      </div>
    </section>
  );
};

export default ForgotPasswordView;
