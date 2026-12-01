require('dotenv').config({ quiet: true });
const { PrismaClient } = require('@prisma/client');
const { sign } = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const target = new URL(process.env.DATABASE_URL);
  assert.ok(
    ['localhost', '127.0.0.1'].includes(target.hostname),
    'Tests must run against a local database'
  );
  const db = new PrismaClient();
  const fixtures = [];
  let browser;
  try {
    for (let attempt = 0; attempt < 60; attempt++) {
      try {
        await fetch('http://localhost:3000/');
        break;
      } catch (error) {
        if (attempt === 59) throw error;
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }
    for (const name of ['owner', 'other']) {
      const user = await db.user.create({
        data: {
          email: `signalloop-${randomUUID()}@example.invalid`,
          providerName: 'LOCAL',
          timezone: 0,
          activated: true,
        },
      });
      const org = await db.organization.create({
        data: {
          name: `SignalLoop verification ${name}`,
          apiKey: randomUUID(),
          users: { create: { userId: user.id, role: 'SUPERADMIN' } },
        },
      });
      fixtures.push({
        user,
        org,
        token: sign({ id: user.id }, process.env.JWT_SECRET),
      });
    }
    const [owner, other] = fixtures;
    // The app owns one OAuth client; each signed-in workspace starts its own
    // state and receives its own saved connection after consent.
    async function oauthStart(fixture) {
      const response = await fetch(
        'http://localhost:3000/integrations/social/youtube?redirectUrl=http%3A%2F%2Flocalhost%3A4200%2Fworkspace',
        { headers: { auth: fixture.token, showorg: fixture.org.id } }
      );
      assert.equal(response.status, 200, await response.clone().text());
      const result = await response.json();
      assert.ok(result.url);
      return new URL(result.url).searchParams.get('state');
    }
    const ownerOAuthState = await oauthStart(owner);
    const otherOAuthState = await oauthStart(other);
    assert.ok(ownerOAuthState && otherOAuthState);
    assert.notEqual(ownerOAuthState, otherOAuthState, 'OAuth state must be unique for each user flow');
    async function request(fixture, method, path, body) {
      return fetch(`http://localhost:3000/signalloop${path}`, {
        method,
        headers: {
          ...(fixture ? { auth: fixture.token, showorg: fixture.org.id } : {}),
          'Content-Type': 'application/json',
        },
        ...(body
          ? { body: JSON.stringify({ ...body, workspaceId: fixture.org.id }) }
          : {}),
      });
    }
    assert.equal((await request(null, 'GET', '/content')).status, 401);
    const id = randomUUID();
    const data = {
      id,
      revision: 0,
      title: 'Shared verification post',
      body: 'Workspace-backed content.',
      channel: 'Instagram',
      status: 'Published',
      scheduledAt: new Date().toISOString(),
      tags: ['Verification'],
      experiment: 'Shared test',
      variant: 'A',
      impressions: 1000,
      interactions: 70,
      integrationId: null,
      parentId: null,
    };
    let response = await request(owner, 'POST', '/content', data);
    assert.equal(response.status, 201, await response.clone().text());
    assert.equal((await response.json()).revision, 1);
    assert.equal(
      (await (await request(other, 'GET', '/content')).json()).records.length,
      0
    );
    assert.equal(
      (await request(other, 'POST', '/content', { ...data, revision: 1 }))
        .status,
      404
    );
    assert.equal(
      (await request(other, 'GET', `/content/${id}/snapshots`)).status,
      404
    );
    response = await request(owner, 'POST', '/content', {
      ...data,
      revision: 1,
      interactions: 90,
    });
    assert.equal(response.status, 201, await response.clone().text());
    assert.equal((await response.json()).revision, 2);
    assert.equal(
      (await request(owner, 'POST', '/content', { ...data, revision: 1 }))
        .status,
      409
    );
    assert.equal(
      (
        await request(owner, 'POST', '/content', {
          ...data,
          revision: 2,
          impressions: -1,
        })
      ).status,
      400
    );
    assert.equal(
      (
        await request(owner, 'POST', '/content', {
          ...data,
          revision: 2,
          scheduledAt: null,
        })
      ).status,
      400
    );
    assert.equal(
      (
        await request(owner, 'POST', '/content', {
          ...data,
          revision: 2,
          organizationId: other.org.id,
        })
      ).status,
      400
    );
    assert.equal(
      (
        await request(owner, 'POST', '/content', {
          ...data,
          revision: 2,
          parentId: randomUUID(),
        })
      ).status,
      400
    );
    assert.equal(
      (
        await request(owner, 'POST', '/content', {
          ...data,
          revision: 2,
          integrationId: 'missing-account',
        })
      ).status,
      400
    );
    const snapshots = await (
      await request(owner, 'GET', `/content/${id}/snapshots`)
    ).json();
    assert.equal(snapshots.length, 2);
    const account = await db.integration.create({
      data: {
        organizationId: owner.org.id,
        name: 'Verification Instagram',
        providerIdentifier: 'instagram',
        type: 'social',
        internalId: randomUUID(),
        token: 'fixture-not-a-real-token',
      },
    });
    const secondAccount = await db.integration.create({
      data: {
        organizationId: owner.org.id,
        name: 'Second Instagram',
        providerIdentifier: 'instagram',
        type: 'social',
        internalId: randomUUID(),
        token: 'fixture-not-a-real-token',
      },
    });
    assert.equal(
      (
        await request(owner, 'POST', '/content', {
          ...data,
          revision: 2,
          integrationId: account.id,
        })
      ).status,
      201
    );
    assert.equal(
      (
        await request(other, 'POST', '/content', {
          ...data,
          id: randomUUID(),
          integrationId: account.id,
        })
      ).status,
      400
    );
    assert.equal(
      (
        await request(owner, 'POST', '/content', {
          ...data,
          revision: 3,
          channel: 'YouTube',
          integrationId: account.id,
        })
      ).status,
      400
    );
    const accounts = await (await request(owner, 'GET', '/accounts')).json();
    const wrongWorkspace = await fetch(
      'http://localhost:3000/signalloop/content',
      {
        method: 'POST',
        headers: {
          auth: other.token,
          showorg: other.org.id,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          id: randomUUID(),
          workspaceId: owner.org.id,
        }),
      }
    );
    assert.equal(
      wrongWorkspace.status,
      409,
      'Drafts must stay bound to the originating workspace'
    );
    const providers = await (
      await request(owner, 'GET', '/ai/providers')
    ).json();
    assert.deepEqual(
      providers.map((provider) => provider.id),
      ['openai', 'deepseek', 'custom']
    );
    assert.equal(
      providers.some(
        (provider) => 'apiKey' in provider || 'baseURL' in provider
      ),
      false
    );
    const unconfigured = providers.find(
      (provider) => !provider.configured && provider.textModels.length
    );
    if (unconfigured) {
      const response = await fetch(
        'http://localhost:3000/signalloop/ai/generate',
        {
          method: 'POST',
          headers: {
            auth: owner.token,
            showorg: owner.org.id,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            provider: unconfigured.id,
            kind: 'text',
            model: unconfigured.textModels[0],
            prompt: 'A test brief without paid generation.',
            channel: 'Instagram',
            language: 'English',
          }),
        }
      );
      assert.equal(response.status, 503);
      let lastStatus;
      for (let i = 0; i < 10; i++) {
        lastStatus = (
          await fetch('http://localhost:3000/signalloop/ai/generate', {
            method: 'POST',
            headers: {
              auth: owner.token,
              showorg: owner.org.id,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              provider: unconfigured.id,
              kind: 'text',
              model: unconfigured.textModels[0],
              prompt: 'Rate limit verification without paid generation.',
              channel: 'Instagram',
              language: 'English',
            }),
          })
        ).status;
      }
      assert.equal(
        lastStatus,
        429,
        'Generation must enforce the workspace rate limit'
      );
    }
    assert.equal(
      accounts[0].token,
      undefined,
      'Never return platform credentials'
    );

    browser = await chromium.launch({ headless: true, channel: 'chrome' });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1050 },
    });
    await context.addCookies([
      { name: 'auth', value: owner.token, domain: 'localhost', path: '/' },
      { name: 'showorg', value: owner.org.id, domain: 'localhost', path: '/' },
    ]);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('http://localhost:4200/workspace', {
      waitUntil: 'networkidle',
    });
    await page
      .getByRole('button', { name: 'Shared verification post', exact: true })
      .waitFor();
    await page
      .getByRole('button', { name: 'Create content', exact: true })
      .click();
    await page
      .getByLabel('Title', { exact: true })
      .fill('Saved through the browser');
    await page
      .getByRole('combobox', { name: /^Connected account/ })
      .selectOption(account.id);
    await page
      .getByRole('button', { name: 'Save content', exact: false })
      .click();
    await page
      .getByRole('button', { name: 'Saved through the browser', exact: true })
      .waitFor();
    await page.reload({ waitUntil: 'networkidle' });
    await page
      .getByRole('button', { name: 'Saved through the browser', exact: true })
      .waitFor();
    await page
      .getByRole('navigation')
      .getByRole('button', { name: 'Channels & Accounts', exact: true })
      .click();
    await page.getByText('Verification Instagram', { exact: true }).waitFor();
    await page.getByText('Second Instagram', { exact: true }).waitFor();
    await page.route('**/integrations/social/*', route => route.fulfill({ json: { err: true } }));
    await page.getByRole('button', { name: 'Add channel', exact: true }).first().click();
    await page.getByRole('dialog', { name: 'Add a channel', exact: true }).waitFor();
    await page.locator('.sl-provider-grid button').filter({ hasText: 'Instagram' }).first().click();
    await page.getByText('2 accounts connected', { exact: false }).waitFor();
    await page.getByText('Second Instagram', { exact: true }).last().waitFor();
    await page.getByRole('button', { name: 'All platforms' }).click();
    await page.getByLabel('Search platforms').fill('Xiaohongshu');
    await page.locator('.sl-provider-grid button').filter({ hasText: 'Xiaohongshu' }).click();
    await page.getByText('A direct connector for Xiaohongshu is not available yet.', { exact: false }).waitFor();
    await page.getByRole('button', { name: 'All platforms' }).click();
    await page.getByLabel('Search platforms').fill('');
    await page.locator('.sl-provider-grid button').filter({ hasText: 'WordPress' }).click();
    await page.getByRole('textbox', { name: 'Domain URL' }).fill('not-a-domain');
    await page.getByRole('textbox', { name: 'Username' }).fill('editor');
    await page.locator('.sl-connect-form input[name="password"]').fill('application-password');
    await page.getByRole('button', { name: 'Connect account', exact: true }).click();
    await page.getByRole('alert').filter({ hasText: 'Enter a valid domain url.' }).waitFor();
    await page.getByRole('button', { name: 'All platforms' }).click();
    await page.locator('.sl-provider-grid button').filter({ hasText: 'YouTube' }).click();
    await page.getByRole('button', { name: 'Continue to authorization' }).click();
    await page.getByRole('alert').filter({ hasText: 'Authorization could not start' }).waitFor();
    await page.getByRole('button', { name: 'Close add channel' }).click();
    await page.unroute('**/integrations/social/*');
    await page.route('https://example.invalid/**', route => route.abort());
    await page.route('**/integrations/social/*', async route => {
      await new Promise(resolve => setTimeout(resolve, 200));
      await route.fulfill({ json: { url: 'https://example.invalid/oauth' } }).catch(() => {});
    });
    await page.getByRole('button', { name: 'Add channel', exact: true }).first().click();
    await page.locator('.sl-provider-grid button').filter({ hasText: 'YouTube' }).click();
    await page.getByRole('button', { name: 'Continue to authorization' }).click();
    await page.getByRole('button', { name: 'Close add channel' }).click();
    await page.waitForTimeout(350);
    assert.ok(page.url().startsWith('http://localhost:4200/workspace'), 'Closing channel dialog must cancel pending authorization');
    await page.unroute('**/integrations/social/*');
    await page
      .getByRole('navigation')
      .getByRole('button', { name: 'Content Studio', exact: true })
      .click();
    await page
      .getByRole('combobox', { name: /^AI provider/ })
      .selectOption('deepseek');
    await page.getByRole('combobox', { name: /^Format/ }).selectOption('image');
    assert.equal(
      await page.getByRole('button', { name: 'Generate image' }).isDisabled(),
      true
    );
    await page.screenshot({
      path: '/tmp/signalloop-studio.png',
      fullPage: true,
    });
    assert.deepEqual(errors, []);
    assert.ok(secondAccount.id);
    await page.screenshot({
      path: '/tmp/signalloop-shared.png',
      fullPage: true,
    });
    console.log(
      'PASS: authenticated API, tenant isolation, revisions, payload validation, metric history, account ownership, account/channel match, secret filtering, workspace binding, provider reporting, unconfigured AI errors, shared browser create/reload, accounts and provider selection.'
    );
  } finally {
    if (browser) await browser.close();
    for (const fixture of fixtures.reverse()) {
      await db.signalContent.deleteMany({
        where: { organizationId: fixture.org.id },
      });
      await db.integration.deleteMany({
        where: { organizationId: fixture.org.id },
      });
      await db.userOrganization.deleteMany({
        where: { organizationId: fixture.org.id },
      });
      await db.organization.delete({ where: { id: fixture.org.id } });
      await db.user.delete({ where: { id: fixture.user.id } });
    }
    await db.$disconnect();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
