# AI Log

An honest record of how this project was built with AI assistance.

## Tools used

- **opencode** (this CLI) as the assistant across the whole build — planning, writing code, running commands.
- **git** for version control; one commit per build-order step as the spec required.
- **Node.js / npm** for runtime, dependencies, seed script, and the manual calculator sanity check.
- **MongoDB** (local `mongod`) as the database; verified inserts and versioning via a `node -e` Mongoose probe.
- **PowerShell / curl / Invoke-RestMethod** for API smoke tests of every endpoint.

## One concrete AI mistake and its fix

**Mistake:** while smoke-testing the `PUT /api/admin/config` flow, I constructed a PowerShell test command that had a syntax error (a missing closing parenthesis in a chained expression). PowerShell rejected the *entire* script block at parse time — including the `PUT` call — so the test silently did nothing and I nearly concluded versioning was broken.

**Fix:** I split the test into smaller, independent commands instead of one long chain, re-ran the login/config-read/PUT sequence cleanly, and confirmed the config version bumped 3 → 4 with the old version flipped to inactive. Lesson applied: keep verification commands short and single-purpose so a parse error can't masquerade as a logic bug. (This also showed why the repo's verification checklist keeps each check as its own one-liner.)

## What was hand-written vs. AI-generated

| Part | How it was produced |
|---|---|
| Mongoose models (`Config.js`, `Lead.js`) | Transcribed verbatim from the build spec |
| Seed data and pricing formula (`calculator.js`) | Transcribed verbatim from the build spec |
| API controllers, routes, middleware | AI-authored from the API contract in the spec, then verified against it endpoint-by-endpoint with live requests |
| React components and pages | AI-authored to match the exact file tree and behavior rules in the spec |
| Auth check (cookie-based session, no browser storage) | AI-authored per section 8 rules |
| Verification (checks 1–4, curl tests, calculator sanity check) | Run by hand through the terminal — no AI involvement in executing them |
| `DECISIONS.md` and this `AI_LOG.md` | Hand-written summaries of decisions and the one AI mistake above |

Everything AI-generated was reviewed against the spec (schema shapes, request/response contracts, validation rules) before committing. No pricing values or credentials were ever hardcoded in the frontend — confirmed by the grep check in the verification checklist.