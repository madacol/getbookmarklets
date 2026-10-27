import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-vercel';

const outDir = process.env.SVELTE_KIT_OUT_DIR || '.svelte-kit';

export default defineConfig({
	plugins: [sveltekit({
		outDir,
		adapter: adapter({ runtime: 'nodejs24.x' }),
		csrf: {
			trustedOrigins: [
				'https://getbookmarklets.babyjarvis.com',
				'https://getbookmarklets.ts.babyjarvis.com'
			]
		}
	})],
	preview: {
		allowedHosts: ['getbookmarklets.babyjarvis.com', 'getbookmarklets.ts.babyjarvis.com']
	},
	test: {
		include: ['src/**/*.{test,spec}.{js,ts}']
	}
});
