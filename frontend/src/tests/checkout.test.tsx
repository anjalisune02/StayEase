import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { Checkout } from '../pages/Checkout';
import { renderWithProviders } from './test-utils';
import { mockCustomerUser } from './mocks/data';

const checkoutPath =
  '/checkout?hotelId=hotel-1&roomId=room-1&checkIn=2027-02-10&checkOut=2027-02-12&rooms=1&adults=2';

describe('Checkout Form Validation & Mock Payment Flow', () => {
  it('validates guest form fields via Zod before submitting booking', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/checkout" element={<Checkout />} />
      </Routes>,
      {
        initialEntries: [checkoutPath],
        authenticatedUser: mockCustomerUser,
      }
    );

    const nameInput = await screen.findByPlaceholderText('e.g. Rohit Verma');
    const phoneInput = screen.getByPlaceholderText('+91 98765 43210');

    await user.clear(nameInput);
    await user.clear(phoneInput);
    await user.type(phoneInput, '123');
    await user.click(screen.getByRole('button', { name: /pay .* & confirm/i }));

    await waitFor(() => {
      expect(screen.getByText('Full name is required')).toBeInTheDocument();
      expect(screen.getByText('Valid 10-digit mobile number is required')).toBeInTheDocument();
    });

    expect(screen.queryByText('Payment & Reservation Complete')).not.toBeInTheDocument();
  });

  it('applies promo code STAYEASE10 and completes mock sandbox payment without real gateway calls', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/checkout" element={<Checkout />} />
      </Routes>,
      {
        initialEntries: [checkoutPath],
        authenticatedUser: mockCustomerUser,
      }
    );

    await waitFor(() => {
      expect(screen.getByText('Review & Complete Reservation')).toBeInTheDocument();
    });

    // Apply promo code STAYEASE10 (10% of 9000 = 900 -> total 10530 - 900 = 9630)
    await user.type(screen.getByPlaceholderText('e.g. STAYEASE10'), 'STAYEASE10');
    await user.click(screen.getByRole('button', { name: /^apply$/i }));

    await waitFor(() => {
      expect(screen.getByText('Voucher Discount (STAYEASE10)')).toBeInTheDocument();
    });
    expect(screen.getAllByText(/₹9,630/).length).toBeGreaterThanOrEqual(2);

    // Ensure mock payment option is selected
    const mockPayRadio = screen.getByRole('radio', { name: /stayease instant sandbox payment/i });
    expect(mockPayRadio).toBeChecked();

    await user.click(screen.getByRole('button', { name: /pay ₹9,630 & confirm/i }));

    await waitFor(() => {
      expect(screen.getByText('Payment & Reservation Complete')).toBeInTheDocument();
    });

    expect(screen.getByText('SE-202612-MOCK99')).toBeInTheDocument();
    expect(screen.getByText(/PAID/i)).toBeInTheDocument();
    expect(screen.getByText('Booking successfully confirmed! Receipt generated.')).toBeInTheDocument();
  });
});
