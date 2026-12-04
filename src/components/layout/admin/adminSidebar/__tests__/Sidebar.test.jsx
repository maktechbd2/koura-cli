import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Sidebar from '../Sidebar';
import { ROUTES } from '../../../../../config';
import authReducer from '../../../../../store/slices/authSlice';
import { SIDEBAR_NAV_GROUPS, SIDEBAR_COPY } from '../sidebarNav';

const renderSidebar = (
  initialPath = ROUTES.ADMIN_CATEGORIES,
  user = { name: 'Atik Adnan', email: 'atik@example.com', role: 'admin' },
) => {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        user,
        token: 'token',
        isAuthenticated: true,
      },
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Sidebar
          onClose={jest.fn()}
          onDesktopClose={jest.fn()}
          onAutoCollapse={jest.fn()}
          isCollapsed={false}
          onExpand={jest.fn()}
        />
      </MemoryRouter>
    </Provider>,
  );
};

describe('Sidebar Figma navigation', () => {
  it('renders the Logoipsum brand logo linked to the home page', () => {
    renderSidebar();

    const homeLink = screen.getByRole('link', { name: SIDEBAR_COPY.homeLabel });
    expect(homeLink).toHaveAttribute('href', ROUTES.HOME);

    const logo = homeLink.querySelector('img');
    expect(logo).toHaveAttribute('src', '/assets/admin/sidebar-logo.svg');
    expect(logo).toHaveAttribute('width', '220');
    expect(logo).toHaveAttribute('height', '40');
  });

  it('renders MAIN, MANAGEMENT, and OTHER section labels', () => {
    renderSidebar();

    expect(screen.getByText(SIDEBAR_COPY.main)).toBeInTheDocument();
    expect(screen.getByText(SIDEBAR_COPY.management)).toBeInTheDocument();
    expect(screen.getByText(SIDEBAR_COPY.other)).toBeInTheDocument();
  });

  it('includes Reviews in MANAGEMENT with an active route', () => {
    renderSidebar(ROUTES.ADMIN_REVIEWS);

    const reviewsLink = screen.getByRole('link', { name: /Reviews/i });
    expect(reviewsLink).toHaveAttribute('href', ROUTES.ADMIN_REVIEWS);
    expect(reviewsLink.className).toContain('bg-[#fff1eb]');
  });

  it('includes Ads Management in MANAGEMENT with an active route', () => {
    renderSidebar(ROUTES.ADMIN_ADS);

    const adsLink = screen.getByRole('link', { name: /Ads Management/i });
    expect(adsLink).toHaveAttribute('href', ROUTES.ADMIN_ADS);
    expect(adsLink.className).toContain('bg-[#fff1eb]');
  });

  it('includes Settings in OTHER with an active route', () => {
    renderSidebar(ROUTES.ADMIN_SETTINGS);

    const settingsLink = screen.getByRole('link', { name: /Settings/i });
    expect(settingsLink).toHaveAttribute('href', ROUTES.ADMIN_SETTINGS);
    expect(settingsLink.className).toContain('bg-[#fff1eb]');
  });

  it('exposes the Figma management items in nav config', () => {
    const management = SIDEBAR_NAV_GROUPS.find((group) => group.id === 'management');
    const names = management.items.map((item) => item.name);

    expect(names).toEqual([
      'Categories',
      'Reviews',
      'Blog Post',
      'Ads Management',
    ]);
  });

  it('shows only granted pages for moderators', () => {
    renderSidebar(ROUTES.ADMIN_REVIEWS, {
      name: 'Est sit',
      email: 'mod@test.com',
      role: 'moderator',
      access: ['OVERVIEW', 'REVIEWS', 'SUPPORT'],
    });

    expect(screen.getByRole('link', { name: /Overview/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Reviews/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Support/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Profile/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Settings/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Customers/i })).not.toBeInTheDocument();
    expect(screen.getByText(SIDEBAR_COPY.moderatorRole)).toBeInTheDocument();
  });
});
