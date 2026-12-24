import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { CustomerDashboard } from '../pages/CustomerDashboard';
import { OwnerDashboard } from '../pages/OwnerDashboard';
import { renderWithProviders } from './test-utils';
import { mockCustomerUser, mockOwnerUser } from './mocks/data';

describe('Customer & Owner Dashboards', () => {
  describe('CustomerDashboard tabs and booking display', () => {
    it('displays customer bookings and switches between Wishlist, Notifications, and Profile tabs', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Routes>
          <Route path="/dashboard" element={<CustomerDashboard />} />
        </Routes>,
        {
          initialEntries: ['/dashboard'],
          authenticatedUser: mockCustomerUser,
        }
      );

      await waitFor(() => {
        expect(screen.getByText('#SE-202612-A1B2C3')).toBeInTheDocument();
      });
      expect(screen.getByText('The Emerald Courtyard Pune')).toBeInTheDocument();
      expect(screen.getByText('Deluxe Garden Room')).toBeInTheDocument();
      expect(screen.getByText('CONFIRMED')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /cancel booking/i })).toBeInTheDocument();

      // Switch to Wishlist tab
      await user.click(screen.getByRole('button', { name: /wishlist/i }));
      await waitFor(() => {
        expect(screen.getByText('Saved Wishlist Properties')).toBeInTheDocument();
      });
      expect(screen.getByText('Azure Sands Resort Goa')).toBeInTheDocument();

      // Switch to Notifications tab
      await user.click(screen.getByRole('button', { name: /notifications/i }));
      await waitFor(() => {
        expect(screen.getByText('Your Activity & Alerts')).toBeInTheDocument();
      });
      expect(screen.getByText('Booking Confirmed!')).toBeInTheDocument();

      // Switch to Profile tab and save changes
      await user.click(screen.getByRole('button', { name: /profile/i }));
      await waitFor(() => {
        expect(screen.getByText('Personal Information')).toBeInTheDocument();
      });
      expect(screen.getByDisplayValue(mockCustomerUser.email)).toBeDisabled();

      await user.click(screen.getByRole('button', { name: /save profile changes/i }));
      await waitFor(() => {
        expect(screen.getByText('Profile updated successfully')).toBeInTheDocument();
      });
    });
  });

  describe('OwnerDashboard tabs and booking display', () => {
    it('displays owner analytics KPIs and switches across Hotels, Rooms & Rates, and Bookings tabs', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Routes>
          <Route path="/owner" element={<OwnerDashboard />} />
        </Routes>,
        {
          initialEntries: ['/owner'],
          authenticatedUser: mockOwnerUser,
        }
      );

      await waitFor(() => {
        expect(screen.getByText('Owner Command Center')).toBeInTheDocument();
      });
      expect(screen.getByText('₹1,25,000')).toBeInTheDocument();
      expect(screen.getByText('82%')).toBeInTheDocument();
      expect(screen.getByText('12')).toBeInTheDocument();
      expect(screen.getByText('4.8')).toBeInTheDocument();

      // Hotels tab
      await user.click(screen.getByRole('button', { name: /^hotels$/i }));
      expect(screen.getByText('My Properties')).toBeInTheDocument();
      expect(screen.getByText('The Emerald Courtyard Pune')).toBeInTheDocument();
      expect(screen.getAllByText('Approved & Live').length).toBeGreaterThanOrEqual(1);

      // Rooms & Rates tab
      await user.click(screen.getByRole('button', { name: /rooms & rates/i }));
      expect(screen.getByText('Room Categories & Availability')).toBeInTheDocument();
      expect(screen.getByText('Deluxe Garden Room')).toBeInTheDocument();
      expect(screen.getByText('Royal Heritage Suite')).toBeInTheDocument();

      // Bookings tab
      await user.click(screen.getByRole('button', { name: /^bookings$/i }));
      expect(screen.getByText('Guest Bookings')).toBeInTheDocument();
      expect(screen.getByText('SE-202612-A1B2C3')).toBeInTheDocument();
      expect(screen.getByText('Rohit Verma')).toBeInTheDocument();
      expect(screen.getByText('CONFIRMED')).toBeInTheDocument();
    });
  });
});
