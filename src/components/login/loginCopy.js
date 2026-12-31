import { LOGIN_MIN_PASSWORD_LENGTH } from './loginData';

export const LOGIN_COPY = {
  seo: {
    title: 'Sign In',
    description: 'Sign in or create your Logoipsum account.',
  },
  dashboardSeo: {
    title: 'Dashboard Sign-In',
    description: 'Sign in to the Logoipsum admin dashboard.',
  },
  hero: {
    eyebrow: 'Logoipsum',
    title: 'Welcome back.',
    description:
      'Sign in to manage orders, book services, and access your account from one place.',
    dashboardTitle: 'Dashboard Sign-In.',
    dashboardDescription:
      'Sign in with your administrator credentials to manage bookings, services, customers, and support messages.',
  },
  form: {
    title: 'Sign in to your account',
    subtitle: 'Enter your credentials to continue.',
    dashboardTitle: 'Dashboard Sign-In',
    dashboardSubtitle: 'Enter your administrator credentials to access the dashboard.',
    emailLabel: 'Email Address',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    nameLabel: 'Full Name',
    namePlaceholder: 'Enter your full name',
    phoneLabel: 'Phone Number',
    phonePlaceholder: 'Enter your phone number',
    addressLabel: 'Address',
    addressPlaceholder: 'Enter your address',
    submit: 'Sign In',
    dashboardSubmit: 'Sign In to Dashboard',
    submitting: 'Signing in…',
    createSubmit: 'Create your Account',
    creating: 'Creating account…',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    createTitle: 'Create your Account',
    createSubtitle: 'Enter your details to create a new customer account.',
    switchToCreatePrompt: "Don't have an account?",
    switchToCreateAction: 'Create your Account',
    switchToLoginPrompt: 'Already have an account?',
    switchToLoginAction: 'Sign in',
    forgotPassword: 'Forgot password?',
  },

  validation: {
    nameRequired: 'Full name is required.',
    phoneRequired: 'Phone number is required.',
    addressRequired: 'Address is required.',
    emailRequired: 'Email is required.',
    emailInvalid: 'Please enter a valid email address.',
    passwordRequired: 'Password is required.',
    passwordTooShort: `Password must be at least ${LOGIN_MIN_PASSWORD_LENGTH} characters.`,
    minPasswordLength: LOGIN_MIN_PASSWORD_LENGTH,
    invalidCredentials: 'Invalid email or password.',
    registerFailed: 'Unable to create your account. Please try again.',
  },
  toasts: {
    loginSuccess: 'Logged in successfully!',
    registerSuccess: 'Account created successfully!',
  },
  footerNote: (year, appName) => `© ${year} ${appName}`,
};
