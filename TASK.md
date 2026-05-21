# TASK — Slice 1: Accounts & Contacts

## Product question (verbatim from `PRODUCT_BRIEF.md`)

> **Who are our customers?** — A scannable list of accounts with the few fields an AM actually uses (segment, owner, ARR band, health, last-touch date). Not a 60-column grid.

This slice answers the question with the fields the domain model currently declares (`name`, `industry`, `renewalDate`, embedded `contacts`). The richer fields the brief lists (segment, owner, ARR band, health, last-touch date) are **not** in `DOMAIN_MODEL.md` and are deferred — see Out of scope.

## Entities and fields in scope

All fields are already declared in `DOMAIN_MODEL.md`. No model change required.

- `Account`: `id`, `name`, `industry`, `renewalDate`, `contacts`
- `Contact`: `id`, `accountId`, `name`, `role`, `email` (embedded under `Account.contacts`)

Forbidden-in-UI fields to watch (must not leak into responses): `Opportunity.value`, any literal `invoiceAmount`. Neither belongs in this slice; flag if either appears.

## Files to add or change

- `src/routes/accounts.ts` — replace the hardcoded `[]` with a real read of `seeds/accounts.json`; add `GET /accounts/:id` returning the single account (with embedded contacts) or `404` when not found.
- `src/server.ts` — no change expected (route already registered).
- `tests/accounts.spec.ts` — extend the existing spec:
  - List endpoint returns all seeded accounts with required shape (already drafted, currently failing — will pass once the route is wired).
  - Empty-contact account (`Cetus Agri Co-op`) returns `contacts: []`, never `null` (per `DOMAIN_MODEL.md` empty-state contract).
  - Account with `renewalDate: null` is preserved as `null`.
  - `GET /accounts/:id` returns the matching account.
  - `GET /accounts/:id` returns `404` for an unknown id.
  - No response includes a field literally named `value` or `invoiceAmount` (privacy guard).

## Fixtures consumed

- `seeds/accounts.json` — already covers the realistic case, the empty-contacts boundary (`Cetus Agri Co-op`), and the `renewalDate: null` boundary. No new fixture rows required for this slice.

## Out of scope (deferred)

- **Segment, owner, ARR band, health, last-touch date** on `Account` — fields the brief mentions but `DOMAIN_MODEL.md` does not declare. Route through `crm-domain-modeler` in a later slice before adding.
- **Search, filter, sort, pagination** on the accounts list — polish, not slice 1.
- **Standalone `GET /contacts` flat endpoint** — not needed to answer question #1; contacts are reachable via the embedded array on each account.
- **Opportunity pipeline** — Slice 2.
- **Activity timeline / last-touch derivation** — Slice 3.
- **Renewal-risk flagging on `renewalDate`** — Slice 4. The field is returned raw here; no risk computation.
- **UI / frontend** — repo is API-only on day one per `CLAUDE.md`.
