const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1050 },
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto('http://localhost:4200/demo/workspace', {
      waitUntil: 'networkidle',
    });
    await page
      .getByRole('button', { name: 'Create content', exact: true })
      .click();
    await page
      .getByLabel('Title', { exact: true })
      .fill('Verification: creative rhythm');
    await page
      .getByLabel('Content', { exact: true })
      .fill('A real content record for workflow verification.');
    await page
      .getByLabel('Tags (comma-separated)')
      .fill('Verification,Custom tag');
    await page.getByRole('combobox', { name: /^Status/ }).selectOption('Scheduled');
    await page.getByLabel('Planned / published time').fill('2026-12-18T10:00');
    await page.getByRole('button', { name: 'Save content' }).click();
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('button', { name: 'Content Database' })
      .click();
    await page
      .getByRole('button', {
        name: 'Verification: creative rhythm',
        exact: true,
      })
      .waitFor();
    await page.reload({ waitUntil: 'networkidle' });
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('button', { name: 'Content Database' })
      .click();
    await page.getByLabel('Search content').fill('Verification:');
    assert.equal(await page.locator('.sl-table tbody tr').count(), 1);
    await page
      .getByRole('button', {
        name: 'Verification: creative rhythm',
        exact: true,
      })
      .click();
    assert.equal(
      await page.getByLabel('Tags (comma-separated)').inputValue(),
      'Verification,Custom tag'
    );
    await page.getByRole('combobox', { name: /^Status/ }).selectOption('Published');
    if (!(await page.locator('details').evaluate(element => element.open))) {
      await page.locator('summary').click();
    }
    await page.getByLabel('Impressions', { exact: true }).fill('1000');
    await page.getByLabel('Total interactions').fill('70');
    await page.getByLabel('Experiment name').fill('Verification test');
    await page.getByRole('combobox', { name: /^Variant/ }).selectOption('A');
    await page.getByRole('button', { name: 'Save content' }).click();
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('button', { name: 'Experiments', exact: true })
      .click();
    const experiment = page.locator('article').filter({
      has: page.getByRole('heading', {
        name: 'Verification test',
        exact: true,
      }),
    });
    assert.match(await experiment.innerText(), /7\.0%/);
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('button', { name: 'Calendar', exact: true })
      .click();
    const before = await page.locator('.sl-panel-heading h2').innerText();
    await page.getByRole('button', { name: 'Next month', exact: true }).click();
    assert.notEqual(
      await page.locator('.sl-panel-heading h2').innerText(),
      before
    );
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Content Database' }).click();
    await page.getByRole('button', { name: 'Verification: creative rhythm', exact: true }).click();
    await page.getByRole('combobox', { name: /^Status/ }).selectOption('Archived');
    await page.getByRole('button', { name: 'Save content' }).click();
    await page.getByLabel('Filter status', { exact: true }).selectOption('Archived');
    await page.getByRole('button', { name: 'Verification: creative rhythm', exact: true }).click();
    await page.getByRole('combobox', { name: /^Status/ }).selectOption('Draft');
    await page.getByRole('button', { name: 'Save content' }).click();
    await page.getByRole('button', { name: 'Create content', exact: true }).click();
    await page.getByLabel('Title', { exact: true }).fill('Missing schedule');
    await page.getByRole('combobox', { name: /^Status/ }).selectOption('Scheduled');
    await page.getByRole('button', { name: 'Save content' }).click();
    await page.getByRole('alert').filter({ hasText: 'Choose a date' }).waitFor();
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    const otherTab = await context.newPage();
    await otherTab.goto('http://localhost:4200/demo/workspace', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Create content', exact: true }).click();
    await page.getByLabel('Title', { exact: true }).fill('Newer saved content');
    await page.getByRole('button', { name: 'Save content' }).click();
    await otherTab.getByRole('button', { name: 'Create content', exact: true }).click();
    await otherTab.getByLabel('Title', { exact: true }).fill('Stale tab content');
    await otherTab.getByRole('button', { name: 'Save content' }).click();
    await otherTab.getByRole('alert').filter({ hasText: 'changed in another tab' }).waitFor();
    assert.ok(await page.evaluate(() => localStorage.getItem('signalloop.workspace.v1').includes('Newer saved content')));
    await otherTab.close();
    await page.getByRole('button', { name: 'Dismiss notification' }).click();
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('button', { name: 'Overview', exact: true })
      .click();
    await page.screenshot({
      path: '/tmp/signalloop-desktop.png',
      fullPage: true,
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({
      path: '/tmp/signalloop-mobile.png',
      fullPage: true,
    });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      ),
      true,
      'No page overflow on mobile'
    );
    assert.deepEqual(errors, []);
    console.log(
      'PASS: create, edit, tags, persistence, filters, metrics, experiment comparison, calendar navigation, archive recovery, modal validation, stale-tab protection, mobile overflow, browser errors.'
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
