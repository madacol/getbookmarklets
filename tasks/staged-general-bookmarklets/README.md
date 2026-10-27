---
status: done
---

# Stage five general bookmarklets into production

## Outcome

Publish Copy Page as Markdown, Form Draft Saver, Link Collector, Sort & Filter Any Table, and Focus Reader in production with accepted status using immutable source URLs in Marco's madacol/web-automation GitHub repository. Respect the existing two-per-16-hour submission limit.

## Accepted decisions

Marco requested all five suggestions, authorized using his existing GitHub repository, and selected staged submissions within the existing limit. On October 17 at 22:48 UTC, he explicitly requested acceptance of these submissions, superseding the earlier pending-review instruction for these five only. Other submissions still require the separate review workflow. One slot was used by the harmless temporary condition test at approximately 22:18 UTC on October 17 and that temporary entry was deleted.

On October 18 at 01:16 UTC Marco explicitly instructed keeping script usage unchanged and changing its default behavior instead of changing the task configuration. The existing submit-staged-bookmarklets.mjs command now submits and accepts by default; the original prompt was updated in place to describe that behavior. Do not require approval of the superseded configuration proposal before continuing.

## Progress

Source work was completed by task general-bookmarklets in /tmp/web-automation-bookmarklets.qw8Ata. The first production batch added one script; subsequent batches may add two after at least 16 hours and 10 minutes.

All five sources are published in madacol/web-automation commit db7ad690e457857159928c200d5848fe3fa37e9a. Ten real-browser tests pass against the standalone artifacts. All five immutable raw URLs return 200 and match their tested hashes. Copy Page as Markdown is verified in production as c8970498-a675-40da-bbbb-4a6bc300a26c with status accepted at 2026-10-17T22:51:55.367Z, after matching its immutable source, stored hash, and ID both before and after acceptance. A separate unauthenticated GET of the public listing returned HTTP 200 and included its source URL. Its session was logged out.

The October 18 16:00 UTC run used the unchanged pnpm exec node .auto-tasks/submit-staged-bookmarklets.mjs --max 2 command and exited successfully. It submitted and verified accepted status for Form Draft Saver (c774d034-313e-465a-ac4a-0aa3c3ecd1f5, submitted 2026-10-18T16:00:39.328Z, accepted 2026-10-18T16:00:44.206Z) and Link Collector (122e3aae-7b65-4fb2-8b03-1894ad189f17, submitted 2026-10-18T16:00:40.778Z, accepted 2026-10-18T16:00:45.144Z). The helper checked their immutable source hashes and exact production identities, saved per-entry evidence to .auto-tasks/staged-bookmarklets.json, and logged out. No rate-limit response occurred. At the end of that run, three scripts were accepted; Sort & Filter Any Table and Focus Reader remained unsubmitted. The next allowed batch was after 2026-10-19T08:10:40.778Z, and the existing --ready command returned false immediately after that batch. Task, command, condition command, and schedule were unchanged.

The existing task remains active at 16:00 UTC daily starting October 18 for three occurrences, with the same .auto-tasks/submit-staged-bookmarklets.md prompt path and the same submit-staged-bookmarklets.mjs --ready condition command. Authoritative declarations were rechecked after implementation and remain revision 2, hash sha256:31b13d0449b443b7dbe16173823aebfe952a7a7835fa252f79809db0390f5def. No task-configuration change or new approval was requested. The earlier proposal to use publish-staged-bookmarklets.md and a different condition (poll 3EB0C402ED672E2D0EA68C) is superseded and is not needed for this implementation; no claim is made that its pending poll was canceled. The separate daily production review at 16:15 UTC remains unchanged.

The unchanged submitStaged interface now accepts already-submitted pending entries, submits a due batch, and verifies acceptance of the new entries. Acceptance uses the existing internal helper, permits only the five named sources at the tested immutable commit, refuses changed IDs/URLs/hashes or rejected rows, verifies accepted status, saves per-entry accepted_at evidence, and logs out even on failure. The original --ready mode now includes acceptance retries even after all entries have IDs, without allowing new submissions during cooldown. No separate acceptance command is needed.

Twenty-two helper tests pass, including the default submission-and-acceptance behavior, acceptance retry during cooldown without changing its deadline, batch size, reconciliation, rate-limit handling, scope restrictions, hash/identity/status mismatches, and a false-success server response. The new default behavior failed first, then passed after implementation (/tmp/bookmarklets-default-red.log and /tmp/bookmarklets-default-helper-tests.log). The exact scheduled condition command also returned false in the minimal scheduler environment. Running the unchanged pnpm exec node .auto-tasks/submit-staged-bookmarklets.mjs --max 2 against the real current manifest safely deferred with four remaining entries and the original 2026-10-18T14:49:28.188Z deadline; no submission or production mutation was attempted during cooldown.

The existing application unit suite still passes (35 tests; /tmp/bookmarklets-default-app-unit.log). pnpm check still reports the existing 51 errors and one warning in unrelated files (/tmp/bookmarklets-default-check.log). Browser tests were not rerun because neither the website nor the five tested bookmarklet artifacts changed; admin acceptance was already verified against production and this default-behavior change has request-level integration coverage. The project-wide task-store validator also encounters the existing flat tasks/done, tasks/active, and tasks/todo.md layout; those unrelated files were preserved. The web-automation task store validates cleanly.

## Completion

The October 19 16:00 UTC run used the unchanged pnpm exec node .auto-tasks/submit-staged-bookmarklets.mjs --max 2 command and exited successfully. It submitted and verified accepted status for Sort & Filter Any Table (d8cbfbdd-db0f-4eeb-a3e5-b94444b23d2a, accepted 2026-10-19T16:00:47.612Z) and Focus Reader (84632ad7-9c76-46a4-a656-c9cf4d110288, accepted 2026-10-19T16:00:48.499Z). The helper verified immutable source hashes and exact production identities, saved accepted_at evidence, and logged out. No rate-limit response occurred and no unrelated submissions were changed.

At 2026-10-19T16:01:00.447Z, a separate unauthenticated request to the production public accepted-script listing returned HTTP 200. Decoding the real SvelteKit payload confirmed that all five exact immutable source URLs and their tested hashes are present. All five manifest entries have verified script IDs and accepted_at evidence; remaining and unsubmitted are both zero. The task was marked done and removed from OPEN.md.

No publishing work remains. The existing submit-staged-bookmarklets.mjs --ready command returns false, so the remaining scheduled occurrence will skip silently. Task configuration and the separate daily production review workflow were left unchanged. The task-store validator still reports the unrelated legacy tasks/active, tasks/done, and tasks/todo.md layout issues recorded above; those files were preserved.
