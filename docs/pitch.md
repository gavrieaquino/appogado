# Pitch deck outline (UPSIA, 5 to 7 slides)

Required topics: problem, solution or MVP, market, customer feedback, team. Most points sit under
customer feedback (hypotheses 25, execution 30), so it gets two slides. Square brackets are filled in
from the field work; do not pitch with them empty. Numbers: check at the source first (`docs/ulas-rules.md`).

| # | Slide | Rubric | Content | Assets |
|---|---|---|---|---|
| 1 | Problem | Problem 10 | **Lawyer:** 60 ULAS hours every 3 years; a solo lawyer must give 30 personally; PHP 1,000–1,500 fine per hour short; Portal hour logging not live yet, with a 60-working-day window once it opens. **Client:** about 36% of Filipinos had a legal problem in 5 years; 37% of them did nothing (GOJUST). [One lawyer quote, one client quote] | Interview quotes |
| 2 | Solution (MVP) | Solution 15 | Three frames: describe once (EN/FIL) → one-page brief with conflict check → the lawyer's ULAS answer line and Portal export. Callouts: no ranking, info-not-advice notice, sample data until a lawyer review | `docs/screens/` 03, 07, 09 |
| 3 | Market and model | Business model 20 | Flat lawyer subscription (PHP 750 founding, 1,099), free for clients, no fee share (CPRA 43–44). SOM: about 200 QC lawyers ≈ PHP 1.8–2.6M a year; TAM in small print with "estimate" label. Competitor grid: LexMeet, SC ULAS Portal, Paladin | `docs/market.md`; [E7 price result] |
| 4 | Assumptions and sequence | Hypotheses 25 | The 2×2 map; E1–E9 in order with pass marks fixed on 9 Dec 2026 (version history) | `/evidence` screenshot (34) |
| 5 | What we learned | Execution 30 | Learning Card table: n, result, pass or fail, decision. L1 (desk research) already changed the product: the tracker told a solo lawyer "minimum met" at 22 h; the SC FAQ says 30 h. [L2 onwards from E1–E3] [LOIs signed: n at PHP __] [partner letters] | `/evidence`; signed letters (anonymised) |
| 6 | Team and next 6 months | Team; WFP | Roles, UP status, mentor, TTBDO endorsement; WFP headline: interviews, lawyer review, data privacy readiness, QC pilot or a written decision to stay a demo | `docs/wfp.md` |
| 7 | Safeguards (optional) | Supports 15, 20 | CPRA (identical, unranked listings; flat fee), Data Privacy Act (consent, redaction, sample data; test log keeps no typed text), AI (scripted now; SC 2026 framework later) | `docs/judge-qa.md` |

## Live demo path (90 seconds)

1. `/for-lawyers/` hero, then **Open the lawyer demo**.
2. `/app/ulas/`: read the answer line; switch "On my own" to "registered organization" and back; show the Portal panel.
3. `/app/inbox/brief/?id=b03`: the conflict check locks Accept.
4. `/evidence/`: the map and the honest zeros (or the real counts by then).

Use **Reset demo** before presenting. The demo date is fixed at 25 Nov 2026 so numbers do not move.
