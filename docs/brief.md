# Project brief (scope lock)

Confirmed by the project owner on 24 Nov 2026.

APPogado helps a Quezon City solo practitioner track and prove their 60 ULAS pro bono
hours and triage incoming matters from a one-page brief, and helps a first-time client in
Quezon City describe their problem once and reach a verified lawyer. This phase is a
**demonstration**: a clickable Next.js prototype on sample data (sample lawyers, briefs,
ULAS hour logs), built for the next pitch and for feedback from pilot lawyers. It does
not process real users.

Critical dependencies, all unconfirmed:

1. A lawyer's review of the CPRA rules.
2. ULAS rules checked against A.M. No. 22-11-01-SC. Secondary sources conflict on the fund-payment cap and the start date.
3. How the tracker relates to the official SC ULAS Portal reported for 2026.
4. Lawyer verification via the SC Law List, which is public, searched by hand and reportedly incomplete.

No real lawyer profile, client account or brief enters the system until 1, 2 and 4 are
confirmed and 3 has a decision. If they are not, the prototype remains a demo.

Stack: Next.js static export, chosen so the screens port to the pilot app. There is no
backend, auth or database in this phase, because there is no real data to hold.

## Problem statements

1. Help a **Quezon City solo practitioner** log and prove their ULAS pro bono hours and
   decide on new matters from a one-page brief, so they stay compliant without chasing
   cases or paying for placement.
2. Help a **first-time client in Quezon City** describe their problem once, in Filipino
   or English, and reach a verified lawyer who handles that kind of matter.

The lawyer is the paying user. The client flow exists to put a brief in the lawyer's inbox.

## Real vs demonstration

Demonstration now, real pilot (10 to 20 firms, per Proposal V6) later. The switch to
real happens only through an explicit, dated entry in `docs/decisions.md`.

## General goal and objectives (adopted 9 Dec 2026, D41)

**General goal.** To build and sustain a platform that lets Philippine lawyers and firms
manage cases, connect with the right clients, and stay compliant, and to make it the
simplest way for lawyers to offer pro bono service and for underserved clients to reach
quality legal support.

**Objectives.**

1. Establish a unified system for solo practitioners and firms to manage cases, clients,
   and appointments.
2. Give prospective clients a way to find and connect with verified lawyers that is
   designed around the CPRA rules on advertising and solicitation, supported by one-page
   case briefs (AI-assisted once the AI provider and Data Privacy position are settled,
   M7) for paid and pro bono matters.
3. Centralise pro bono case sourcing, individual and aggregated hour tracking, and ULAS
   compliance reporting.
4. Reduce reliance on informal legal channels such as social media and trial-by-publicity
   programmes by offering a credible, moderated alternative.

Two wording changes from the owner's text: "CPRA-compliant" became "designed around the
CPRA rules on advertising and solicitation" (no lawyer has reviewed it yet, gate a), and
"AI-generated case briefs" became "one-page case briefs, AI-assisted once M7 is settled"
(the prototype's briefs come from a template).

| Objective | Screens in the prototype | Experiment |
|---|---|---|
| 1. Cases, clients, appointments | `/app/matters`, `/app/matters/m`, `/app/clients`, `/app/bookings` (Appointments), `/app` Today | E1 (lawyer interviews) |
| 2. Connect clients with verified lawyers | `/describe` → `/describe/review` → `/sent` → `/matches`; lawyer `/app/inbox` and the brief page (offer, pass, second conflict check) | E2, E3, A7 review |
| 3. Pro bono sourcing and ULAS | `/app/pool`, `/app/ulas`, `/app/ulas/report`, `/app/firm` | E10, E9 |
| 4. Credible, moderated alternative | `/qa`, `/admin/qa`, `/ask`, `/find` (free legal help near you) | None yet: add one before the pilot |

Objective 4 is client work that does not itself put a brief in a lawyer's inbox. It is kept
because every answer routes to `/describe/` (constraint flag recorded in D46).
