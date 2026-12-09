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

| # | Seat | Hole | Tag | Fix |
|---|---|---|---|---|
| H1 | Lawyer | The tracker tells every lawyer the personal minimum is 15 hours. Per the SC FAQ (31 May 2025, via summary), 15 h applies only to lawyers who pool hours in a registered organization; a solo must personally render 30 h (24 h with the early-completion incentive). The sample solo lawyer is told "minimum met" at 22 h, which is wrong. | repo | Lawyer setting `inRegisteredOrg`; solo minimum 30 h; fix answer lines on ULAS, Today, report, for-lawyers, chat; update tests |
| H2 | Lawyer | Fund cap shown as a "conflict" with a 75% firm figure nobody could trace; the 60% early-completion incentive is not modelled; the compliance report due date (31 Jan 2028) and the fines (PHP 1,000–1,500 per hour short) are not shown. | repo | Update `ULAS_CONFIG` statuses and sources, model the incentive, show due date and stakes; rewrite `docs/ulas-rules.md` |
| H3 | Lawyer | "Hours credited" sounds like an official ruling. ULAS Advisory 7 (2026) warns about representations on accreditable activities. | repo | "Logged" everywhere; "may qualify; the ULAS Board decides" |
| H4 | Judge | "Why not just use the SC ULAS Portal?" has no answer in the product. Portal Phase 1 is live (3 Mar 2026); Phase 2 (hour logging, reports) is not seen live. Constraint (d) is still open. | repo + owner decision | Portal status panel and a portal-ready CSV export on `/app/ulas`; record the recommended decision (export to the portal) as **proposed**, for the owner to confirm |
| H5 | Lawyer | `/for-lawyers` says the listing "stays within the CPRA rules", a legal conclusion before any lawyer review (gate a). | repo | "Designed to follow the CPRA rules on advertising. A lawyer has not reviewed this yet." |
| H6 | Lawyer | "Verified on {date}" implies good standing. The SC Law List shows admission only (name, date, roll number). | repo | Say what was checked: "Roll number checked on {date}"; update the `?` definition |
| H7 | Judge | 55 of 100 points need hypotheses and run experiments. The repo has no assumptions map, no Test Cards, no Learning Cards. | repo (plan) + field (running them) | `data/experiments.json` with A1–A10 and E1–E9, pass marks fixed in advance; the ULAS desk research as Learning Card L1 |
| H8 | Judge | Nothing in the demo shows evidence. Judges click through screens built on personas (M13 open). | repo | `/evidence` page rendering the assumptions grid, the experiment sequence and the Learning Cards, with honest zero counts |
| H9 | Judge | Client tests would need real people to type real problems, which the data gate forbids. | repo | Test-session mode: facilitator picks a scenario card; the intake and chat prefill from it; reset between participants |
| H10 | Judge | No way to measure completion, time or drop-off in a test session. | repo | Step events (no typed text) stored on the test device, exportable as CSV |
| H11 | Judge | The one-page brief (assumption A3) has no test instrument. | repo | In test mode, the lawyer brief screen asks "Could you decide from this? What is missing?" and times the decision |
| H12 | Judge | Business model slide has no worked market sizing or unit economics; the 30% solo share is unsourced. | repo (doc) + field (replace the 30%) | `docs/market.md` with every input labelled as sourced, estimated or assumed |
| H13 | Judge | No prepared answers to the predictable questions (LexMeet, SC portal, CPRA, Data Privacy Act, AI, PAO overlap, UP priority fit). | repo | `docs/judge-qa.md` |
| H14 | Judge | Market Validation requires LOIs and partner agreements; the team has none and no templates. | field (signatures) + repo (templates) | `docs/validation/` with interview guides, consent note, lawyer LOI and partner letter templates, Test and Learning Card templates |
| H15 | Judge | 6-month Work and Financial Plan is required and missing. | repo (draft) + field (amounts) | `docs/wfp.md` draft with activities, milestones and budget lines; peso amounts marked for the team |
| H16 | Judge | Conditional IP Assignment needs a clear list of what the team owns and what is third-party. | repo | `docs/ip.md`: own code, vendored MIT skill, Leaflet (BSD-2), OSM tiles (ODbL, usage policy), fonts (OFL) |
| H17 | Privacy | Test-session logging could become personal data if it captures typed text or identifiers. | repo | Log step names and timings only; no text, no IP, no names; say so on screen; a test proves no typed text is stored |
| H18 | Lawyer | The chat's general answers, the advice refusal and the danger wording are unreviewed (M18). | field | Lawyer review. Repo already labels them on screen |
| H19 | Judge | Every number in the research came from search summaries (sc.judiciary.gov.ph returned 403 here). | field | Verify at source before slides; table in the report |
| H20 | Judge | Gates (a) CPRA review, (b) ULAS rules, (c) verification source, M13 interviews, mentor LOI, TTBDO endorsement. | field | Owner and team |

Order of work: H1–H6 (correctness, judges who know ULAS will catch them), then H7–H11 (the
55 points), then H12–H17 (application pack), then grill again.
