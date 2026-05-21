---
name: crm-slice-planner
description:
  Turn a user request into a single-slice plan grounded in BUILD_PLAN.md and
  PRODUCT_BRIEF.md. Use at the start of a slice, or whenever a new request
  needs to be scoped before code is written. Output TASK.md and
  DONE_CRITERIA.md tied to one slice and one of the five product questions.
  Stop if the request spans more than one slice.
---

Inputs:

- `BUILD_PLAN.md` (slice order and rules)
- `PRODUCT_BRIEF.md` (the five questions, non-goals, privacy constraints)
- The user's request for the next slice

Workflow:

1. Read `BUILD_PLAN.md` and identify which numbered slice the request belongs to. If it maps to none, stop and ask the user to reframe against the plan.
2. Read `PRODUCT_BRIEF.md` and pick exactly one of the five questions this slice answers. Quote the question verbatim in `TASK.md`.
3. List the entities and fields the slice will touch. If a needed field is missing from the domain model, stop and route to `crm-domain-modeler` before planning further.
4. Draft `TASK.md` with: the slice name and number, the one product question, the entities/fields in scope, the routes or files to add or change, and the seed fixtures the slice depends on.
5. Draft `DONE_CRITERIA.md` with the acceptance evidence from `PRODUCT_BRIEF.md`: end-to-end answer against synthetic fixtures, source records cited for any AI-derived claim, no forbidden-in-UI field rendered, tests added under `tests/`, and a `HANDOFF.md` plan.
6. List the out-of-scope items the slice intentionally defers, naming the later slice that will pick them up.

Constraints:

- Stay within the product boundary. The slice must serve one of the five questions in `PRODUCT_BRIEF.md`, honor its non-goals and privacy rules, and not render forbidden-in-UI fields.
- Stay within `DOMAIN_MODEL.md`. Do not invent fields in the plan; route model changes to `crm-domain-modeler` first.

Output:

- `TASK.md` at repo root: slice name, the one product question, entities/fields in scope, files to add or change, fixtures consumed, out-of-scope list.
- `DONE_CRITERIA.md` at repo root: the acceptance bullets the slice must satisfy before `crm-handoff-writer` runs.

Stop conditions:

- The request spans more than one slice in `BUILD_PLAN.md` → stop and ask the user to split it.
- The request needs a field the domain model does not declare → stop and hand off to `crm-domain-modeler`.
- The request conflicts with a non-goal or privacy constraint in `PRODUCT_BRIEF.md` → stop and surface the conflict.
- The request does not map to one of the five product questions → stop and ask the user which question this serves.
