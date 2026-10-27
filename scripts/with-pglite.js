import {spawn} from 'node:child_process';
import {promises as fs} from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const separator = args.indexOf('--');
const command = separator === -1 ? args : args.slice(separator + 1);
if (!command.length) throw new Error('Usage: pnpm with:pglite -- <command> [args...]');

const ownsSocketDirectory = !process.env.PGLITE_SOCKET_DIR;
const socketDirectory = process.env.PGLITE_SOCKET_DIR || await fs.mkdtemp(path.join(os.tmpdir(), 'getbookmarklets-pglite-'));
if (!path.isAbsolute(socketDirectory)) throw new Error('PGlite requires an absolute socket directory');
await fs.mkdir(socketDirectory, {recursive:true, mode:0o700});
const info = await fs.lstat(socketDirectory);
if (!info.isDirectory() || info.uid !== process.getuid?.() || (info.mode & 0o077) !== 0) throw new Error('PGlite requires a private, app-owned socket directory');
const socketPath = path.join(socketDirectory, '.s.PGSQL.5432');
const databaseURL = `postgresql://postgres:postgres@/postgres?host=${encodeURIComponent(socketDirectory)}`;

/** @type {import('node:fs/promises').FileHandle | undefined} */
let owner;
/** @type {import('node:child_process').ChildProcess | undefined} */
let server;
/** @type {import('node:child_process').ChildProcess | undefined} */
let child;
/** @type {Promise<void> | undefined} */
let shutdownPromise;
let stopping = false;
let requestedExit = 0;

/** @param {number} ms */
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function canConnect() {
    return new Promise(resolve => {
        const connection = net.createConnection({path:socketPath});
        connection.once('connect', () => {connection.end(); resolve(true);});
        connection.once('error', () => resolve(false));
        connection.setTimeout(500, () => {connection.destroy(); resolve(false);});
    });
}

async function waitForServer() {
    const deadline = Date.now() + 30000;
    while (!stopping && Date.now() < deadline) {
        if (await canConnect()) return;
        if (server && (server.exitCode !== null || server.signalCode !== null)) throw new Error('PGlite exited before its private socket was ready');
        await delay(100);
    }
    throw new Error(stopping ? 'PGlite startup interrupted' : 'PGlite did not start on its private Unix socket');
}

async function acquireOwnership() {
    owner = await fs.open(path.join(socketDirectory, 'owner.lock'), 'a', 0o600);
    // flock operates on this shared descriptor. The kernel releases it on process death.
    const descriptor = owner.fd;
    const code = await new Promise((resolve, reject) => {
        const lock = spawn('/usr/bin/flock', ['--exclusive', '--nonblock', '3'], {stdio:['ignore', 'ignore', 'inherit', descriptor]});
        lock.once('error', reject);
        lock.once('exit', resolve);
    });
    if (code === 0) return true;
    await owner.close();
    owner = undefined;
    if (code !== 1) throw new Error(`Cannot acquire PGlite ownership: flock exited ${code}`);
    return false;
}

/** @param {import('node:child_process').ChildProcess | undefined} process */
async function stop(process) {
    if (!process || process.exitCode !== null || process.signalCode !== null) return;
    const closed = new Promise(resolve => process.once('close', resolve));
    const force = setTimeout(() => process.kill('SIGKILL'), 5000);
    process.kill('SIGTERM');
    try {await closed;} finally {clearTimeout(force);}
}

function shutdown() {
    stopping = true;
    shutdownPromise ??= (async () => {
        await stop(child);
        await stop(server);
        if (owner) {await owner.close(); owner = undefined;}
        if (ownsSocketDirectory) await fs.rm(socketDirectory, {recursive:true, force:true});
    })();
    return shutdownPromise;
}

async function main() {
    if (!(await canConnect())) {
        if (await acquireOwnership()) {
            if (stopping) return requestedExit;
            if (!(await canConnect())) {
                try {
                    const existing = await fs.lstat(socketPath);
                    if (!existing.isSocket()) throw new Error('Refusing to replace a non-socket PGlite endpoint');
                    await fs.unlink(socketPath);
                } catch (error) {
                    if (!error || typeof error !== 'object' || !('code' in error) || error.code !== 'ENOENT') throw error;
                }
                console.log(`Starting PGlite server at ${databaseURL}`);
                server = spawn('pglite-server', [`--db=${process.env.PGLITE_DB || 'memory://'}`, `--path=${socketPath}`, '--extensions=pgcrypto', '--max-connections=10'], {stdio:'inherit'});
                server.on('error', error => console.error('PGlite process error:', error.message));
            } else {
                await owner?.close(); owner = undefined;
            }
        }
        await waitForServer();
    }
    if (stopping) return requestedExit;
    const [executable, ...parameters] = command;
    const result = await new Promise((resolve, reject) => {
        child = spawn(executable, parameters, {stdio:'inherit', env:{...process.env, DATABASE_URL:databaseURL, PGLITE_SOCKET_DIR:socketDirectory, DOMAIN:process.env.DOMAIN ?? ''}});
        child.once('error', reject);
        child.once('exit', (code, signal) => resolve(code ?? (signal === 'SIGINT' ? 130 : 143)));
    });
    return result;
}

for (const [signal, code] of /** @type {const} */ ([['SIGINT', 130], ['SIGTERM', 143]])) {
    process.once(signal, () => {
        requestedExit = code;
        shutdown().then(() => process.exit(code)).catch(error => {console.error(error); process.exit(1);});
    });
}

try {
    const code = await main();
    await shutdown();
    process.exitCode = requestedExit || code;
} catch (error) {
    if (!requestedExit) console.error(error);
    await shutdown();
    process.exitCode = requestedExit || 1;
}
