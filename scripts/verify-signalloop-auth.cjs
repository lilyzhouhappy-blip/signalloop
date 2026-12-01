const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
    });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(
      'http://localhost:4200/auth?returnUrl=http%3A%2F%2Flocalhost%3A4200%2Fworkspace',
      { waitUntil: 'networkidle' }
    );
    await page
      .getByRole('link', { name: 'SignalLoop home', exact: true })
      .waitFor();
    assert.equal(await page.title(), 'SignalLoop — Create account');
    assert.equal(await page.getByText('20,000+', { exact: true }).count(), 1);
    assert.equal(await page.getByText(/Postiz/).count(), 0);
    assert.ok(
      (await page.getByText('Vincent L.', { exact: true }).count()) > 0
    );
    assert.equal(await page.locator('a[href*="postiz.com"]').count(), 0);
    assert.equal(
      await page.evaluate(() => localStorage.getItem('returnUrl')),
      'http://localhost:4200/workspace'
    );
    await page.screenshot({
      path: '/tmp/signalloop-auth-desktop.png',
      fullPage: true,
      animations: 'disabled',
    });
    await page.getByRole('link', { name: 'Sign In', exact: true }).click();
    await page.getByRole('heading', { name: 'Sign In', exact: true }).waitFor();
    assert.equal(await page.title(), 'SignalLoop — Sign in');
    assert.equal(await page.locator('input[type="email"]').count(), 1);
    assert.equal(await page.locator('input[type="password"]').count(), 1);
    assert.equal(
      await page.evaluate(() => localStorage.getItem('returnUrl')),
      'http://localhost:4200/workspace'
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({
      path: '/tmp/signalloop-auth-mobile.png',
      fullPage: true,
      animations: 'disabled',
    });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      ),
      true
    );
    await page
      .getByRole('link', { name: 'Forgot password', exact: true })
      .click();
    await page
      .getByRole('heading', { name: 'Forgot Password', exact: true })
      .waitFor();
    assert.equal(await page.title(), 'SignalLoop — Reset password');
    assert.deepEqual(errors, []);
    console.log(
      'PASS: SignalLoop branding, page titles, register/login/reset navigation, return URL preservation, mobile layout and browser errors.'
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
