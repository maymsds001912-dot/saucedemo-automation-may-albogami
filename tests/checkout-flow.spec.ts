import { test, expect } from '@playwright/test';

const USERNAME = 'standard_user';
const PASSWORD = 'secret_sauce';

test.describe('SauceDemo - Successful checkout with 3 random items', () => {
  test('user can add 3 random items and complete checkout', async ({ page }) => {
    // Login
    await page.goto('https://www.saucedemo.com/');
    await page.fill('#user-name', USERNAME);
    await page.fill('#password', PASSWORD);
    await page.click('#login-button');
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByText('Products')).toBeVisible();

    // Add 3 random items
    const items = page.locator('.inventory_item');
    const count = await items.count();
    expect(count).toBeGreaterThanOrEqual(3);

    const idx = [...Array(count).keys()];
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }

    for (const i of idx.slice(0, 3)) {
      const item = items.nth(i);
      await item.getByRole('button').click();
      await expect(item.getByRole('button', { name: /Remove/i })).toBeVisible();
    }

    await expect(page.locator('.shopping_cart_badge')).toHaveText('3');

    // Go to cart
    await page.locator('.shopping_cart_link').click();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(page.locator('.cart_item')).toHaveCount(3);

    // Checkout
    await page.getByRole('button', { name: 'Checkout' }).click();
    await expect(page).toHaveURL(/checkout-step-one\.html/);
    await page.getByPlaceholder('First Name').fill('May');
    await page.getByPlaceholder('Last Name').fill('Albogami');
    await page.getByPlaceholder('Zip/Postal Code').fill('12345');
    await page.getByRole('button', { name: 'Continue' }).click();

    // Overview and complete
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await page.getByRole('button', { name: 'Finish' }).click();
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(page.locator('.complete-header')).toHaveText('Thank you for your order!');
  });
});
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  reporter: [['html', { open: 'never', outputFolder: 'playwright-report' }], ['list']],
  use: {
    baseURL: 'https://www.saucedemo.com',
    trace: 'retain-on-failure',     // replay failing runs
    screenshot: 'only-on-failure',  // screenshot on failures
    video: 'retain-on-failure',     // video on failures
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
  ]
});