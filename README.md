# APPogado prototype

**This is a demonstration prototype running on sample data.** It does not process real
lawyers, clients, briefs or pro bono hours, and nothing in it is legal advice.

APPogado is planned subscription software for Philippine lawyers and law firms that
covers three things behind one login:

1. **Get discovered.** A directory of verified lawyers with identical cards and neutral ordering.
2. **Triage fast.** A client's account of their problem becomes a one-page brief.
3. **Keep the ULAS record.** Pro bono hours under the Rules on Unified Legal Aid Service are logged during the period and exported for the Supreme Court's ULAS Portal, which is where compliance is reported.

## What this prototype demonstrates

Try it end to end in one browser:

1. **Client** (`/`, English or Filipino): give consent item by item, describe the problem, see which personal details will be hidden, check the one-page brief, then choose a lawyer from the directory or ask for pro bono help.
2. **Lawyer** (`/app/inbox`): the brief arrives in the inbox. Accept unlocks only after the conflict check. Accept it as pro bono.
3. **Bookings** (`/app/bookings`): schedule it, close the appointment, enter the hours.
4. **ULAS** (`/app/ulas`): hours logged toward 60, the personal minimum (30 h solo, 15 h in a registered organization), the early-completion incentive, report due date, the fine at stake, a printable report and a CSV laid out for the SC ULAS Portal.

**Chat assistant (`/ask`, `/app/assistant`):** tell your problem as a chat instead of the form; it asks the same questions one at a time, shows what will be hidden, and opens the same brief review. Or ask a general question (final pay, eviction, lending apps, free legal help and more); questions about what to do in your own case are sent to a lawyer instead of answered. Lawyers can ask about their ULAS hours, new briefs, next appointment and firm. The replies are scripted keyword rules, labelled as such, and nothing leaves the browser. The general answers are drafts a lawyer has not reviewed (M18). How a Claude engine would replace the script is in `docs/chat.md`.

**Near you (Quezon City pilot):** `/find` is a map page. Tap "Use my location" or choose a QC barangay; the answer card gives the distance to the nearest office with a lawyer for your kind of matter, the office list and the gold numbers on the map run in distance order, and each office opens to its lawyers. On phones the answer card is the peek of a bottom sheet. Your location stays on the device.

The UI follows `.claude/skills/gis-ui-kit`, distilled from LAMBAT.

**Evidence and test sessions (for the UPSIA application):** `/evidence` shows the assumptions map, the experiment sequence with pass marks fixed in advance, and the Learning Cards, with honest zero counts until tests run. `/admin/test` runs moderated test sessions: a participant code and a fictional scenario card, a bar with the card on every page, a brief-decision test for lawyers, and a CSV of steps and times. The log never stores typed text. The application pack is in `docs/` (`pitch.md`, `market.md`, `judge-qa.md`, `wfp.md`, `ip.md`, `validation/`), and `docs/grill.md` lists every hole found and how it was closed.

Also: the firm view (`/app/firm`), account and seats (`/app/account`), the lawyer landing page (`/for-lawyers`) and a lawyer verification mock (`/admin/verification`). "Reset demo" in the footer clears everything.

How the interface enforces the CPRA rules on advertising and fee-sharing is listed in `docs/compliance-rules.md` and checked by `npm run check:compliance`.

## Screens

Screenshots from the smoke test are in `docs/screens/`: client home (`01`), consent (`02`), redaction check (`03`), brief review (`04`), directory (`05`), lawyer inbox (`06`), brief decision (`07`), bookings (`08`), ULAS (`09`), report (`10`), lawyer landing (`11`), firm (`12`), phone views (`13` to `16`), Near you on desktop and phone with the sheet at peek, half and full (`17` to `20`), the lawyer Today page (`21`), and the chat assistants (`30` to `33`).

## What it does not demonstrate

- Real lawyer verification, real AI brief generation or AI chat, payments, accounts or storage.
- Confirmed ULAS rules. The tracker math follows `docs/ulas-rules.md`, which a lawyer has not reviewed yet.
- Legal review. The CPRA rules in `docs/compliance-rules.md` have not been reviewed by a lawyer.

## Why the data is sample data

Real user data needs a lawyer's review of the CPRA rules, ULAS rules confirmed against
A.M. No. 22-11-01-SC, a lawyer verification source, and a decision on the official SC
ULAS Portal. Until those are done, the system holds sample data only. See `CLAUDE.md`.

## Run it

```bash
npm install
```

```bash
npm run dev
```

`npm run build` writes a static site to `out/`. Checks:

```bash
npm run lint && npm test && npm run check:compliance && npm run build && npm run smoke
```
