import { expect, test } from '@playwright/test';

/**
 * A machine without WebGL must still get a hydrated page: one failed renderer
 * used to abort the whole hydration pass, leaving every scroll-driven section
 * stuck at its SSR state.
 */
test('home page hydrates when WebGL is unavailable', async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
	await context.addInitScript(() => {
		const getContext = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
			if (typeof type === 'string' && type.startsWith('webgl')) return null;
			return getContext.call(this, type, ...rest);
		} as typeof getContext;
	});

	const page = await context.newPage();
	await page.goto('/');

	await expect.poll(() => page.locator('#about[style]').count()).toBe(1);
	await expect.poll(() => page.locator('[data-inview]').count()).toBeGreaterThan(0);
	await expect(page.locator('h1 .split-line-mask').first()).toBeVisible();

	// The WebGL-free page must stay usable, not just get past hydration.
	await page.locator('#about').evaluate((el) => {
		const top = el.getBoundingClientRect().top + window.scrollY;
		window.scrollTo(0, top + el.getBoundingClientRect().height / 2);
	});
	await expect
		.poll(async () =>
			Number.parseFloat(
				await page.locator('#about').evaluate((el) => getComputedStyle(el).getPropertyValue('--p'))
			)
		)
		.toBeGreaterThan(0);

	await context.close();
});
