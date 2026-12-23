import { Toaster } from 'react-hot-toast';
import { useLocation } from 'react-router-dom';
import { ROUTES, TOAST_CONFIG } from '../../config';

const isAdminPath = (pathname) =>
  pathname === ROUTES.ADMIN || pathname.startsWith(`${ROUTES.ADMIN}/`);

const AppToaster = () => {
  const { pathname } = useLocation();
  const top = isAdminPath(pathname)
    ? TOAST_CONFIG.ADMIN_OFFSET_TOP
    : TOAST_CONFIG.PUBLIC_OFFSET_TOP;

  return (
    <Toaster
      toasterId={TOAST_CONFIG.TOASTER_ID}
      position={TOAST_CONFIG.POSITION}
      containerStyle={{ top, right: TOAST_CONFIG.OFFSET_RIGHT }}
      toastOptions={{ duration: TOAST_CONFIG.DURATION }}
    />
  );
};

export default AppToaster;
