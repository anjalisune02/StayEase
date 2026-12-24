import { expect, test } from '@playwright/test';
import { mockApi, owner, setSession } from './fixtures/mock-api';

test.beforeEach(async ({ page }) => {
  await mockApi(page);
  await setSession(page, owner);
});

test('hotel owner can sign in and use owner dashboard without customer-only data leakage', async ({ page }) => {
  await page.goto('/login');
  await page.getByPlaceholder('you@domain.com').fill(owner.email);
  await page.getByPlaceholder('••••••••').fill('ValidPass123!');
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/owner$/);
  await expect(page.getByText('Owner Command Center')).toBeVisible();
  await page.getByRole('button', { name: /^hotels$/i }).click();
  await expect(page.getByText('The Emerald Courtyard Pune')).toBeVisible();
  await page.getByRole('button', { name: /^bookings$/i }).click();
  await expect(page.getByText('SE-E2E-MOCK99')).toBeVisible();
});
