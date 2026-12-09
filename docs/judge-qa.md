# Judge questions and answers (grill H13)

Prepared answers for the UPSIA panel. Each answer says what the team can back today. Figures come
from search summaries; check them at the source before the pitch (`docs/ulas-rules.md`, `docs/market.md`).
Rubric weights: problem 10, solution 15, business model 20, hypotheses and sequence 25, execution 30.

| # | Question | Answer | Backing |
|---|---|---|---|
| 1 | Is this just a prototype? | Yes, on sample data, on purpose: no real client data enters until a lawyer reviews our CPRA and data rules. What we have run so far is on `/evidence`: [fill in from Learning Cards before the pitch]. | `/evidence`, Learning Cards, signed LOIs |
| 2 | How are you different from LexMeet? | LexMeet (2019–2020 press) charges clients a prepaid credit and takes a share of consultation fees. We are free for clients, the lawyer pays a flat fee, and nothing is shared. We found no local tool that pairs the brief with a ULAS log. | MB 2019, MB 2020. Check LexMeet's current status |
| 3 | Why not just use the SC ULAS Portal? | The Portal is where hours are reported; we do not replace it. Hour logging (Phase 2) is not live yet, lawyers were told to record from January 2025, and the first-period window after Phase 2 is 60 working days. We keep the log and evidence during the year and export one row per activity for the Portal. | Advisories 1 (2025), 5 and 7 (2026); `/app/ulas` portal panel; D37 |
| 4 | Is this lawyer advertising? | There is no public directory (D42). A client describes the problem; a fixed rule sends the redacted brief to up to 3 lawyers who handle it; the client sees identical factual cards of the lawyers who offered and chooses one. Lawyers never browse clients. CPRA Sec. 17 allows only dignified, verifiable, factual information; that is all a card shows. A lawyer has not reviewed this yet; that review is experiment E6 and gate (a). | CPRA Canon II Sec. 17 (numbering to confirm); `lib/match.ts`; `checklists/compliance.md` |
| 4b | Is routing indirect solicitation or a paid referral? | The client starts it, and the client confirms. The rule is public and neutral (area, language, city, how many briefs each lawyer got this week, distance, rotation) and never reads payment: a lawyer who does not subscribe gets the same briefs, and a script fails the build if the rule ever reads plan or price. The subscription pays for tools (matters, ULAS, firm view), not for clients. This is the question we most want the lawyer reviewer to answer. | D42; C2, C9; `scripts/compliance-check.mjs`; `lib/match.test.ts` |
| 5 | Is the subscription fee-sharing? | No. The fee is flat and does not change with the number or value of matters (CPRA Secs. 43–44). Avvo's US legal-services product closed in 2018 after ethics bodies objected to a per-service marketing fee; we built the model to avoid that. | Legal Resource PH; Hinshaw on Avvo |
| 6 | What about the Data Privacy Act? | Legal-matter data is sensitive personal information. We ask for explicit consent at intake, redact by default, and hold sample data only. Before a pilot: NPC registration and a privacy impact assessment. Test sessions use fictional scenario cards and log no typed text. | NPC Circular 2023-07; NPC Advisory 2024-02; D39 |
| 7 | Is the AI giving legal advice? | No AI runs in this phase; the assistant is scripted and says so. It refuses "what should I do" questions and routes to a lawyer. Any later AI follows the SC's 2026 framework (a human decides) and the NPC AI advisory. We never claim to work like a lawyer, which is what cost DoNotPay a USD 193,000 FTC settlement. | D34; docs/chat.md; A.M. No. 25-11-28-SC; FTC order |
| 8 | PAO, IBP and law clinics already help poor clients. Why you? | Our client side is for first-time clients who are not indigent. The DOJ–law school agreement already sends non-indigent clients to clinics, which shows the gap. ULAS-eligible matters are flagged, not promised. PAO handled 833,279 cases in 2023. | MB 2024; Manila Times 2024 |
| 9 | Legal tech is not a UP priority area. Why fund this? | It is an outlier and we say so. The case: SDG 16.3 (equal access to justice), a new SC mandate on every covered lawyer, the SC's own digital-justice plan (SPJI), and a model where lawyers pay for the social side. | UP innovation priorities; SC SPJI |
| 10 | How do you verify lawyers? | Roll number checked by hand against the SC Law List, which proves admission only, so we also ask for a Certificate of Good Standing at sign-up during the pilot. Re-checked yearly. Each card says what was checked and when. E5 times the check. | D38; `/admin/verification` |
| 11 | How big is the market? | Bottom-up: about 200 QC lawyers in year one is PHP 1.8 to 2.6 million a year at our assumed price. The national figures rest on an assumed 30% solo share that E1 will replace. | `docs/market.md` |
| 12 | What if lawyers do not feel the ULAS pain? | Then the tracker goes and the brief inbox carries the lawyer value. That is the written fail rule for E1, fixed before we ran it. | `data/experiments.json` E1 |
| 13b | Is the Q&A a forum that gives legal advice? | No. Questions are general, checked for personal details and approved by a moderator before they appear. Answers explain the law in general, carry the info-not-advice notice, name no lawyer, and send anyone with their own problem to describe it. The sample answers are written by the team and say so. | D46; C5, C17 |
| 13 | Who owns the code? | The team wrote it. Third-party parts are open-source (MIT, BSD-2, OFL) or reused design patterns from a team-owned project. Listed in `docs/ip.md`. | `docs/ip.md` |

## Answers to avoid

- "Lawyers will pay" without a signed LOI count.
- "We are compliant with the CPRA" before gate (a). Say "designed to follow; under lawyer review".
- "Hours are credited." Say "logged; the ULAS Board decides".
- Any TAM figure as the headline.
