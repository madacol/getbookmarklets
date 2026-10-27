import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn, spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {mkdtemp, mkdir, readFile, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const project = dirname(dirname(fileURLToPath(import.meta.url)));
const wrapper = join(project, 'scripts/with-pglite.js');
const probe = `
import pg from 'pg';
import {writeFile} from 'node:fs/promises';
const client = new pg.Client({connectionString:process.env.DATABASE_URL});
await client.connect();
await client.query('CREATE TABLE IF NOT EXISTS lifecycle_probe (value integer)');
if(process.env.PROBE_CREATE==='1') await client.query('INSERT INTO lifecycle_probe VALUES (42)');
const {rows}=await client.query('SELECT value FROM lifecycle_probe');
await client.end();
await writeFile(process.env.PROBE_READY,JSON.stringify(rows));
if(process.env.PROBE_HOLD==='1') setInterval(()=>{},1000);
`;

/** @param {number} ms */
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

/** @param {import('node:child_process').ChildProcess} child @param {NodeJS.Signals} signal */
async function terminate(child, signal) {
    if (child.exitCode !== null || child.signalCode !== null) return;
    const exited = once(child, 'exit');
    process.kill(-child.pid, signal);
    await exited;
}

/** @param {string} file @param {() => string} logs @param {number} [timeoutMs] */
async function ready(file, logs, timeoutMs = 40000) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
        try { return JSON.parse(await readFile(file, 'utf8')); }
        catch (error) { if (!error || typeof error !== 'object' || !('code' in error) || error.code !== 'ENOENT') throw error; }
        await delay(100);
    }
    throw new Error(`Database command did not become ready: ${logs().slice(-4000)}`);
}

test('restart recovers from abandoned state and preserves data after graceful and forced termination', {timeout: 180000}, async t => {
    const root = await mkdtemp(join(tmpdir(), 'pglite-lifecycle-'));
    const socketDirectory = join(root, 'socket');
    await mkdir(join(socketDirectory, 'state', 'state.lock'), {recursive: true, mode: 0o700});
    await writeFile(join(socketDirectory, 'state', 'leases.json'), JSON.stringify({leases: {old: {pid: 2147483647, updatedAt: '2000-01-01T00:00:00Z'}}}));
    /** @type {import('node:child_process').ChildProcess[]} */
    const children = [];
    t.after(async () => {
        for (const child of children) await terminate(child, 'SIGKILL');
        await rm(root, {recursive: true, force: true});
    });
    /** @param {string} name @param {boolean} create @param {boolean} hold */
    const launch = (name, create, hold) => {
        let output = '';
        const file = join(root, `${name}.json`);
        const child = spawn(process.execPath, [wrapper, '--', process.execPath, '--input-type=module', '-e', probe], {
            cwd: project,
            detached: true,
            env: {...process.env, PGLITE_DB: join(root, 'database'), PGLITE_SOCKET_DIR: socketDirectory, PROBE_READY: file, PROBE_CREATE: create ? '1' : '0', PROBE_HOLD: hold ? '1' : '0'},
            stdio: ['ignore', 'pipe', 'pipe']
        });
        children.push(child);
        child.stdout.on('data', chunk => {output = (output + chunk).slice(-12000);});
        child.stderr.on('data', chunk => {output = (output + chunk).slice(-12000);});
        return {child, file, logs: () => output};
    };
    const first = launch('first', true, true);
    assert.deepEqual(await ready(first.file, first.logs), [{value:42}]);
    assert.equal(spawnSync('/usr/bin/flock', ['--nonblock', join(socketDirectory, 'owner.lock'), 'true']).status, 1, 'The database owner must retain its kernel lock');
    const client = launch('client', false, false);
    assert.deepEqual(await ready(client.file, client.logs), [{value:42}]);
    if (client.child.exitCode === null) await once(client.child, 'exit');
    assert.equal(client.child.exitCode, 0, client.logs());
    await terminate(first.child, 'SIGTERM');
    const second = launch('second', false, true);
    assert.deepEqual(await ready(second.file, second.logs), [{value:42}]);
    await terminate(second.child, 'SIGKILL');
    assert.equal(spawnSync('/usr/bin/flock', ['--nonblock', join(socketDirectory, 'owner.lock'), 'true']).status, 0, 'The kernel must release ownership after forced termination');
    const third = launch('third', false, true);
    assert.deepEqual(await ready(third.file, third.logs), [{value:42}]);
    await terminate(third.child, 'SIGTERM');
});
