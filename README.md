# APPogado prototype

**This is a demonstration prototype running on sample data.** It does not process real
lawyers, clients, briefs or pro bono hours, and nothing in it is legal advice.

APPogado is planned subscription software for Philippine lawyers and law firms that
covers four things behind one login (goals adopted in `docs/brief.md`, D41):

1. **Matched briefs, no directory.** A client's account of their problem becomes a one-page brief. A neutral rule sends it to up to 3 lawyers who handle that kind of matter; they offer or pass after a conflict check; the client chooses one. Nobody pays to receive briefs (D42).
2. **Matters, clients, appointments.** A confirmed brief becomes a matter with its appointments and hours.
3. **Keep the ULAS record.** Pro bono hours under the Rules on Unified Legal Aid Service are logged during the period and exported for the Supreme Court's ULAS Portal, which is where compliance is reported. A pro bono pool collects matters that legal aid partners referred.
4. **A moderated alternative to social media.** General legal questions, moderated, answered without lawyer names, and a map of free legal help near you.

## What this prototype demonstrates

Try it end to end in one browser:

1. **Client** (`/`, English or Filipino): give consent item by item, describe the problem, see which personal details will be hidden, check the one-page brief, then send it to matching lawyers (optionally from your barangay) or ask for pro bono help. `/sent` shows who replied; the other lawyers' replies are simulated and labelled.
2. **Lawyer** (`/app/inbox`): the brief arrives only in the inboxes it was routed to (the signed-in sample lawyer is added when eligible, and the page says so). The offer unlocks only after the conflict check. Offer to take it pro bono.
3. **Client** (`/matches`): identical cards of the lawyers who offered; choose one and share a made-up name and mobile with that lawyer only.
4. **Lawyer**: a second conflict check on the client's name opens the matter (`/app/matters`) and an appointment to schedule (`/app/bookings`); the client appears under `/app/clients`. Close the appointment and enter the hours.
5. **ULAS** (`/app/ulas`): hours logged toward 60, the personal minimum (30 h solo, 15 h in a registered organization), the early-completion incentive, report due date, the fine at stake, a printable report and a CSV laid out for the SC ULAS Portal.

**Chat assistant (`/ask`, `/app/assistant`):** tell your problem as a chat instead of the form; it asks the same questions one at a time, shows what will be hidden, and opens the same brief review. Or ask a general question (final pay, eviction, lending apps, free legal help and more); questions about what to do in your own case are sent to a lawyer instead of answered. Lawyers can ask about their ULAS hours, new briefs, next appointment and firm. The replies are scripted keyword rules, labelled as such, and nothing leaves the browser. The general answers are drafts a lawyer has not reviewed (M18). How a Claude engine would replace the script is in `docs/chat.md`.

**Pro bono pool (`/app/pool`):** matters a law clinic, barangay or IBP desk referred with the client's consent, and clients who asked for free help. Offer to take one; the partner confirms (simulated in the demo); hours logged on it carry the partner's legal aid check as evidence for the Portal export.

**General questions (`/qa`, `/admin/qa`):** answered general questions by kind of matter, and a form to ask one. Questions with personal details are refused; the rest wait for a moderator. Answers name no lawyer. The sample answers are written by the team and say so.

**Free legal help near you (Quezon City pilot):** `/find` is a map page of law clinics, PAO, IBP legal aid and barangay desks (sample places). Tap "Use my location" or choose a QC barangay; the answer card gives the distance to the nearest place, the list and the gold numbers on the map run in distance order, and each place opens to its hours and what it helps with. No lawyers are listed. On phones the answer card is the peek of a bottom sheet. Your location stays on the device.

The UI follows `.claude/skills/gis-ui-kit`, distilled from LAMBAT.

**Evidence and test sessions (for the UPSIA application):** `/evidence` shows the assumptions map, the experiment sequence with pass marks fixed in advance, and the Learning Cards, with honest zero counts until tests run. `/admin/test` runs moderated test sessions: a participant code and a fictional scenario card, a bar with the card on every page, a brief-decision test for lawyers, and a CSV of steps and times. The log never stores typed text. The application pack is in `docs/` (`pitch.md`, `market.md`, `judge-qa.md`, `wfp.md`, `ip.md`, `validation/`), and `docs/grill.md` lists every hole found and how it was closed.

Also: the firm view (`/app/firm`), account and seats (`/app/account`), the lawyer landing page (`/for-lawyers`) and a lawyer verification mock (`/admin/verification`). "Reset demo" in the footer clears everything.

How the interface enforces the CPRA rules on advertising and fee-sharing is listed in `docs/compliance-rules.md` and checked by `npm run check:compliance`.

## Screens

Screenshots from the smoke test are in `docs/screens/`: client home (`01`), consent (`02`), redaction check (`03`), brief review (`04`), brief status (`05`), lawyers who offered (`05b`), lawyer inbox (`06`), brief decision (`07`), appointments (`08`), ULAS (`09`), report (`10`), lawyer landing (`11`), firm (`12`), phone views (`13` to `16`), free legal help near you on desktop and phone with the sheet at peek, half and full (`17` to `20`), the lawyer Today page (`21`), matters, clients, pool and one matter (`22` to `25`), Q&A and its moderation (`26`, `27`), and the chat assistants (`30` to `33`).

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
