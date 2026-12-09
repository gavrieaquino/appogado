# Compliance checklist (pre-merge)

Rule numbers refer to `docs/compliance-rules.md`. Any "no" blocks the merge.

- [ ] **C1** No payment, fee, commission or checkout UI on any client surface
- [ ] **C2** No "featured", "top", "premium", "sponsored", "boosted" (run: `grep -riE "featured|sponsored|boosted|premium|\btop\b" app/`)
- [ ] **C2** No public directory. Cards on `/matches` identical across tiers; order (distance, else name) stated on screen. Routing never reads payment (checked by script and `lib/match.test.ts`)
- [ ] **C3** No "best", "#1", superiority ratings
- [ ] **C4** No lawyer surface lists prospective clients or lets a lawyer start contact; Clients shows only people who chose the lawyer; the client's barangay is never shown to lawyers
- [ ] **C5** Info-not-advice notice present in EN and FIL on every AI, chat or forum surface (incl. `/ask` and `/qa`) and on the brief preview
- [ ] **C6** No "our lawyers" (run: `grep -riE "our lawyers?" app/`)
- [ ] **C7** Itemised consent precedes upload; redaction step shown before AI processing
- [ ] **C8** No tier, price or billing state on public profile
- [ ] **C9** Client makes the final choice: confirms one of the lawyers who offered, or none; routing follows the documented rule in `lib/match.ts`
- [ ] **C10** Offer requires an answered conflict prompt; opening the matter requires a second check on the client's name
- [ ] **C12** ULAS hours are "logged", never "credited"; nothing says hours "count toward" ULAS or makes a lawyer "ULAS-compliant"; the ULAS Board decides (Advisory 7, D36). Checked by script
- [ ] **C13** Verification says what was checked ("Roll number checked on {date}"); the Law List proves admission only (D38). Checked by script
- [ ] **C14** No legal conclusion ("stays within the CPRA", "CPRA-compliant") before the lawyer review, gate (a). Checked by script
- [ ] **C15** Test sessions: participant codes only; the step log takes no strings (`lib/testlog.ts`, tested); clients act out scenario cards (D39)
- [ ] **C16** Pool matters are partner-referred with consent or client-requested, redacted until confirmed, offered not assigned; legal aid status shown honestly
- [ ] **C17** Q&A: moderated before publishing, anonymous attribution, no own-case advice, no ULAS claims
- [ ] **C18** Verification shows what was checked and when; ID photo not stored; approval and routing never read plan; SAMPLE- roll numbers only
- [ ] **C19** Client files: separate tick, labels not file names on the brief, files only on the chosen lawyer's matter, nothing reads them
- [ ] No real person's data anywhere in `data/` or screenshots (no real lawyer names, no "Saul Goodman"-style test accounts)
