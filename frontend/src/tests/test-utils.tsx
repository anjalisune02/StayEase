import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '../utils/toast';
import { AuthProvider } from '../hooks/useAuth';
import type { User } from '../types';

export interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  initialEntries?: string[];
  authenticatedUser?: User | null;
  accessToken?: string;
}

export function seedAuthenticatedSession(user: User, accessToken?: string) {
  const token =
    accessToken ??
    (user.role === 'ADMIN'
      ? 'mock-admin-token'
      : user.role === 'OWNER'
      ? 'mock-owner-token'
      : 'mock-customer-token');
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('accessToken', token);
}

export function renderWithProviders(
  ui: React.ReactElement,
  {
    initialEntries = ['/'],
    authenticatedUser = null,
    accessToken,
    ...renderOptions
  }: RenderWithProvidersOptions = {}
) {
  if (authenticatedUser) {
    seedAuthenticatedSession(authenticatedUser, accessToken);
  }

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}
