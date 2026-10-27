---
status: done
---

# Provide Marco a local admin login

## Outcome

Marco can sign in as madacol at https://getbookmarklets.ts.babyjarvis.com and open /admin. Use the separate local PGlite database and a new local-only password; do not reset master, copy production credentials, or change bookmarklet submissions.

## Authorization and findings

On October 27 at 13:24 UTC Marco clarified that madacol was a suggested username and authorized creating a new user if needed. The local database contains only master. .env contains database configuration, while .env.bookmarklets-auth contains the production madacol login for getbookmarklets.com, not a local login. The documented master password and the earlier misinterpreted password suggestion both failed; no passwords were reset.

## Plan

Protect .env.bookmarklets-local with Git ignore, snapshot ignore, and mode 600. Generate a separate strong password, create madacol through the normal local signup form, assign the existing local master role, verify normal login and admin access, and log out. Keep passwords and sessions out of task evidence.

## Completion

Completed on October 27, 2026. Created the new local madacol account through the normal HTTPS signup form at getbookmarklets.ts.babyjarvis.com. Verified that its signup session belongs to the separate local PGlite database through the private Unix socket, then granted only that new user the existing local master role. The user ID is 6302d0ad-e646-413a-bfe8-02af96b8ad2c. No existing account, production database, production credential, role definition, bookmarklet submission, or application source was changed.

A fresh normal login using the generated local password succeeded, and the authenticated /admin/__data.json response verified access to the review queue. Both temporary test sessions were logged out. The generated local-only credentials are saved in .env.bookmarklets-local with mode 600; git check-ignore confirms exclusion, and snapshot-ignore.txt now excludes that exact credentials file. No password, password hash, or session cookie is recorded in task evidence. Verification used the real signup/login/admin/logout flow rather than a session shortcut. No application runtime code changed, so additional application unit/browser suites were not rerun for this account-provisioning operation.
