# Market sizing and unit economics (draft, grill H12)

Every input is labelled: **sourced** (a citation, usually read through a search summary), **estimated**
(arithmetic on sourced figures), or **assumed** (no source; must be replaced by field evidence).
Sources and full notes: `reports/APPogado competition feature priorities.md` on branch
`research/competition-features`. Check every sourced figure at the source before it goes on a slide.

## Lawyer side (the paying user)

| Input | Value | Label | Source or method |
|---|---|---|---|
| Lawyers in the Philippines, about 2016 | 40,000+ | sourced, old | UP School of Economics (perse) |
| New lawyers 2022, 2024, 2025 bar | 3,992; 3,962; 5,594 | sourced | Manila Bulletin, Philstar |
| Lawyers on the Roll today | 70,000 to 80,000 | **estimated** | 2016 base plus about ten years of intake; ask the OBC or IBP |
| Share in private solo or small-firm practice | 30% | **assumed** | No source found. Replace with E1 data or an IBP figure |
| Price | PHP 750 (founding) to 1,099 a month, flat | assumed until E7 | `data/account.json` |
| Price per lawyer per year | PHP 9,000 to 13,188 | estimated | price × 12 |
| Lawyers admitted in 2025 | Excluded from the first ULAS period | sourced | SC FAQ: they are not ULAS customers until 2028 |

| Layer | Arithmetic | Per year | Caveat |
|---|---|---|---|
| TAM | 70,000–80,000 × PHP 9,000–13,188 | PHP 630 million to 1.05 billion | Upper bound: includes government, in-house, PAO, judiciary, inactive and excluded lawyers |
| SAM | 30% of TAM lawyers (21,000–24,000) × PHP 9,000–13,188 | about PHP 190 to 320 million | Rests entirely on the assumed 30% |
| SOM, Quezon City, year 1 | 200 lawyers × PHP 9,000–13,188 | about PHP 1.8 to 2.6 million | Illustrative. Anchor to the E7 LOI conversion rate once known |

**Do not present TAM as the opportunity.** The honest headline is the SOM and the LOI conversion rate behind it.

## Client side (free; the reason lawyers pay)

| Input | Value | Label | Source |
|---|---|---|---|
| Filipinos with a justiciable problem in 5 years | 36% (about 25.6 million) | sourced, secondary | GOJUST, via a Philstar opinion column; original report not found |
| Of those, did nothing | 37% | sourced, secondary | Same |
| Quezon City residents | 3.08 million | sourced | PSA QuickStat QC, Dec 2024 |
| QC residents with a problem over 5 years | about 1.1 million | **estimated** | national rate applied to QC; crude |
| SEnA labour assistance requests, 2024 | 53,519 or "over 83,000" | sourced, conflicting | NCMB report; Daily Tribune. May count different things |
| Online-lending complaints to PAOCC, Aug 2024 to Jan 2026 | 47,446 | sourced | SunStar |

## Unit economics (per lawyer, demonstration assumptions)

| Item | Value | Label |
|---|---|---|
| Revenue per lawyer per year | PHP 9,000 (founding) to 13,188 | assumed price |
| Payment fees | about 3% of revenue | assumed; depends on the payment provider (M12) |
| Hosting and map tiles per lawyer | under PHP 100 a year at pilot scale | assumed; static site, tiles to be priced (M15) |
| Verification cost | about 5 minutes of staff time per lawyer per year | assumed; E5 measures it |
| Acquisition | via partners (IBP QC, law clinics), not paid ads | assumed; E8 tests it |
| Contribution margin | not computed | needs E5, E7, E8 results and real hosting quotes |

## What the lawyer saves (value case, official figures)

A solo lawyer who pays the full fund offset (30 h × PHP 500 = PHP 15,000) and gives no personal
hours is still 30 hours short: a fine of PHP 30,000 to 45,000, plus possible IBP delinquency and no
Certificate of Good Standing (SC FAQ, via summary). A year of APPogado costs PHP 9,000 to 13,188.

Limit of this argument: most lawyers will simply do the hours. The pitch sells less effort, a clean
record ready for the Portal, and matters that arrive pre-sorted. It does not sell fear of fines.

## Replace before the pitch

1. The 30% solo share (E1 question, or an IBP figure).
2. The 70,000–80,000 estimate (OBC or IBP, or an FOI request).
3. The price (E7 results).
4. GOJUST figures (the original report).
