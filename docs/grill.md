# Grill log

A hostile review of APPogado from four seats: a UPSIA judge (rubric: problem 10, solution 15,
business model 20, hypotheses and experiment sequence 25, executing the experiments 30), a
practising Philippine lawyer, a privacy officer, and an engineer. Each hole is tagged:

- **repo**: can be fixed in this repository (code, copy, docs, templates).
- **field**: needs people or the outside world (interviews, signatures, a lawyer's review, a source
  that this environment cannot open). The repo can only prepare for it.

Sources for the findings: `reports/APPogado competition feature priorities.md` on branch
`research/competition-features` (search-summary evidence; verify before quoting).

## Round 1 (2026-12-09)

| # | Seat | Hole | Tag | Status |
|---|---|---|---|---|
| H1 | Lawyer | The tracker gave every lawyer a 15-hour personal minimum and told the solo sample lawyer "minimum met" at 22 h. 15 h applies only in a registered organization; a solo owes 30 h (24 h with the incentive). | repo | **Closed.** Solo / registered organization setting on `/app/ulas`; answer lines on ULAS, Today, report, for-lawyers and chat use `personalLine()`; tests. D36 |
| H2 | Lawyer | Fund cap shown as a conflict; incentive, report due date and fines missing. | repo | **Closed.** `ULAS_CONFIG` traced to the SC FAQ and Advisories; incentive modelled; due date 31 Jan 2028 and fine range on screen; `docs/ulas-rules.md` rewritten |
| H3 | Lawyer | "Hours credited" sounds like an official ruling (Advisory 7). | repo | **Closed.** "Logged" everywhere; "the ULAS Board decides"; banned by script (C12) |
| H4 | Judge | No answer to "why not just use the SC ULAS Portal?"; constraint (d) open. | repo + owner | **Closed in repo.** Portal panel and portal CSV on `/app/ulas`. Decision D37 is **proposed**; CLAUDE.md (d) stays unticked until the owner confirms |
| H5 | Lawyer | `/for-lawyers` stated a CPRA conclusion before any lawyer review. | repo | **Closed.** "Designed to follow ... a lawyer has not reviewed it yet"; banned by script (C14). D38 |
| H6 | Lawyer | "Verified on {date}" implies good standing; the Law List shows admission only. | repo | **Closed.** "Roll number checked on {date}"; `?` definition says what it does not prove; banned by script (C13). D38 |
| H7 | Judge | No assumptions map, Test Cards or Learning Cards. | repo + field | **Closed in repo.** `data/experiments.json` (A1–A10, E1–E9, L1). Running the tests is field work (F1) |
| H8 | Judge | Nothing in the demo shows evidence. | repo | **Closed.** `/evidence`. D40 |
| H9 | Judge | Client tests would need people to type real problems. | repo | **Closed.** Test sessions with fictional scenario cards (`/admin/test`, `data/scenarios.json`). Participants type the card in their own words, which also tests the intake. D39 |
| H10 | Judge | No measure of completion, time or drop-off. | repo | **Closed.** Step log with CSV export and results against pass marks |
| H11 | Judge | The one-page brief (A3) has no test instrument. | repo | **Closed.** Brief-decision test on the brief page in lawyer sessions; planted conflict on b03 |
| H12 | Judge | No market sizing or unit economics; the 30% solo share is unsourced. | repo + field | **Closed in repo.** `docs/market.md`, every input labelled. Replacing the 30% is field work (F1) |
| H13 | Judge | No prepared answers to predictable questions. | repo | **Closed.** `docs/judge-qa.md` |
| H14 | Judge | No LOIs, partner letters or templates. | repo + field | **Closed in repo.** `docs/validation/`. Signatures are field work (F2) |
| H15 | Judge | Work and Financial Plan missing. | repo + field | **Closed in repo.** `docs/wfp.md`. Peso amounts are the team's (F5) |
| H16 | Judge | No list of what the team owns for the IP assignment. | repo + field | **Closed in repo.** `docs/ip.md`. LAMBAT ownership needs confirming (F6) |
| H17 | Privacy | Test logging could capture typed text or identifiers. | repo | **Closed.** Log takes no strings; participant codes only; tests prove a typed story never reaches storage or the CSV |
| H18 | Lawyer | Chat answers, advice refusal and danger wording unreviewed (M18). | field | Open: F3 |
| H19 | Judge | Every number came from search summaries. | field | Open: F4 |
| H20 | Judge | Gates (a)–(c), interviews, mentor LOI, TTBDO endorsement. | field | Open: F1–F5 |

## Round 2 (2026-12-09, after round 1 fixes)

| # | Seat | Hole | Tag | Status |
|---|---|---|---|---|
| R2-1 | Judge | "Pass marks fixed in advance" had nothing to show it. | repo | **Closed.** `/evidence` says the pass marks are in the version history from 9 Dec 2026, so any change is visible |
| R2-2 | Lawyer | The tracker said the incentive was "Missed", but Advisory 5 (2026) extends the first-period deadline to claim it. | repo | **Closed.** "Probably missed", with the Advisory 5 caveat |
| R2-3 | Privacy | Ending a session left the participant's fictional story in the demo store for the next person. | repo | **Closed.** End session also resets the demo |
| R2-4 | Judge | E2 said "5 sample briefs"; the inbox has 4 new ones. | repo | **Closed.** E2 names b01–b04 |
| R2-5 | Lawyer | `/for-lawyers` promised to keep lawyers "ULAS-compliant". | repo | **Closed.** "Keep your ULAS record ready for the Supreme Court's portal"; banned by script (C12) |
| R2-6 | Lawyer | Bookings and brief pages said pro bono hours "count toward your ULAS hours". | repo | **Closed.** "Go into your ULAS log ... the ULAS Board decides"; banned by script (C12) |
| R2-7 | Lawyer | Any pro bono matter was treated as ULAS service; ULAS service must be for a qualified beneficiary. | repo + field | **Closed in repo.** `?` definition of qualified beneficiary on the brief page; ULAS page note; the Portal CSV lists "proof the client qualifies" as evidence to keep. The indigency test itself is unconfirmed (F4) |
| R2-8 | Judge | The pitch deck is a required document and nothing prepared it. | repo | **Closed.** `docs/pitch.md`: 7 slides, assets, 90-second demo path |
| R2-9 | Engineer | The test bar was hidden on the full-bleed map page, where clients choose a lawyer. | repo | **Closed.** Strip above the map; no page scroll at 1440 and 390 px (checked) |

## Round 3 (2026-12-09, after round 2 fixes)

| # | Seat | Hole | Tag | Status |
|---|---|---|---|---|
| R3-1 | Engineer | Nothing stopped the removed wording from coming back. | repo | **Closed.** Five new compliance-script rules (C12–C14), checked against old and new wording |
| R3-2 | Engineer | README, checklist and lessons did not record the changes. | repo | **Closed.** README section; checklist C12–C15; three lessons |
| R3-3 | Judge | The Portal status line used the demo date (25 Nov 2026) for a fact checked on 9 Dec 2026. | repo | **Closed.** States the real check date |

Round 3 found no further repo holes from the four seats. **What remains is field work**:

## Remaining holes: field only

| # | What | Who | Blocks |
|---|---|---|---|
| F1 | Run E1–E5 (about 20 lawyer and 20 client sessions) and replace the assumed 30% solo share | Team | Execution (30) and hypotheses (25) scores; M13 |
| F2 | Collect lawyer LOIs (target 8) and partner letters (target 1–2) | Team | Market Validation requirement |
| F3 | Lawyer review of `docs/compliance-rules.md`, the revenue model (E6, gate a) and the chat wording (M18) | Team + lawyer | Real users; CPRA answers in the pitch |
| F4 | Read the SC FAQ, Manual, Advisories 1/5/7 and the Rules at source; confirm the indigency test and the incentive deadline (gate b) | Team + lawyer | Every ULAS number on slides |
| F5 | Proof of UP enrolment, mentor LOI, TTBDO endorsement, WFP peso amounts, signed Conditional IP Assignment | Team | Application completeness |
| F6 | Confirm LAMBAT ownership or permission for the reused design patterns | Owner | IP assignment |
| F7 | Owner confirms decision D37 (export to the Portal) and ticks constraint (d) in CLAUDE.md, or chooses otherwise | Owner | Constraint (d) |
| F8 | Verification source (gate c): the hand-check timing (E5) and the Certificate of Good Standing step | Team | Real lawyer listings |
