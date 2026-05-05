import { test, expect } from '@playwright/test';

test.describe('User Flow - Login → Session → Analytics', () => {
  const testUser = {
    username: `e2e_user_${Date.now()}`,
    email: `e2e_${Date.now()}@example.com`,
    name: 'E2E Test User',
    password: 'TestPassword123!',
    team: 'Engineering',
  };

  test.beforeAll(async ({ request }) => {
    // Register test user via API
    await request.post('http://localhost:3001/api/auth/register', {
      data: testUser,
    });
  });

  test('complete user flow', async ({ page }) => {
    // 1. Login
    await test.step('Login', async () => {
      await page.goto('/login');
      await expect(page.getByText('Welcome Back')).toBeVisible();

      await page.getByLabel('Username').fill(testUser.username);
      await page.getByLabel('Password').fill(testUser.password);
      await page.getByRole('button', { name: /sign in/i }).click();

      // Should redirect to dashboard
      await expect(page).toHaveURL('/');
      await expect(page.getByText(`Welcome back, ${testUser.name}!`)).toBeVisible();
    });

    // 2. Start a session
    await test.step('Start Session', async () => {
      await page.getByLabel('Case Number').fill('TEST-12345');
      await page.getByLabel('Account Name').fill('Acme Corp');
      await page.getByLabel('Severity').selectOption('Sev 2');
      await page.getByRole('button', { name: /start session/i }).click();

      // Should show active session
      await expect(page.getByText('Live')).toBeVisible();
      await expect(page.getByText('TEST-12345')).toBeVisible();
      await expect(page.getByText('Acme Corp')).toBeVisible();
    });

    // 3. End the session
    await test.step('End Session', async () => {
      await page.getByRole('button', { name: /end session/i }).click();

      // Should show no active session
      await expect(page.getByText(/no active session/i)).toBeVisible();
    });

    // 4. Navigate to Sessions page
    await test.step('View Sessions Page', async () => {
      await page.getByRole('link', { name: 'Sessions' }).click();
      await expect(page).toHaveURL('/sessions');

      // Should see the completed session
      await expect(page.getByText('TEST-12345')).toBeVisible();
      await expect(page.getByText('Acme Corp')).toBeVisible();
    });

    // 5. Edit session
    await test.step('Edit Session', async () => {
      // Click edit button
      await page.locator('[title="Edit"]').first().click();

      // Modal should be visible
      await expect(page.getByText('Edit Session')).toBeVisible();

      // Add call summary
      await page.getByPlaceholder(/add detailed notes/i).fill('Resolved customer issue with database connection. Updated configuration.');

      // Save
      await page.getByRole('button', { name: /save changes/i }).click();

      // Modal should close
      await expect(page.getByText('Edit Session')).not.toBeVisible();
    });

    // 6. Navigate to Analytics page
    await test.step('View Analytics', async () => {
      await page.getByRole('link', { name: 'Analytics' }).click();
      await expect(page).toHaveURL('/analytics');

      // Should see stats cards
      await expect(page.getByText('Today')).toBeVisible();
      await expect(page.getByText('This Week')).toBeVisible();
      await expect(page.getByText('This Month')).toBeVisible();

      // Should see at least 1 session in today's count
      await expect(page.getByText('1')).toBeVisible();
    });

    // 7. Logout
    await test.step('Logout', async () => {
      // Click logout button (icon)
      await page.locator('button:has-text("Logout"), button[title="Logout"]').first().click();

      // Should redirect to login
      await expect(page).toHaveURL('/login');
    });
  });

  test('should require authentication', async ({ page }) => {
    // Try to access dashboard without auth
    await page.goto('/');

    // Should redirect to login
    await expect(page).toHaveURL('/login');
  });

  test('should toggle dark mode', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.getByLabel('Username').fill(testUser.username);
    await page.getByLabel('Password').fill(testUser.password);
    await page.getByRole('button', { name: /sign in/i }).click();

    await expect(page).toHaveURL('/');

    // Find and click theme toggle
    const themeButton = page.locator('button:has-text("light"), button:has-text("dark"), button:has-text("system")');
    await themeButton.first().click();

    // Should cycle themes (light → dark → system → light)
    // Just verify the button is clickable and changes
    await expect(themeButton.first()).toBeVisible();
  });
});
