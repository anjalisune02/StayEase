import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { Login } from '../pages/Auth/Login';
import { Register } from '../pages/Auth/Register';
import { Navbar } from '../components/Navbar';
import { renderWithProviders } from './test-utils';
import { mockAdminUser, mockCustomerUser, mockOwnerUser } from './mocks/data';

describe('Authentication Flows (Login, Register, Logout, Error Handling)', () => {
  describe('Login form validation & authentication', () => {
    it('enforces required email and password inputs before submitting', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Routes>
          <Route path="/login" element={<Login />} />
        </Routes>,
        { initialEntries: ['/login'] }
      );

      const emailInput = screen.getByPlaceholderText('you@domain.com') as HTMLInputElement;
      const passwordInput = screen.getByPlaceholderText('••••••••') as HTMLInputElement;

      expect(emailInput).toBeRequired();
      expect(passwordInput).toBeRequired();
      expect(emailInput.checkValidity()).toBe(false);
      expect(passwordInput.checkValidity()).toBe(false);

      await user.click(screen.getByRole('button', { name: /sign in/i }));
      expect(localStorage.getItem('accessToken')).toBeNull();
    });

    it('logs in a customer and redirects to /dashboard with persisted tokens', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<div>Customer Dashboard Page</div>} />
        </Routes>,
        { initialEntries: ['/login'] }
      );

      await user.type(screen.getByPlaceholderText('you@domain.com'), mockCustomerUser.email);
      await user.type(screen.getByPlaceholderText('••••••••'), 'ValidPass123!');
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(screen.getByText('Customer Dashboard Page')).toBeInTheDocument();
      });

      expect(localStorage.getItem('accessToken')).toBe('mock-customer-token');
      expect(localStorage.getItem('refreshToken')).toBeNull();
      expect(JSON.parse(localStorage.getItem('user') || '{}').email).toBe(mockCustomerUser.email);
      expect(screen.getByText(/welcome back, rohit verma!/i)).toBeInTheDocument();
    });

    it('redirects OWNER to /owner and ADMIN to /admin on login', async () => {
      const user = userEvent.setup();
      const { unmount } = renderWithProviders(
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/owner" element={<div>Owner Portal Page</div>} />
        </Routes>,
        { initialEntries: ['/login'] }
      );

      await user.type(screen.getByPlaceholderText('you@domain.com'), mockOwnerUser.email);
      await user.type(screen.getByPlaceholderText('••••••••'), 'ValidPass123!');
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(screen.getByText('Owner Portal Page')).toBeInTheDocument();
      });
      unmount();

      localStorage.clear();
      renderWithProviders(
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<div>Admin Console Page</div>} />
        </Routes>,
        { initialEntries: ['/login'] }
      );

      await user.type(screen.getByPlaceholderText('you@domain.com'), mockAdminUser.email);
      await user.type(screen.getByPlaceholderText('••••••••'), 'ValidPass123!');
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(screen.getByText('Admin Console Page')).toBeInTheDocument();
      });
    });

    it('displays API error message on invalid credentials without storing session', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<div>Customer Dashboard Page</div>} />
        </Routes>,
        { initialEntries: ['/login'] }
      );

      await user.type(screen.getByPlaceholderText('you@domain.com'), mockCustomerUser.email);
      await user.type(screen.getByPlaceholderText('••••••••'), 'WrongPassword!');
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
      });

      expect(localStorage.getItem('accessToken')).toBeNull();
      expect(screen.queryByText('Customer Dashboard Page')).not.toBeInTheDocument();
    });
  });

  describe('Registration validation & account creation', () => {
    it('enforces validation constraints and supports Traveler/Hotel Owner role switching', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Routes>
          <Route path="/register" element={<Register />} />
        </Routes>,
        { initialEntries: ['/register'] }
      );

      const nameInput = screen.getByPlaceholderText('e.g. Vikramaditya Rathore') as HTMLInputElement;
      const emailInput = screen.getByPlaceholderText('you@domain.com') as HTMLInputElement;
      const phoneInput = screen.getByPlaceholderText('+91 98765 43210') as HTMLInputElement;
      const passwordInput = screen.getByPlaceholderText('At least 6 characters') as HTMLInputElement;

      expect(nameInput).toBeRequired();
      expect(emailInput).toBeRequired();
      expect(phoneInput).toBeRequired();
      expect(passwordInput).toBeRequired();
      expect(passwordInput).toHaveAttribute('minLength', '6');

      await user.type(passwordInput, '123');
      expect(passwordInput.value.length).toBeLessThan(6);

      expect(screen.getByRole('button', { name: /register as traveler/i })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /hotel owner/i }));
      expect(screen.getByRole('button', { name: /register as hotel owner/i })).toBeInTheDocument();
    });

    it('registers a new customer, stores session, and redirects to /dashboard', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<div>Customer Dashboard Page</div>} />
        </Routes>,
        { initialEntries: ['/register'] }
      );

      await user.type(screen.getByPlaceholderText('e.g. Vikramaditya Rathore'), 'Priya Nair');
      await user.type(screen.getByPlaceholderText('you@domain.com'), 'priya@stayease-mock.local');
      await user.type(screen.getByPlaceholderText('+91 98765 43210'), '+91 99887 76655');
      await user.type(screen.getByPlaceholderText('At least 6 characters'), 'SecurePass123!');
      await user.click(screen.getByRole('button', { name: /register as traveler/i }));

      await waitFor(() => {
        expect(screen.getByText('Customer Dashboard Page')).toBeInTheDocument();
      });

      expect(localStorage.getItem('accessToken')).toBe('mock-register-access-token');
      expect(screen.getByText(/welcome to stayease, priya nair!/i)).toBeInTheDocument();
    });

    it('shows API error toast when registering with an existing email', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Routes>
          <Route path="/register" element={<Register />} />
        </Routes>,
        { initialEntries: ['/register'] }
      );

      await user.type(screen.getByPlaceholderText('e.g. Vikramaditya Rathore'), 'Existing User');
      await user.type(screen.getByPlaceholderText('you@domain.com'), 'duplicate@stayease-mock.local');
      await user.type(screen.getByPlaceholderText('+91 98765 43210'), '+91 99887 76655');
      await user.type(screen.getByPlaceholderText('At least 6 characters'), 'SecurePass123!');
      await user.click(screen.getByRole('button', { name: /register as traveler/i }));

      await waitFor(() => {
        expect(
          screen.getByText('An account with this email address already exists')
        ).toBeInTheDocument();
      });
      expect(localStorage.getItem('accessToken')).toBeNull();
    });
  });

  describe('Authentication state & logout in Navbar', () => {
    it('hydrates authenticated session and clears tokens on Sign Out', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <>
          <Navbar />
          <Routes>
            <Route path="/" element={<div>Home View</div>} />
            <Route path="/dashboard" element={<div>Dashboard View</div>} />
          </Routes>
        </>,
        {
          initialEntries: ['/dashboard'],
          authenticatedUser: mockCustomerUser,
        }
      );

      const userMenuBtn = await screen.findByRole('button', { name: /rohit/i });
      await user.click(userMenuBtn);

      const signOutBtn = screen.getByRole('button', { name: /sign out/i });
      await user.click(signOutBtn);

      await waitFor(() => {
        expect(screen.getByText('Home View')).toBeInTheDocument();
      });

      expect(localStorage.getItem('accessToken')).toBeNull();
      expect(localStorage.getItem('refreshToken')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
      expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
    });

    it('clears expired authentication state when /api/auth/me returns 401', async () => {
      renderWithProviders(<Navbar />, {
        authenticatedUser: mockCustomerUser,
        accessToken: 'expired-token',
      });

      await waitFor(() => {
        expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
      });
      expect(localStorage.getItem('accessToken')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
    });
  });
});
