import { test, expect } from '@playwright/test';

// The shop shows Google ads. Every so often a full-screen ad swallows a click: the URL
// becomes /#google_vignette and the page never changes, so the next step fails at random.
// Blocking the ad hosts keeps this check about the shop, not about the ads.
const AD_HOSTS = /googlesyndication\.com|doubleclick\.net|adtrafficquality\.google/;

test('add a product to the cart and reach the signup page', async ({ page }) => {
  await page.route(AD_HOSTS, (route) => route.abort());

  // The consent dialog only shows in some regions and appears a moment after the page
  // loads, so a one-off isVisible() check misses it. This handler clicks it whenever it
  // turns up, and does nothing where it never does.
  await page.addLocatorHandler(
    page.getByRole('button', { name: 'Consent' }),
    async (consentButton) => {
      await consentButton.click();
    },
  );

  await test.step('open the products page', async () => {
    await page.goto('https://www.automationexercise.com/');
    await page.getByRole('link', { name: 'Products' }).click();
    // Wait for the page to finish loading. The shop attaches its "Add to cart" click handler
    // late, and a click that lands before then does nothing.
    await page.waitForURL('**/products');
    await expect(page.getByPlaceholder('Search Product')).toBeVisible();
  });

  await test.step('add the Blue Top to the cart', async () => {
    // Each product card holds two "Add to cart" links: this one, and a copy in the overlay
    // that only shows on hover. Scoping to .productinfo picks the one that is always visible.
    await page.locator('div.productinfo a[data-product-id="1"]').click();
    await expect(page.getByRole('heading', { name: 'Added!' })).toBeVisible();
    // "Continue Shopping" is a <button>, not a link.
    await page.getByRole('button', { name: 'Continue Shopping' }).click();
  });

  await test.step('open the cart and start checkout', async () => {
    // Scoped to the page header: "Cart" on its own also matches "View Cart" and every "Add to cart".
    await page.getByRole('banner').getByRole('link', { name: 'Cart' }).click();
    await expect(page.locator('#cart_info_table')).toContainText('Blue Top');
    await page.getByText('Proceed To Checkout').click();
  });

  await test.step('follow the signup link', async () => {
    // The link in the checkout dialog reads "Register / Login" (there is no "Register / Signup").
    await page.getByRole('link', { name: 'Register / Login' }).click();
    await expect(page.getByRole('heading', { name: 'New User Signup!' })).toBeVisible();
  });
});
