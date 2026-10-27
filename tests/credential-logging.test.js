import {expect, test} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {sql} from './db.js';

test('logs retain metadata without passwords, sessions or bearer query values', async ({page, context}) => {
    const marker = `credential-log-fixture-${randomUUID()}`;
    const password = `Disposable-${randomUUID()}`;
    await page.setExtraHTTPHeaders({'user-agent': marker});
    await page.goto('/signup');
    await page.getByLabel('Username', {exact: true}).fill(marker);
    await page.getByLabel('Password', {exact: true}).fill(password);
    await page.getByLabel('Confirm Password', {exact: true}).fill(password);
    await page.getByRole('button', {name: 'Sign up', exact: true}).click();
    await page.waitForURL('/');
    const session = (await context.cookies()).find(cookie => cookie.name === 'session');
    expect(session).toBeDefined();
    const queryToken = `discard-token-${randomUUID()}`;
    await page.goto(`/scripts/add?token=${queryToken}`);
    /** @type {{rows: {path: string, body: string | null, response_body: string | null, headers: Record<string, unknown>, params: Record<string, unknown>}[]}} */
    const {rows} = await sql`SELECT path, body, response_body, headers, params FROM logs WHERE headers->>'user-agent' = ${marker}`;
    expect(rows.some(row => row.path === '/signup')).toBe(true);
    expect(rows.some(row => row.path === '/scripts/add')).toBe(true);
    const serialized = JSON.stringify(rows);
    expect(serialized).not.toContain(password);
    expect(serialized).not.toContain(session?.value);
    expect(serialized).not.toContain(queryToken);
    expect(rows.every(row => row.body === null && row.response_body === null)).toBe(true);
});
