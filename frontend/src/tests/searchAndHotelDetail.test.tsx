import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Search } from '../pages/Search';
import { HotelDetail } from '../pages/HotelDetail';
import { renderWithProviders } from './test-utils';
import { mockCustomerUser } from './mocks/data';

function CheckoutSpy() {
  const location = useLocation();
  return <div data-testid="checkout-url">{location.pathname + location.search}</div>;
}

describe('Hotel Search, Filtering, Details & Room Selection', () => {
  describe('Search page & filter sidebar', () => {
    it('loads hotels and filters by city, star rating, property style, and amenities', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Routes>
          <Route path="/search" element={<Search />} />
        </Routes>,
        { initialEntries: ['/search'] }
      );

      await waitFor(() => {
        expect(screen.getByText('2 Verified Properties Available')).toBeInTheDocument();
      });
      expect(screen.getByText('The Emerald Courtyard Pune')).toBeInTheDocument();
      expect(screen.getByText('Azure Sands Resort Goa')).toBeInTheDocument();

      const selects = screen.getAllByRole('combobox');
      await user.selectOptions(selects[0], 'Pune');
      await user.click(screen.getByRole('button', { name: /5★/i }));
      await user.click(screen.getByRole('radio', { name: /boutique/i }));
      await user.click(screen.getByRole('checkbox', { name: /free high-speed wi-fi/i }));
      await user.click(screen.getByRole('button', { name: /apply filters/i }));

      await waitFor(() => {
        expect(screen.getByText('1 Verified Properties Available')).toBeInTheDocument();
      });
      expect(screen.getByText('The Emerald Courtyard Pune')).toBeInTheDocument();
      expect(screen.queryByText('Azure Sands Resort Goa')).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /reset/i }));
      await waitFor(() => {
        expect(screen.getByText('2 Verified Properties Available')).toBeInTheDocument();
      });
    });

    it('renders AI Smart Search explanation banner when smart=1 query param is active', async () => {
      renderWithProviders(
        <Routes>
          <Route path="/search" element={<Search />} />
        </Routes>,
        { initialEntries: ['/search?smart=1&q=hotel+in+Pune'] }
      );

      await waitFor(() => {
        expect(screen.getByText('AI Smart Search Processed')).toBeInTheDocument();
      });
      expect(screen.getByText('Filters derived from query: Located in Pune')).toBeInTheDocument();
      expect(screen.getByText('The Emerald Courtyard Pune')).toBeInTheDocument();
    });
  });

  describe('Hotel details & room selection', () => {
    it('loads hotel details, switches room selection, updates rate, and proceeds to checkout', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Routes>
          <Route path="/hotels/:id" element={<HotelDetail />} />
          <Route path="/checkout" element={<CheckoutSpy />} />
        </Routes>,
        {
          initialEntries: ['/hotels/emerald-courtyard-pune'],
          authenticatedUser: mockCustomerUser,
        }
      );

      await waitFor(() => {
        expect(screen.getByText('The Emerald Courtyard Pune')).toBeInTheDocument();
      });
      expect(screen.getByText('94/100 Overall')).toBeInTheDocument();
      expect(screen.getAllByText('Deluxe Garden Room').length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('Royal Heritage Suite')).toBeInTheDocument();

      // Default first room is selected, second room has "Select" button
      const selectButtons = screen.getAllByRole('button', { name: /^select$/i });
      expect(selectButtons).toHaveLength(1);
      await user.click(selectButtons[0]);

      // Second room is now selected; category summary & price reflect ₹7,500/night (2 nights = ₹15,000 + 12% + 5% = ₹17,550)
      expect(screen.getByText(/₹17,550/)).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /reserve & confirm stay/i }));

      await waitFor(() => {
        const checkoutUrl = screen.getByTestId('checkout-url').textContent || '';
        expect(checkoutUrl).toContain('/checkout?hotelId=hotel-1&roomId=room-2');
      });
    });
  });
});
