import { expect, test } from '@playwright/test';
import { customer, mockApi, setSession } from './fixtures/mock-api';

test.beforeEach(async ({ page }) => mockApi(page));

test('customer can register, sign in, search, choose a room, and complete mock payment', async ({ page }) => {
  await page.goto('/register');
  await page.getByPlaceholder('e.g. Vikramaditya Rathore').fill('Priya Nair');
  await page.getByPlaceholder('you@domain.com').fill('priya.e2e@stayease.test');
  await page.getByPlaceholder('+91 98765 43210').fill('+91 99887 76655');
  await page.getByPlaceholder('At least 6 characters').fill('SecurePass123!');
  await page.getByRole('button', { name: /register as traveler/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.evaluate(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  });
  await page.goto('/login');
  await page.getByPlaceholder('you@domain.com').fill(customer.email);
  await page.getByPlaceholder('••••••••').fill('ValidPass123!');
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto('/search');
  await expect(page.getByText('The Emerald Courtyard Pune')).toBeVisible();
  await page.getByRole('combobox').first().selectOption('Pune');
  await page.getByRole('button', { name: /apply filters/i }).click();
  await expect(page.getByText('1 Verified Properties Available')).toBeVisible();
  await page.goto('/hotels/emerald-courtyard-pune');
  await expect(page).toHaveURL(/\/hotels\/emerald-courtyard-pune/);
  await page.getByRole('button', { name: /^select$/i }).click();
  await page.getByRole('button', { name: /reserve & confirm stay/i }).click();
  await expect(page).toHaveURL(/\/checkout\?/);
  await page.getByRole('button', { name: /pay .* & confirm/i }).click();
  await expect(page.getByText('Payment & Reservation Complete')).toBeVisible();
  await expect(page.getByText('SE-E2E-MOCK99')).toBeVisible();
});

test('unauthenticated customer is redirected to login and a signed-in customer sees their dashboard', async ({ page }) => {
  await page.goto('/hotels/emerald-courtyard-pune');
  await page.getByRole('button', { name: /reserve & confirm stay/i }).click();
  await expect(page).toHaveURL(/\/login\?redirect=checkout/);

  await setSession(page);
  await page.goto('/dashboard');
  await expect(page.getByText('#SE-E2E-MOCK99')).toBeVisible();
  await page.getByRole('button', { name: /wishlist/i }).click();
  await expect(page.getByText('Saved Wishlist Properties')).toBeVisible();
});
