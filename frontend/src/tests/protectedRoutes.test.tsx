import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router-dom';
import { HotelDetail } from '../pages/HotelDetail';
import { Login } from '../pages/Auth/Login';
import { Checkout } from '../pages/Checkout';
import { AdminDashboard } from '../pages/AdminDashboard';
import { Navbar } from '../components/Navbar';
import { renderWithProviders } from './test-utils';
import { mockAdminUser, mockCustomerUser, mockOwnerUser } from './mocks/data';

function CheckoutLocationEcho() {
  const location = useLocation();
  return <div data-testid="checkout-route">{location.pathname + location.search}</div>;
}

describe('Protected Route & Role Navigation Behavior', () => {
  it('redirects unauthenticated traveler from HotelDetail checkout to /login?redirect=checkout and restores bookingIntent after login', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/hotels/:id" element={<HotelDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/checkout" element={<CheckoutLocationEcho />} />
      </Routes>,
      { initialEntries: ['/hotels/emerald-courtyard-pune'] }
    );

    const reserveBtn = await screen.findByRole('button', { name: /reserve & confirm stay/i });
    await user.click(reserveBtn);

    await waitFor(() => {
      expect(screen.getByText('Sign In to Your Account')).toBeInTheDocument();
    });

    const savedIntent = sessionStorage.getItem('bookingIntent');
    expect(savedIntent).not.toBeNull();
    expect(JSON.parse(savedIntent || '{}').hotelId).toBe('hotel-1');

    await user.type(screen.getByPlaceholderText('you@domain.com'), mockCustomerUser.email);
    await user.type(screen.getByPlaceholderText('••••••••'), 'ValidPass123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      const routeText = screen.getByTestId('checkout-route').textContent || '';
      expect(routeText).toContain('/checkout?hotelId=hotel-1&roomId=room-1');
    });
  });

  it('redirects /checkout without hotelId and roomId params back to /search', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/search" element={<div>Search Fallback Page</div>} />
      </Routes>,
      {
        initialEntries: ['/checkout'],
        authenticatedUser: mockCustomerUser,
      }
    );

    await waitFor(() => {
      expect(screen.getByText('Search Fallback Page')).toBeInTheDocument();
    });
  });

  it('restricts owner and admin navigation links in Navbar by user role', async () => {
    const user = userEvent.setup();
    const { unmount } = renderWithProviders(<Navbar />, {
      authenticatedUser: mockCustomerUser,
    });

    await user.click(await screen.findByRole('button', { name: /rohit/i }));
    expect(screen.getByText('My Bookings & Stays')).toBeInTheDocument();
    expect(screen.queryByText('Owner Analytics Portal')).not.toBeInTheDocument();
    expect(screen.queryByText('Admin Control Console')).not.toBeInTheDocument();
    unmount();

    localStorage.clear();
    const ownerRender = renderWithProviders(<Navbar />, {
      authenticatedUser: mockOwnerUser,
    });
    await user.click(await screen.findByRole('button', { name: /rajesh/i }));
    expect(screen.getByText('Owner Analytics Portal')).toBeInTheDocument();
    expect(screen.queryByText('Admin Control Console')).not.toBeInTheDocument();
    ownerRender.unmount();

    localStorage.clear();
    renderWithProviders(<Navbar />, {
      authenticatedUser: mockAdminUser,
    });
    await user.click(await screen.findByRole('button', { name: /aditi/i }));
    expect(screen.getByText('Owner Analytics Portal')).toBeInTheDocument();
    expect(screen.getByText('Admin Control Console')).toBeInTheDocument();
  });

  it('handles 403 unauthorized error gracefully when non-admin accesses AdminDashboard', async () => {
    renderWithProviders(<AdminDashboard />, {
      authenticatedUser: mockCustomerUser,
    });

    await waitFor(() => {
      expect(screen.getByText('Could not load administrative data')).toBeInTheDocument();
    });
  });
});
