---
name: refresh-deployment
description: Use when asked to deploy or refresh this project.
---

# Refresh Deployment

This server serves the project working tree and the production artifact selected in `website.json`, supervised by `caddy-sites-manager.service`. Its private URL is `https://getbookmarklets.ts.babyjarvis.com/`. Deployment, committing and pushing are separate actions; report their status accurately.

Run relevant checks before deployment: `pnpm check`, `pnpm test:unit`, `pnpm test:pglite-lifecycle` and `pnpm test:integration:pglite`. Browser tests use disposable private Unix-socket databases and installed system Chromium.

Build a fresh artifact from the project root:

```
release_dir=".svelte-kit-security-$(date -u +%Y%m%dT%H%M%SZ)"
SVELTE_KIT_OUT_DIR="$release_dir" pnpm build:vite
```

Set this project's `service.environment.SVELTE_KIT_OUT_DIR` in `website.json` to that directory, then run `site-manager deploy website.json`. The changed artifact setting makes the supervisor restart the registered backend. Verify the actual new process and artifact, HTTPS response, private database socket and browser behavior before reporting deployment complete. Keep the previous artifact until acceptance passes.

Keep `PGLITE_DB` pointed at the persistent database and `PGLITE_SOCKET_DIR` at its private app-owned directory outside the workspace. The launcher owns its database lifetime through a kernel lock; clients reuse the socket without heartbeat/lease directories. Use `pnpm build:vite` so database migrations run in the service launcher during rollout rather than as part of the build.
