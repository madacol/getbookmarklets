import pg from 'pg';
import assert from 'node:assert/strict';
import migration from '../migrations/1793097600000_redact-credential-logs.cjs';

if (process.env.PGLITE_DB !== 'memory://' || !process.env.PGLITE_SOCKET_DIR) throw new Error('This fixture requires an isolated in-memory PGlite wrapper');
const db = new pg.Client({connectionString: process.env.DATABASE_URL});
await db.connect();
try {
    await db.query('CREATE TABLE logs (method text, path text, body text, response_body text, headers jsonb, params jsonb)');
    await db.query('INSERT INTO logs VALUES ($1,$2,$3,$4,$5,$6),($7,$8,$9,$10,$11,$12)', [
        'POST', '/signup', 'username=fixture&password=discard', 'authentication response', {cookie:'discard-session','user-agent':'keep-agent'}, {token:'discard-token',page:'1'},
        'POST', '/scripts/add', 'keep unrelated request body', 'keep unrelated response body', {'content-type':'application/json','x-api-key':'discard-key'}, {search:'keep-query'}
    ]);
    await migration.up({sql: parts => db.query(parts.join(''))});
    const {rows} = await db.query('SELECT * FROM logs ORDER BY path');
    const ordinary = rows.find(row => row.path === '/scripts/add');
    const auth = rows.find(row => row.path === '/signup');
    assert.equal(ordinary.body, 'keep unrelated request body');
    assert.equal(ordinary.response_body, 'keep unrelated response body');
    assert.equal(auth.body, null);
    assert.equal(auth.response_body, null);
    assert.equal(auth.headers['user-agent'], 'keep-agent');
    assert.equal(auth.params.page, '1');
    assert.equal(auth.params.token, '[REDACTED]');
    assert.doesNotMatch(JSON.stringify(rows), /discard/);
    console.log('PASS: authentication credentials redacted; unrelated request and response bodies, safe headers and query values preserved');
} finally {
    await db.end();
}
