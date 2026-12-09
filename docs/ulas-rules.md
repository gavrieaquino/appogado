# ULAS rules (A.M. No. 22-11-01-SC)

**Status: UNCONFIRMED, now traced to official documents (9 Dec 2026).** The figures below come
from the Supreme Court's own FAQ and ULAS Advisories, but this team could only read them through
search-engine summaries: sc.judiciary.gov.ph returns 403 to this build environment. A lawyer must
read the official texts and confirm every row before the tracker shows anything to a real user
(gate (b) in CLAUDE.md, open item M5). Research notes: branch `research/competition-features`,
`research_notes/APPogado competition feature priorities/ulas_and_regulation.md`.

## Rules the tracker depends on

| Rule | Value used | Source | Config key |
|---|---|---|---|
| Minimum hours | 60 per compliance period | SC FAQ [1]; SC PIO | `minimumHours` |
| Compliance period | 36 months; first period 1 Jan 2025 to 31 Dec 2027 | SC FAQ [1] | `periodMonths`, `periodStart` |
| Rules took effect | 3 Feb 2025 (not the period start; hours count from 1 Jan 2025, Advisory 1 s. 2025) | SC PIO; Advisory 1 s. 2025 [3] | none |
| Compliance report due | 31 Jan 2028 (31 days after the period ends) | SC FAQ [1] | `reportDueDays` |
| First period only | Log hours, file the report and pay within 60 working days of Portal Phase 2 going live | Advisory 5 s. 2026 [4] | shown as text |
| Fund payment | PHP 500 per hour offset | SC FAQ [1] | `contributionPerHour` |
| Fund cap | 50% of the 60 hours (30 h), for individuals and registered organizations | SC FAQ [1] | `contributionCapShare` |
| Early-completion incentive | 24 h (40%) in the first year of the period raises the cap to 60% (36 h) | SC FAQ [1]; deadline extended by Advisory 5 s. 2026 [4] | `incentiveHours`, `incentiveMonths`, `incentiveCapShare` |
| Lawyers abroad | May pay for 100% | SC FAQ [1] | not modelled |
| Personal minimum, solo | 30 h (60 less the 30 h cap); 24 h with the incentive | Follows from the cap | `soloPersonalMinimum` |
| Personal minimum, registered organization | 15 h (25%), cannot be pooled or paid | Manual via Comania [6]; Ocampo & Suralvo [7] | `orgPersonalMinimum` |
| Registered organization pool | 60 × covered lawyers | Ocampo & Suralvo [7] | `firmSummary` |
| Fine | Two to three times the fund payment for each hour short: PHP 1,000 to 1,500 per hour; possible delinquent IBP membership and no Certificate of Good Standing | Rules Sec. 25 via SC FAQ [1]; GSE primer [8] | `fineMin`, `fineMax` |
| What counts | Only actual pro bono legal aid service is accreditable; take care in how activities are represented | Advisory 7 s. 2026 [5] | wording rule: "logged", never "credited" |

**Resolved since 24 Nov 2026.** The start-date conflict (January vs February 2025) was the period
start vs the effective date. The cap conflict (50% vs 60%) was the base cap vs the incentive. The
75% and 100% figures for registered organizations were not found in any official text and are dropped.

**The correction that mattered (grill H1, decision D36).** The old tracker used 15 hours as every
lawyer's personal minimum and told the solo sample lawyer "minimum met" at 22 hours. 15 hours applies
only inside a registered organization. A solo lawyer must give 30 hours personally.

## Coverage and exemptions

Not covered (SC FAQ [1]): lawyers with at least 35 years of practice (counted from signing the Roll)
**or** aged 60 or over; justices, judges and judiciary officials and employees; PAO lawyers; lawyers
with physical or mental disabilities; lawyers admitted during the first period (for that period).
One news report says "and"; the FAQ says "or". The tracker follows the FAQ.

**Open:** the qualified-beneficiary (indigency) test; documentation required per hour; the exclusion
certificate procedure; whether the registered organization report is due in 30 days or one month.

## Official SC ULAS Portal

- Phase 1 (registration, intent to aggregate, accreditation of outreach programs) launched 3 Mar 2026,
  behind a Philippine Judiciary Platform account [9].
- Phase 2 (logging hours, generating compliance reports) was promised "within the year" in Aug 2026
  (Advisory 7). Not seen live as of 9 Dec 2026.
- No import format has been published.

**Proposed role of the tracker (decision D37, owner to confirm):** prepare and export. APPogado keeps
the lawyer's working log and evidence notes during the period (Advisory 1 s. 2025 tells lawyers to
record hours before the Portal exists) and produces one row per activity for copying into the Portal.
It files nothing with the Court and never says hours are credited.

## Tracker logic (as built in `lib/ulas.ts`)

```
period        = 36 months from period_start
exempt        = age >= 60 OR years >= 35 OR admitted this period OR excluded office
required      = exempt ? 0 : 60
incentive     = mode == solo AND hours in first 12 months >= 24
cap_share     = incentive ? 0.6 : 0.5
personal_min  = exempt ? 0 : mode == org ? 15 : incentive ? 24 : 30
rendered      = sum(service hours this period)
logged        = min(60, rendered + min(60 × cap_share, fund_pesos / 500))
fine_if_short = remaining × [1000, 1500]
report_due    = period_end + 31 days
```

Every constant lives in `ULAS_CONFIG`, so a confirmed value is a one-line change.

## Sources

1. [SC ULAS FAQ for lawyers, as of 31 May 2025 (PDF)](https://sc.judiciary.gov.ph/wp-content/uploads/2025/06/FAQs-for-lawyers-as-of-May-31-2025-1.pdf), via search summary
2. [ULAS Manual, as of 20 Oct 2025 (PDF)](https://sc.judiciary.gov.ph/wp-content/uploads/2025/10/ULAS-Manual-Resolution-as-of-October-20-2025.pdf), not read
3. [ULAS Advisory No. 1, s. 2025 (PDF)](https://sc.judiciary.gov.ph/wp-content/uploads/2025/06/ULAS-Advisory-No.-1-s.-2025.pdf), via search summary
4. [ULAS Advisory No. 5, s. 2026 (PDF)](https://sc.judiciary.gov.ph/wp-content/uploads/2026/04/ULAS-Advisory-5-s-2026-rba.pdf), via search summary
5. [ULAS Advisory No. 7, s. 2026 (PDF)](https://sc.judiciary.gov.ph/wp-content/uploads/2026/08/FINAL-ULAS-ADVISORY-No7-S-2026-Representations-on-Accreditable-Legal-Aid-Activities.pdf), via search summary
6. [Comania Law, ULAS Rules Manual](https://comanialaw.com/ulas-rules-manual/), via search summary
7. [Ocampo & Suralvo, ULAS Portal 2026](https://www.ocamposuralvo.com/updates/ulas-portal-to-launch-in-2026-what-lawyers-and-firms-must-prepare-for.html), via search summary
8. [GSE Primer on ULAS, Jul 2025 (PDF)](https://gselawfirm.com/wp-content/uploads/2025/07/GSE-Primer-ULAS.pdf), via search summary
9. [SC press release, Portal Phase 1 launch, 25 Feb 2026 (PDF)](https://sc.judiciary.gov.ph/wp-content/uploads/2026/02/20260225-PR-Events-ULAS-Portal-Phase-1-Launch.pdf), via search summary

"Via search summary" means the figure came from a search engine's summary of the page, not from
reading the page itself. Treat it as a lead to confirm, not a citation.
