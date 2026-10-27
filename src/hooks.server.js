import { sql } from '#lib/server/db.js';

/** @type {import('@sveltejs/kit/hooks').Handle} */
export const handle = async ({ event, resolve }) => {
    const request_start_time = Date.now();

    const method = event.request.method;
    const path = event.url.pathname;
    const params = Object.fromEntries([...event.url.searchParams].map(([name, value]) => [name, /password|secret|token|session|authorization|api.?key/i.test(name) ? '[REDACTED]' : value]));
    const headers = Object.fromEntries([...event.request.headers].filter(([name]) => ['accept', 'content-type', 'host', 'origin', 'user-agent', 'sec-fetch-site'].includes(name)));

    /*********************/

    const response = await resolve(event);

    /*********************/

    // exit if route is not found
    if (response.status === 404) {
        return response;
    }

    // get response time in milliseconds
    const response_time = Date.now() - request_start_time;

    await sql`
        INSERT INTO logs (
            path,
            method,
            params,
            headers,
            user_session,
            body,
            response_body,
            response_time,
            response_status
        ) VALUES (
            ${path},
            ${method},
            ${params},
            ${headers},
            ${event.locals.user},
            ${null},
            ${null},
            ${response_time},
            ${response.status}
        ) RETURNING log_id
        ;
    `;

    return response;
};
