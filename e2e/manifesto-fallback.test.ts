import { expect, test } from '@playwright/test';

/**
 * The scrub is an enhancement. With no JS — or any hydration failure that
 * happens before the scroll engine starts — the manifesto must still be
 * fully readable instead of sitting at its invisible SSR starting state.
 */
test('manifesto stays visible without JavaScript', async ({ browser }) => {
	const context = await browser.newContext({
		viewport: { width: 1440, height: 900 },
		javaScriptEnabled: false
	});

	const page = await context.newPage();
	await page.goto('/');

	await expect(page.locator('#about')).not.toHaveAttribute('data-ready', '');
	await expect(page.locator('#about .w').first()).toHaveCSS('opacity', '1');
	await expect(page.locator('#about .stat').first()).toHaveCSS('opacity', '1');

	await context.close();
});
