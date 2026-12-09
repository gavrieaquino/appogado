# Design critique, 9 Dec 2026

Scope: every route in `docs/ia.md` (client flow, `/find`, lawyer workspace, chat), at 1440×900 and 390×844, on the static build at HEAD `446909c`. Checked against `.claude/skills/gis-ui-kit/docs/rules.md`, the CLAUDE.md house rules, `checklists/qa.md` and `checklists/compliance.md`.

Baseline: `lint`, `test` (46/46), `check:compliance`, `build` and `smoke` (25 checks) all pass. Screenshots match `docs/screens/`.

Severity: **A** hurts the demo or pitch · **B** breaks a house rule (accessibility, copy) · **C** polish.

## Findings

| # | Sev | Area | Finding | Rule | Fix | Size |
|---|---|---|---|---|---|---|
| 1 | A | Shell, client | Rail says "Find a lawyer", "For lawyers", "Ask the assistant"; phone tab bar says "Near you", "Lawyers", "Ask". On a phone, "Lawyers" sits next to "Near you" and reads as the directory, but it opens the lawyer sales page. | One term per concept (`docs/words.md`) | Short labels that keep the meaning: "Find", "Ask", "For lawyers" (EN) and matching FIL in `lib/copy.ts:10-15`; add to `words.md` | S |
| 2 | A | Shell, lawyer | Phone tab bar has 6 items (Today, Inbox, ULAS, Bookings, Ask, Account). D30 caps it at 5; PR #10 added the sixth. Desktop says "Assistant", phone says "Ask". | D30 | Move Account out of the tab bar (reach it from Today's Plan tile and a header link), keep "Assistant" on both. New decision D36 | S |
| 3 | A | `/app/inbox/brief/?id=` | No `<h1>` and no answer line. It is the only lawyer screen that does not open with the line that answers its question. | Answer first; a11y heading order | Answer card as `<h1>`: "Urgent debt matter. Check for a conflict with QuickPeso Lending, then decide." | S |
| 4 | A | `/describe/review` | The brief made from the client's story is titled "Work and employment matter" (repeats the eyebrow), and its facts stay in first person ("I resigned..."). The sample brief on Home and in the inbox reads "Final pay not released after resignation" / "Client resigned...". The brief the demo makes looks weaker than the sample it promises. | Answer first; consistency | Template builds the title from the story (matter + what is wanted) and turns "I/my" into "Client/the client's"; unit tests in `lib/` | M |
| 5 | B | `/find`, shell | Targets under 44 px: lawyer links in office rows 32 px (`find/map.module.css:56`), map footer links 40 px (`:94`), language toggle 40 px (`LangToggle.module.css:3`), `.btn-sm` 40 px ("Use my location", `globals.css:39`). Smoke only fails under 38 px. | 44 px targets | Raise all four to 44 px; raise the smoke threshold to 44 | S |
| 6 | B | `/app/ulas` "How we count" | Raw value `2025-01-01` reaches the UI and wraps as "2025-01- / 01". | Raw data never reaches the UI | Format as "1 Jan 2025" where the rules table renders (`lib/ulas.ts:10` value stays ISO) | XS |
| 7 | B | `/find` phone | Island truncates the instruction: "Set your location to find ...". | Write the action | Phone copy "Set your location" / "Itakda ang lokasyon" (`lib/copy.ts:242`) | XS |
| 8 | B | `/describe` step 1 | Sentence starts with a lowercase term button: "consent ?: you choose each one separately." | Plain words | "Give your consent ? for each one separately." EN + FIL | XS |
| 9 | C | Today, ULAS | Big numbers switch between ink and purple with no rule (Today: 22 ink, 4 / 26 Nov / 1 / 76 / ₱750 purple; ULAS: 38 ink, 2.9 and 17 Jan purple). | One look | One rule: numbers in ink, purple only on the number a tile links from. Record in `design/components.md` | S |
| 10 | C | Today (desktop) | ULAS tile has a dead gap between the meter label and the stats row (tile stretches to the New briefs tile). | Bento density | Add the next milestone line ("Halfway: 8 hours to go") in the gap, or pin stats to the bottom on purpose | XS |
| 11 | C | Client pages | `<h1>` size differs: `/ask` about 56 px, Home about 40 px, brief review about 32 px. | Type scale | One client `<h1>` size; Home's answer line stays the largest | S |
| 12 | C | Data, copy | Currency mixed: "PHP 3,000" in briefs, "₱750" on Account and ULAS. | One term per concept | Pick "₱" (or "PHP") in `words.md`, update `data/*.json` | XS |
| 13 | C | Home | Ruled-paper lines (`home.module.css:8`) run through the hero text. | Motion and texture that only decorate | Your call: keep, limit to the area below the hero, or remove | XS |

## Checked and not a problem

- `?` term buttons and bento tiles look small to an automated check, but both extend their hit area with `::after` (44 px and the whole tile).
- The contrast flags were false positives (segmented thumb, meter label measured against the track).
- The wordmark letter animation settles in under 1 s; the half-drawn letters in my full-page captures came from the capture method, not the app.
- Compliance: the EN + FIL notice is on Home, `/ask`, `/describe/review`; "Scripted, not AI" is on both chats; the `/find` order is stated on screen; nothing ranks or features a lawyer. M18 (lawyer review of chat answers) still blocks real users.
