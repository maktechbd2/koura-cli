import { memo, useCallback, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ALL_CATALOG_SERVICES } from '../catalog/catalogRegistry';
import LandingFooter from '../home/LandingFooter';
import LandingHeader from '../home/LandingHeader';
import useLandingSearch from '../../hooks/useLandingSearch';
import useForgotPassword from '../../hooks/useForgotPassword';
import useLogin from '../../hooks/useLogin';
import useScrollToTop from '../../hooks/useScrollToTop';
import ForgotPasswordView from './ForgotPasswordView';
import LoginView from './LoginView';
import {
  LOGIN_HERO_CLASS,
  LOGIN_HERO_DESCRIPTION_CLASS,
  LOGIN_HERO_EYEBROW_CLASS,
  LOGIN_HERO_GLOW_CLASS,
  LOGIN_HERO_GLOW_SECONDARY_CLASS,
  LOGIN_HERO_TITLE_CLASS,
  LOGIN_MAIN_CLASS,
  LOGIN_PAGE_CLASS,
  LOGIN_SHELL_CLASS,
} from './loginData';
import { LOGIN_COPY } from './loginCopy';


const ForgotHeroPanel = () => (
  <section className={LOGIN_HERO_CLASS} aria-label={LOGIN_COPY.hero.eyebrow}>
    <div className={LOGIN_HERO_GLOW_CLASS} aria-hidden="true" />
    <div className={LOGIN_HERO_GLOW_SECONDARY_CLASS} aria-hidden="true" />
    <div>
      <p className={LOGIN_HERO_EYEBROW_CLASS}>{LOGIN_COPY.hero.eyebrow}</p>
      <h1 className={LOGIN_HERO_TITLE_CLASS}>Reset your password.</h1>
      <p className={LOGIN_HERO_DESCRIPTION_CLASS}>
        Verify your email with a one-time code, then set a new password for your account.
      </p>
    </div>
  </section>
);

const LoginContent = memo(() => {
  useScrollToTop();

  const location = useLocation();
  const [isForgotMode, setIsForgotMode] = useState(() =>
    Boolean(location.state?.forgotPassword),
  );
  const { searchValue, handleSearchChange, handleSearchSubmit } =
    useLandingSearch(ALL_CATALOG_SERVICES);
  const loginProps = useLogin();


  const handleExitForgot = useCallback(() => {
    setIsForgotMode(false);
  }, []);

  const forgotProps = useForgotPassword({
    onBackToLogin: handleExitForgot,
    onCompleted: handleExitForgot,
  });

  const handleOpenForgot = useCallback(() => {
    setIsForgotMode(true);
  }, []);

  return (
    <div className={LOGIN_PAGE_CLASS}>
      <LandingHeader
        searchValue={searchValue}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
      />
      <main className={LOGIN_MAIN_CLASS}>
        {isForgotMode ? (
          <div className={LOGIN_SHELL_CLASS}>
            <ForgotHeroPanel />
            <ForgotPasswordView {...forgotProps} />
          </div>
        ) : (
          <LoginView {...loginProps} onForgotPassword={handleOpenForgot} />
        )}
      </main>
      <LandingFooter />
    </div>
  );
});

LoginContent.displayName = 'LoginContent';

export default LoginContent;
