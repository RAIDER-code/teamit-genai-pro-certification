# DONE_CRITERIA — Slice 1: Accounts & Contacts

The slice is done when **all** of the following are demonstrable on the diff, before `crm-handoff-writer` runs.

## End-to-end against synthetic fixtures

- [ ] `GET /accounts` returns every account in `seeds/accounts.json` with `id`, `name`, `industry`, `renewalDate`, and a `contacts` array.
- [ ] `GET /accounts/:id` returns the single matching account (with embedded contacts) for each seeded id.
- [ ] `GET /accounts/:id` returns HTTP `404` for an id not present in the seeds.
- [ ] An account with no contacts (`Cetus Agri Co-op`) is returned with `contacts: []` — never `null` — honoring the empty-state contract in `DOMAIN_MODEL.md`.
- [ ] An account with `renewalDate: null` is returned with that field as JSON `null`, not omitted, not coerced.

## Source records cited for any AI-derived claim

- [ ] No AI-derived field is rendered in this slice. (List + detail are direct reads of `seeds/accounts.json`; there is nothing inferred to cite.) If an AI-derived field is added, every value must link back to the seed record id that produced it.

## No forbidden-in-UI field rendered

- [ ] No response body contains a field literally named `invoiceAmount` (anywhere, any casing of the path).
- [ ] No response body contains `Opportunity.value` or any pricing/invoice field. (None should exist in `accounts.json`; a test asserts it stays that way.)
- [ ] A grep over the diff shows no new occurrence of `invoiceAmount` in `src/`.

## Tests under `tests/`

- [ ] `tests/accounts.spec.ts` covers: full-list shape, empty-contacts boundary, `renewalDate: null` boundary, detail success, detail 404, and the forbidden-field guard.
- [ ] `npm test` passes.
- [ ] `npm run lint` passes.
- [ ] `npm run typecheck` passes.

## HANDOFF.md plan

- [ ] After the slice lands, `crm-handoff-writer` produces `HANDOFF.md` recording: what landed (list + detail), changed files, test status, the deferred fields routed to `crm-domain-modeler`, and Slice 2 (Opportunity Pipeline) as the next recommended slice.
