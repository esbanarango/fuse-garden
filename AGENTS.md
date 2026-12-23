# Fuse Garden
Project workflow adapted from ECC rules/common/{testing,code-review,security,development-workflow}.md.
Read STACK.md and docs/ecc/PLAN.md first. Keep simulation deterministic, assets original and browser state local.
Plan observable outcomes. Write a failing test, implement, refactor, check 80%+ simulation line coverage.
Run mix test, npm test, npm run build and npm run browser against a running server.
Review diffs for focused functions, clear names, cleanup and edge cases.
Before committing inspect tracked files for secrets, untrusted markup, CSRF, origin checks,
unexpected network calls, dependency drift and unnecessary permissions.
No external hooks or global configuration changes.
