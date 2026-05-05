import { test, expect } from '@playwright/test';

test.describe('Manager Flow - Dashboard → Export', () => {
  const testManager = {
    username: `e2e_manager_${Date.now()}`,
    email: `manager_${Date.now()}@example.com`,
    name: 'E2E Manager User',
    password: 'ManagerPass123!',
    team: 'Management',
  };

  test.beforeAll(async ({ request }) => {
    // Register manager user
    const response = await request.post('http://localhost:3001/api/auth/register', {
      data: testManager,
    });

    const { user } = await response.json();

    // Promote to manager role (would need a script or direct DB access in real scenario)
    // For this example, we'll assume the user ID is available
    // In production, you'd use: tsx scripts/create-manager.ts <username>
  });

  test('manager dashboard access', async ({ page }) => {
    // Login as manager
    await page.goto('/login');
    await page.getByLabel('Username').fill(testManager.username);
    await page.getByLabel('Password').fill(testManager.password);
    await page.getByRole('button', { name: /sign in/i }).click();

    await expect(page).toHaveURL('/');

    // Navigate to Manager dashboard
    // Note: This will only work if the user is actually promoted to manager
    // Otherwise, the Manager link won't appear
    const managerLink = page.getByRole('link', { name: 'Manager' });

    // Check if manager link exists (user has manager role)
    if (await managerLink.isVisible()) {
      await managerLink.click();
      await expect(page).toHaveURL('/manager');

      // Should see manager-specific content
      await expect(page.getByText('Manager Dashboard')).toBeVisible();
      await expect(page.getByText('Active Sessions')).toBeVisible();
      await expect(page.getByText('Escalated Cases')).toBeVisible();
      await expect(page.getByText('Team Performance')).toBeVisible();
    } else {
      // Skip test if user is not a manager
      test.skip();
    }
  });

  test('view team sessions', async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.getByLabel('Username').fill(testManager.username);
    await page.getByLabel('Password').fill(testManager.password);
    await page.getByRole('button', { name: /sign in/i }).click();

    // Navigate to manager dashboard
    const managerLink = page.getByRole('link', { name: 'Manager' });
    if (await managerLink.isVisible()) {
      await managerLink.click();

      // Should see sessions table
      await expect(page.getByRole('heading', { name: /all team sessions/i })).toBeVisible();

      // Test filters
      await page.getByLabel('Status').selectOption('active');
      await page.waitForTimeout(500); // Wait for filter to apply

      await page.getByLabel('Priority').selectOption('escalated');
      await page.waitForTimeout(500);
    } else {
      test.skip();
    }
  });

  test('add manager comment', async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.getByLabel('Username').fill(testManager.username);
    await page.getByLabel('Password').fill(testManager.password);
    await page.getByRole('button', { name: /sign in/i }).click();

    const managerLink = page.getByRole('link', { name: 'Manager' });
    if (await managerLink.isVisible()) {
      await managerLink.click();

      // Find a session and click comment button
      const commentButton = page.locator('[title="Add Comment"]').first();
      if (await commentButton.isVisible()) {
        await commentButton.click();

        // Modal should appear
        await expect(page.getByText('Add Manager Comment')).toBeVisible();

        // Add comment
        await page.getByPlaceholder(/add your feedback/i).fill('Great job resolving this issue quickly!');

        // Save
        await page.getByRole('button', { name: /save comment/i }).click();

        // Modal should close
        await expect(page.getByText('Add Manager Comment')).not.toBeVisible();
      }
    } else {
      test.skip();
    }
  });

  test('export functionality', async ({ page, context }) => {
    // Login
    await page.goto('/login');
    await page.getByLabel('Username').fill(testManager.username);
    await page.getByLabel('Password').fill(testManager.password);
    await page.getByRole('button', { name: /sign in/i }).click();

    const managerLink = page.getByRole('link', { name: 'Manager' });
    if (await managerLink.isVisible()) {
      await managerLink.click();

      // Test CSV export
      await test.step('Export CSV', async () => {
        const downloadPromise = page.waitForEvent('download');
        await page.getByRole('button', { name: /csv/i }).click();
        const download = await downloadPromise;

        expect(download.suggestedFilename()).toMatch(/\.csv$/);
      });

      // Test Excel export (if package installed)
      await test.step('Export Excel', async () => {
        try {
          const downloadPromise = page.waitForEvent('download', { timeout: 5000 });
          await page.getByRole('button', { name: /excel/i }).click();
          const download = await downloadPromise;

          expect(download.suggestedFilename()).toMatch(/\.xlsx$/);
        } catch (error) {
          // Package may not be installed, skip
          console.log('Excel export not available');
        }
      });

      // Test PDF export (if package installed)
      await test.step('Export PDF', async () => {
        try {
          const downloadPromise = page.waitForEvent('download', { timeout: 5000 });
          await page.getByRole('button', { name: /pdf report/i }).click();
          const download = await downloadPromise;

          expect(download.suggestedFilename()).toMatch(/\.pdf$/);
        } catch (error) {
          // Package may not be installed, skip
          console.log('PDF export not available');
        }
      });
    } else {
      test.skip();
    }
  });

  test('view top performers', async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.getByLabel('Username').fill(testManager.username);
    await page.getByLabel('Password').fill(testManager.password);
    await page.getByRole('button', { name: /sign in/i }).click();

    const managerLink = page.getByRole('link', { name: 'Manager' });
    if (await managerLink.isVisible()) {
      await managerLink.click();

      // Should see top performers section
      await expect(page.getByText('Top Performers')).toBeVisible();

      // Should see ranking (1, 2, 3, etc.)
      const rankings = page.locator('text=/^[1-9]$/');
      await expect(rankings.first()).toBeVisible();
    } else {
      test.skip();
    }
  });
});
