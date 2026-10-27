import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockKitModule = () => ({
    /**
     * @param {number} status
     * @param {Record<string, unknown>} data
     */
    fail: (status, data) => ({ status, ...data })
});

/**
 * @param {Record<string, string>} entries
 */
const createRequest = (entries) => ({
    formData: async () => ({
        /** @param {string} key */
        get: (key) => entries[key] ?? null
    })
});

describe('review scripts route', () => {
    beforeEach(() => {
        vi.resetModules();
        vi.clearAllMocks();
    });

    it('loads scripts needing review', async () => {
        const scripts = [{
            script_id: 'script-1',
            source_url: 'data:text/javascript,alert(1)',
            content_hash: '0'.repeat(64),
            status: 'needs_review',
            created_at: '2026-05-15T00:00:00.000Z'
        }];
        const otherScripts = [{
            script_id: 'script-2',
            source_url: 'data:text/javascript,alert(2)',
            content_hash: '1'.repeat(64),
            status: 'accepted',
            created_at: '2026-05-14T00:00:00.000Z'
        }];
        const sql = vi.fn()
            .mockResolvedValueOnce({ rows: scripts })
            .mockResolvedValueOnce({ rows: otherScripts });

        vi.doMock('@sveltejs/kit', mockKitModule);
        vi.doMock('#lib/server/checkPermissions_MW.js', () => ({
            /**
             * @param {string} _permission
             * @param {Function} handler
             */
            checkPermissions_MW: (_permission, handler) => handler
        }));
        vi.doMock('#lib/server/db.js', () => ({ sql }));

        const { load } = await import('./+page.server.js');

        await expect(load(/** @type {any} */ ({}))).resolves.toEqual({ scripts, otherScripts });
        expect(sql).toHaveBeenCalledTimes(2);
    });

    it('accepts a script by storing a fresh hash for reviewed content', async () => {
        const sql = vi.fn().mockResolvedValue({ rows: [] });
        const source_url = 'data:text/javascript,alert(1)';
        const getScriptSource = vi.fn().mockResolvedValue('alert(1);');
        const createScriptContentHash = vi.fn().mockReturnValue('a'.repeat(64));

        vi.doMock('@sveltejs/kit', mockKitModule);
        vi.doMock('#lib/server/checkPermissions_MW.js', () => ({
            /**
             * @param {string} _permission
             * @param {Function} handler
             */
            checkPermissions_MW: (_permission, handler) => handler
        }));
        vi.doMock('#lib/server/db.js', () => ({ sql }));
        vi.doMock('#lib', () => ({ getScriptSource }));
        vi.doMock('#lib/server/scriptHash.js', () => ({ createScriptContentHash }));

        const { actions } = await import('./+page.server.js');
        const result = await actions.accept(/** @type {any} */ ({
            request: createRequest({
                script_id: 'script-1',
                source_url
            }),
            fetch: vi.fn()
        }));

        expect(result).toEqual({ accepted: 'script-1' });
        expect(getScriptSource).toHaveBeenCalledWith(source_url, expect.any(Function));
        expect(createScriptContentHash).toHaveBeenCalledWith('alert(1);');
        expect(sql.mock.calls[0]).toEqual([
            expect.any(Array),
            source_url,
            'a'.repeat(64),
            'script-1',
        ]);
    });

    it('rejects a script', async () => {
        const sql = vi.fn().mockResolvedValue({ rows: [] });

        vi.doMock('@sveltejs/kit', mockKitModule);
        vi.doMock('#lib/server/checkPermissions_MW.js', () => ({
            /**
             * @param {string} _permission
             * @param {Function} handler
             */
            checkPermissions_MW: (_permission, handler) => handler
        }));
        vi.doMock('#lib/server/db.js', () => ({ sql }));

        const { actions } = await import('./+page.server.js');
        const result = await actions.reject(/** @type {any} */ ({
            request: createRequest({ script_id: 'script-1' })
        }));

        expect(result).toEqual({ rejected: 'script-1' });
        expect(sql.mock.calls[0]).toEqual([
            expect.any(Array),
            'script-1'
        ]);
    });

    it('updates a script source URL, status, and content hash', async () => {
        const sql = vi.fn().mockResolvedValue({ rows: [] });
        const source_url = 'data:text/javascript,alert(2)';
        const getScriptSource = vi.fn().mockResolvedValue('alert(2);');
        const createScriptContentHash = vi.fn().mockReturnValue('b'.repeat(64));

        vi.doMock('@sveltejs/kit', mockKitModule);
        vi.doMock('#lib/server/checkPermissions_MW.js', () => ({
            /**
             * @param {string} _permission
             * @param {Function} handler
             */
            checkPermissions_MW: (_permission, handler) => handler
        }));
        vi.doMock('#lib/server/db.js', () => ({ sql }));
        vi.doMock('#lib', () => ({ getScriptSource }));
        vi.doMock('#lib/server/scriptHash.js', () => ({ createScriptContentHash }));

        const { actions } = await import('./+page.server.js');
        const result = await actions.update(/** @type {any} */ ({
            request: createRequest({
                script_id: 'script-2',
                source_url,
                status: 'accepted'
            }),
            fetch: vi.fn()
        }));

        expect(result).toEqual({ updated: 'script-2' });
        expect(getScriptSource).toHaveBeenCalledWith(source_url, expect.any(Function));
        expect(createScriptContentHash).toHaveBeenCalledWith('alert(2);');
        expect(sql.mock.calls[0]).toEqual([
            expect.any(Array),
            source_url,
            'accepted',
            'b'.repeat(64),
            'script-2'
        ]);
    });

    it('deletes a script', async () => {
        const sql = vi.fn().mockResolvedValue({ rows: [] });

        vi.doMock('@sveltejs/kit', mockKitModule);
        vi.doMock('#lib/server/checkPermissions_MW.js', () => ({
            /**
             * @param {string} _permission
             * @param {Function} handler
             */
            checkPermissions_MW: (_permission, handler) => handler
        }));
        vi.doMock('#lib/server/db.js', () => ({ sql }));

        const { actions } = await import('./+page.server.js');
        const result = await actions.delete(/** @type {any} */ ({
            request: createRequest({ script_id: 'script-2' })
        }));

        expect(result).toEqual({ deleted: 'script-2' });
        expect(sql.mock.calls[0]).toEqual([
            expect.any(Array),
            'script-2'
        ]);
    });
});
