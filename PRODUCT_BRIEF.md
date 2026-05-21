# Product Brief

## Target user

Account managers. They own a book of named customers and are measured on retention, expansion, and renewal outcomes. They do not write SQL, do not want a CRM admin console, and have ~5 minutes between meetings to figure out what to do next.

## Core workflows — the five questions

The product exists to answer these five questions, and only these five:

1. **Who are our customers?** — A scannable list of accounts with the few fields an AM actually uses (segment, owner, ARR band, health, last-touch date). Not a 60-column grid.
2. **Who should we contact next?** — A ranked list of contacts/accounts surfaced from recency, signal, and stage — with the reason shown next to the suggestion.
3. **Which opportunities are moving?** — Pipeline changes since last view: stage advances, slips, new opps, and stalled ones. Movement, not a static pipeline dump.
4. **Which renewals are at risk?** — Upcoming renewals flagged by health signals (usage drop, support load, sentiment, exec change), with the signal shown.
5. **What changed and can we trust it?** — Every AI-derived answer is paired with the underlying records and timestamps that produced it. If the AM can't audit it, we don't show it.

## Non-goals — explicit

- **Not Salesforce.** No custom objects, no workflow builder, no permission matrices, no admin tooling.
- **No vague AI features.** No "AI insights" tile, no generic chat-with-your-CRM, no summaries that aren't tied to specific records.
- **No production customer data.** Synthetic fixtures only. No connecting to a real CRM, mailbox, or warehouse during the labs.
- **No hidden integrations.** Every data source is visible in-repo as a fixture or a declared MCP tool. Nothing pulled from a service the user can't see.

## Privacy constraints

- **Invoice amounts must not appear in the UI.** Pricing/invoice fields may exist in fixtures for shape, but are forbidden in any rendered view, summary, or AI answer.
- Forbidden-in-UI fields are tracked in `DOMAIN_MODEL.md` and enforced when slices land.

## Demo-data assumptions

- All data is synthetic, generated under `seeds/`, and committed to the repo.
- Fixtures cover the realistic case, the empty state, and at least one boundary-value row per entity.
- No row corresponds to a real person or company; names are obviously synthetic.

## Acceptance evidence

Before a slice is declared done, the following are shown:

- The slice answers one of the five questions end-to-end against synthetic fixtures (screenshot or short demo).
- Every AI-derived claim links to the source records that produced it.
- No forbidden-in-UI field appears in the rendered output.
- `HANDOFF.md` records what landed, test status, and the next recommended slice.
