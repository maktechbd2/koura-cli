import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import Sidebar from "./adminSidebar/Sidebar";
import { ROUTES } from "../../../config";
import { selectUser } from "../../../store/slices/authSlice";
import {
  canAccessAdminPath,
  getDefaultAdminPathForUser,
} from "../../../utils/adminAccess";
import {
  SIDEBAR_COPY,
  SIDEBAR_LOGO_HEIGHT_PX,
  SIDEBAR_LOGO_SRC,
  SIDEBAR_LOGO_WIDTH_PX,
  SIDEBAR_MOBILE_LOGO_HEIGHT_CLASS,
} from "./adminSidebar/sidebarNav";

const Layout = () => {
  const user = useSelector(selectUser);
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);

  if (!canAccessAdminPath(user, location.pathname)) {
    return <Navigate to={getDefaultAdminPathForUser(user)} replace />;
  }

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  return (
    <div className="flex h-dvh overflow-hidden bg-gray-50">
      <div
        className={`fixed inset-0 z-20 bg-black/40 backdrop-blur-sm lg:hidden transition-opacity duration-300 ${
          sidebarOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="sidebar"
        aria-label="Sidebar navigation"
        className={`
          fixed inset-y-0 left-0 z-30 w-72 transform transition-all duration-300 ease-in-out
          lg:relative lg:z-auto lg:shrink-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          ${desktopOpen ? "lg:translate-x-0 lg:w-72" : "lg:translate-x-0 lg:w-16"}
        `}
      >
        <Sidebar
          onClose={() => setSidebarOpen(false)}
          onDesktopClose={() => setDesktopOpen(false)}
          onAutoCollapse={() => setDesktopOpen(false)}
          isCollapsed={!desktopOpen}
          onExpand={() => setDesktopOpen(true)}
        />
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="lg:hidden flex items-center gap-3 h-14 px-4 bg-white border-b border-gray-100 shrink-0">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-expanded={sidebarOpen}
            aria-controls="sidebar"
            aria-label="Open navigation"
            className="p-2 -ml-1 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <Link to={ROUTES.HOME} aria-label={SIDEBAR_COPY.homeLabel} className="min-w-0 shrink-0">
            <img
              src={SIDEBAR_LOGO_SRC}
              alt={SIDEBAR_COPY.logoAlt}
              width={SIDEBAR_LOGO_WIDTH_PX}
              height={SIDEBAR_LOGO_HEIGHT_PX}
              fetchpriority="high"
              className={`${SIDEBAR_MOBILE_LOGO_HEIGHT_CLASS} w-auto max-w-[180px] object-contain`}
            />
          </Link>
        </header>

        {/* Scrollable page area — data-lenis-prevent stops Lenis hijacking this scroll container */}
        <div
          className="scrollbar-services-ash min-h-0 flex-1 overflow-y-auto overscroll-y-contain"
          data-lenis-prevent
        >
          {/* Content-sized only — min-h-ful / h-full here stretched every admin page. */}
          <div className="w-full px-6 py-5 sm:px-8 sm:py-6 lg:px-10 lg:py-8">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
