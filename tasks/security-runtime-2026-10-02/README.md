---
status: done
---

# Use the selected Node runtime for production children

## Outcome

Derive the child command PATH from the production launcher's executable rather than Node 24.2.0. Verify checks, unit tests, relevant browser coverage, and the live child runtime after restarting the backend. Marco authorized the server security fixes on October 2.

## Completion

October 2: production launcher derives its Node bin directory from `process.execPath`; manifest pins Node 24.21.0 and an appropriate child PATH. Supervisor reconciled the process group and live Node processes all report the patched executable; backend HEAD returns 200. Unit tests pass (35). The required production-launcher browser check passes with the project's PGlite wrapper, an owned in-memory database and installed sandboxed system Chromium. Initial attempts exceeded the wrapper's 10-second PGlite startup deadline; warming the same isolated fixture allowed the normal wrapper flow to complete. `pnpm check` still reports 51 errors and one warning in unrelated existing application files, including missing Node type definitions; no source edits in those files are part of this runtime correction.
