# Decisions

Decisions that shape this build, in plain language. Every ambiguity from the original brief was resolved before coding; the reasoning is recorded here so nothing is a mystery later.

## How the price is calculated (plain language)

1. **Material cost.** Take the roof area you entered, multiply it by the material's rate per square foot, then add a **waste factor** (default 10%) on top of that. The 10% covers cut-offs, mistakes, and odd roof shapes — nobody uses every shingle that comes off the truck.
2. **Tear-off cost.** Multiply the roof area by a tear-off rate that depends on how many layers of old roofing are up there (more layers = more work = higher cost per sq ft).
3. **Adjust for difficulty.** Multiply the combined material + tear-off total by the **pitch multiplier** and the **stories multiplier**. A steep two-storey roof is riskier and slower than a walkable single storey, so it costs more for the same square footage.
4. **Permit fee.** Add a flat permit fee (default $350).
5. **Range.** Everything above is the *midpoint* estimate. We show a range by pulling the midpoint down and up by the **range spread** (default 12%), so a job that "should" cost $18,000 shows up as roughly $16,000–$20,000.

All five inputs (waste factor, tear-off rates, multipliers, permit fee, spread) live in the `modifiers` collection in the database — never in the frontend, and never in the calculation file as literals.

## Configuration versioning

Every save in the Owner Panel creates a **new** config document (version +1, active) and flips the old one to inactive. This was chosen because:

- It gives free history — you can always see what the estimator looked like when an older lead was captured.
- A lead submitted *while* you save never reads a half-edited config; it uses whichever version was active at the moment of the request.
- The public `GET /api/config` and the calculator always read the single `is_active: true` document, so the estimator always sees one consistent, complete config.

## Seed data oddities (already resolved)

- **`multiplier: "1.12"` string:** the seed script runs every numeric option field through `Number()` before insertion, so the database stores `1.12` as a number, never as a string.
- **Legacy lead `ld_0917` (Bill Tanner):** references a `slate_natural` material and `chimney_count` / `gutter_replace` answers that do not exist in the current config. `answers` is a schemaless `Mixed` field specifically so this historical lead stays valid and viewable, even though it can no longer be recalculated. The Owner Panel shows whatever keys exist in `answers` — it does not force them into today's question list.
- **Seed lead figures are not reproducible.** The three seeded leads (e.g., Ana Ruiz 21,480–27,260) carry hand-authored sample numbers captured under older config versions and are *not* expected to reproduce with the current formula. The task brief states this explicitly. The only reproducible check is the calculator sanity test in the README (8440–10742 for the documented answer set).

## Auth approach

- JWT in an HTTP-only cookie (`northline_owner_session`), `SameSite=Lax`, `Secure` in production.
- No token is ever written to `localStorage`/`sessionStorage` — the app checks auth on load by calling `GET /api/admin/leads` once and treating `401` as logged out.

## Scope cuts

Explicitly out of scope (listed as optional stretch goals in the brief and skipped to protect the 24-hour window):

- Multi-tenancy
- Granular role permissions (Dale and Marcus have identical access)
- Config rollback UI (history exists in the DB; the UI to restore it is not built)
- Email/SMS notifications on new leads
- CSV export, webhooks
- Config rollback UI (history exists in the DB; the UI to restore it is not built)

### Adding new questions from the Owner Panel (implemented)

`+ Add New Question` on the Questions page is supported. The backend `PUT /api/admin/config` already accepts an arbitrary question payload (any `key`/`label`/`type`/`options`), so no schema change was needed:

- The new question's `key` is auto-generated (`q<timestamp>`); the calculator only reads the five known keys (`roof_area`, `material`, `pitch`, `layers`, `stories`), so a new question never alters the estimate math.
- Saving persists through the existing config flow: version +1, old version flipped to inactive, and the question immediately appears in the public estimator (which renders questions dynamically and sorts by `order`).
- The form validates label/order and, for Select, requires at least one choice with a code + display name (matching the backend's zod rules).

## Questions for Dale

- Should the estimator collect an address field, or is name/phone/email sufficient for follow-up?
- Confirm the waste factor (10%) and permit fee ($350) are right for typical Columbus jobs, and whether the range spread (12%) should be narrower or wider.
- Is the two-storey multiplier enough, or do you want a separate "multi-level/complex roof" surcharge?

## What's next

1. Deploy (Vercel frontend, Render backend, MongoDB Atlas) and fill in the live links in the README.
2. Ask Dale the questions above.
3. Optional: config rollback UI, new-lead notifications, CSV export.