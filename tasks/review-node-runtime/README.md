---
status: waiting
waiting_for: App-owned confirmation of the existing daily review task's runtime condition update
---

# Restore the daily production review runtime

## Outcome

Restore the existing daily-production-bookmarklet-review task without pinning its condition to a removable NVM version directory. Preserve the daily 16:15 UTC schedule, review instructions, credentials, and approval policy for bookmarklet submissions.

## Diagnosis

The condition invokes /home/mada/.nvm/versions/node/v24.21.0/bin/node, which no longer exists. Reproducing that exact command fails before the queue check starts. The current NVM default resolves to Node v24.22.1; the minimal scheduler PATH instead finds unsupported system Node v18.20.4. A launcher must resolve the NVM default explicitly without inherited shell configuration or credentials.

## Progress

Added .auto-tasks/run-node.sh, which initializes /home/mada/.nvm without interactive shell configuration and runs the configured default via nvm exec --silent default node. The default alias is node, so the launcher selects the current installed NVM default rather than a specific version directory. No runtime, dependency, or browser installation was needed. Replaced the queue helper's stale version-specific shebang with /usr/bin/env node; its source-review behavior and credentials were unchanged.

Verified the launcher with the scheduler's exact minimal environment (PATH=/usr/local/bin:/usr/bin:/bin and LANG=C.UTF-8, no inherited credentials). It selected Node v24.22.1, completed the real production queue check successfully, printed exactly false because the queue was empty, and logged out. It also preserved a quoted argument, emitted only the child script's true output, and propagated an intentional child exit status of 7. Bash syntax checking passed. The seven queue-helper tests and all 35 application unit tests pass (/tmp/bookmarklets-runtime-queue-tests.log and /tmp/bookmarklets-runtime-unit.log). pnpm check still reports the existing 51 errors and one warning in unrelated files (/tmp/bookmarklets-runtime-check.log). No website behavior or bookmarklet artifacts changed, so browser tests were not rerun.

Proposed only this existing task's condition update: ["/bin/bash", ".auto-tasks/run-node.sh", ".auto-tasks/bookmarklets-queue.mjs"]. The task ID, 16:15 UTC daily schedule, prompt path, instructions, requester, and unrelated completed staging task were preserved. change_auto_tasks returned confirmation_requested, poll 3EB03B95277ED358DA9A0A, proposal sha256:c4637c7ba2b018e22ad8890cd1368883148bc5d14c9ff96b645a18dfa0053c80. A subsequent authoritative read still shows revision 3 and the old missing-node condition; the scheduled fix is not yet active. The Auto-tasks workflow requires app-owned confirmation of this configuration update.

The scheduler documentation says already-reserved occurrences retain their original condition snapshot. Do not assume that updating the active declaration repairs the October 26 failed occurrence's retained retry. The manual live check found no submissions awaiting review; inspect remaining failed-occurrence receipts through supported app controls after approval if needed, without editing declaration or receipt storage directly.

## Next step

After app confirmation, inspect the authoritative declaration and verify the new condition is active. Claim this task with the current session's 30-minute lease before evidence changes. Recheck the exact condition under the minimal environment, document any retained failed-occurrence state, then add completion evidence, mark done, remove ownership and waiting fields, and remove the link from OPEN.md. Do not claim the existing pending proposal is active or create a duplicate task.
