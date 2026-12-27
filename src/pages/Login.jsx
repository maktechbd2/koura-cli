import { memo } from 'react';
import { useLocation } from 'react-router-dom';
import LoginContent from '../components/login/LoginContent';
import { LOGIN_COPY } from '../components/login/loginCopy';
import { ROUTES } from '../config';
import { useSEO } from '../hooks/useSEO';

const Login = memo(() => {
  const { pathname } = useLocation();
  const isDashboardPortal = pathname === ROUTES.ADMIN_LOGIN;

  useSEO(isDashboardPortal ? LOGIN_COPY.dashboardSeo : LOGIN_COPY.seo);

  return <LoginContent />;
});

Login.displayName = 'Login';

export default Login;
