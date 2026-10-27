// Only historical authentication payloads and credential fields are redacted.
// Request and response bodies for other routes remain unchanged.
/** @param {{sql: (parts: TemplateStringsArray) => unknown}} pgm */
exports.up = pgm => pgm.sql`
    UPDATE logs SET body = NULL, response_body = NULL
    WHERE method = 'POST' AND path ~ '^/(login|signup)(/|$)';

    UPDATE logs SET
        headers = COALESCE((
            SELECT jsonb_object_agg(key, value)
            FROM jsonb_each(headers)
            WHERE key !~* 'cookie|authorization|password|secret|token|session|api.?key'
        ), '{}'::jsonb),
        params = COALESCE((
            SELECT jsonb_object_agg(key, CASE
                WHEN key ~* 'password|secret|token|session|authorization|api.?key' THEN to_jsonb('[REDACTED]'::text)
                ELSE value END)
            FROM jsonb_each(params)
        ), '{}'::jsonb)
    ;
`;

// Credential redaction is not reversed by a down migration.
exports.down = () => {};
