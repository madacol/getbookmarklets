import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_URL: {},
	NODE_ENV: { schema: value => value ?? 'development' },
	DOMAIN: { schema: value => value || undefined }
});
