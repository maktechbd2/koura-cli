import React from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import authReducer from '../../../store/slices/authSlice';
import cartReducer from '../../../store/slices/cartSlice';
import { CATALOG_COLLECTIONS } from '../catalogRegistry';
import { buildServiceDetailsRoute } from '../../../config';

// Shared category-page checks, run with each category's actual services.
export const catalogPageContract = (Component, title) => {
  const collection = CATALOG_COLLECTIONS.find((item) => item.title === title);
  const first = collection.services[0];
  const renderPage = () => {
    const store = configureStore({ reducer: { auth: authReducer, cart: cartReducer } });
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[collection.path]}>
          <Component />
        </MemoryRouter>
      </Provider>,
    );
    return store;
  };
  afterEach(cleanup);
  describe(`${title} storefront`, () => {
    it('shows the shared chrome, promotion, and services immediately', () => {
      renderPage();
      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
      expect(
        screen.getByRole('region', { name: `${title} service promotion` }),
      ).toBeInTheDocument();
      expect(screen.getAllByRole('article')).toHaveLength(Math.min(20, collection.services.length));
      expect(screen.getByRole('contentinfo')).toBeInTheDocument();
      expect(
        within(screen.getByRole('navigation', { name: 'Service categories' })).getByRole('link', {
          name: title,
        }),
      ).toHaveAttribute('aria-current', 'page');
    });
    it('filters a service type from the sidebar and supports removing it', async () => {
      const user = userEvent.setup();
      renderPage();
      await user.click(screen.getByDisplayValue(first.category));
      const expected = collection.services.filter((service) => service.category === first.category);
      expect(screen.getAllByRole('article')).toHaveLength(Math.min(20, expected.length));
      await user.click(screen.getByRole('button', { name: 'Remove service type filter' }));
      expect(screen.getAllByRole('article')).toHaveLength(Math.min(20, collection.services.length));
    });
    it('shows review filters without a price range and clears the selection', async () => {
      const user = userEvent.setup();
      renderPage();
      expect(screen.queryByRole('group', { name: 'Price Range' })).not.toBeInTheDocument();
      await user.click(screen.getByDisplayValue('4.5'));
      expect(screen.getAllByRole('article')).toHaveLength(
        Math.min(
          20,
          collection.services.filter(
            (service) => parseFloat(service.rating) >= 4.5,
          ).length,
        ),
      );
      await user.click(screen.getByRole('button', { name: 'Clear all' }));
      expect(screen.getByDisplayValue('0')).toBeChecked();
    });
    it('sorts a selected service type by price', async () => {
      const user = userEvent.setup();
      renderPage();
      await user.click(screen.getByDisplayValue(first.category));
      await user.selectOptions(
        screen.getByRole('combobox', { name: 'Sort services' }),
        'price-high',
      );
      const expected = collection.services
        .filter((service) => service.category === first.category)
        .sort((a, b) => b.price - a.price)[0];
      expect(screen.getAllByRole('article')[0]).toHaveAttribute(
        'data-testid',
        `services-card-${expected.id}`,
      );
    });
    it('keeps cart actions and correct service detail links', async () => {
      const user = userEvent.setup();
      const store = renderPage();
      await user.click(screen.getByDisplayValue(first.category));
      const article = screen.getByTestId(`services-card-${first.id}`);
      expect(within(article).getByRole('link', { name: `View ${first.title}` })).toHaveAttribute(
        'href',
        buildServiceDetailsRoute(first.id, first.category),
      );
      await user.click(within(article).getByRole('button', { name: `Add ${first.title} to cart` }));
      expect(store.getState().cart.items[0].id).toBe(first.id);
    });
    it('recovers from an empty search', async () => {
      const user = userEvent.setup();
      renderPage();
      await user.type(screen.getAllByRole('searchbox')[0], 'no_matching_service_12345');
      await user.click(screen.getAllByRole('button', { name: 'Submit service search' })[0]);
      expect(screen.getByRole('heading', { name: 'No matching services' })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Reset results' }));
      expect(screen.getAllByRole('article').length).toBeGreaterThan(0);
    });
  });
};
