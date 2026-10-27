---
status: done
---

# Recover the database reliably across website restarts

## Outcome

Graceful or forced termination of the website/database process group does not strand persistent directory locks or block its next start. Preserve the private Unix socket and persistent application data.

## Evidence and plan

The October 27 protected Caddy activation stopped the site at 12:09:53 UTC while its PGlite wrapper held the empty `state.lock` directory. All recorded lease processes subsequently exited, but that directory remained. New starts timed out acquiring it, and Site Manager stopped before starting later websites. The activation rolled back configuration without confirming backend recovery. The abandoned empty directory was moved aside after checking timestamps and dead lease PIDs; the site and the 17 managed backends recovered. No database records or files were deleted.

Replace lease JSON, heartbeat and directory-lock state with a kernel-managed database ownership lock; existing clients may reuse the private socket while its parent command owns the server. Test restart and persistence using disposable database data, run project checks and browser coverage, then verify the live launcher after a controlled restart. Coordinate the activation recovery-reporting fix in the bot repository's service-boundary task.

## Completion

Completed on 2026-10-27. `scripts/with-pglite.js` now retains a kernel ownership lock while its command owns the database; process death releases ownership without persisted leases, heartbeats or directory locks. Existing clients reuse the private socket. The red regression reproduced the abandoned-directory failure; `pnpm test:pglite-lifecycle` now passes abandoned-state startup, client reuse, graceful restart, forced process-group termination, automatic lock release and committed-row preservation in a disposable database. `pnpm check` reports zero errors/warnings, all 35 unit tests and all 31 production Chromium tests pass.

The production website was gracefully restarted and is running the repaired launcher with the ownership lock held. HTTPS returns 200. Before/after counts match: one user, 38 scripts and 309 retained historical log bodies; cookie-bearing headers remain zero. Interactive live browser checks cover landing/add navigation and a 390-pixel phone layout without JavaScript errors or overflow. No commit or push was performed; this server serves the working tree and selected production build.

The [dated recovery report](/home/mada/whatsapp-llm-bot/tasks/evidence/security-activation-recovery-2026-10-27/report.md) contains test logs, process/lock verification, database counts, screenshot and final health evidence. Protected Caddy/voice activation remains a separate waiting task in the bot repository; its corrected rollback checks are prepared and tested.
