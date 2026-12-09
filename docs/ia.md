# Information architecture

Two front doors (client, lawyer), one login later. Static routes only in the prototype.

## Client (public, phone first)

| Route | Screen | Job |
|---|---|---|
| `/` | Client landing | "Describe your problem once. Reach a verified lawyer." Shows a sample brief. Links to free help near you and the assistant. |
| `/describe` | Intake | Type, photo, or upload; EN or FIL; consent first |
| `/describe/review` | Brief review | Client sees exactly what the lawyer will see; edits; sends to matching lawyers (optional barangay, never shown to lawyers) or asks for pro bono help (the pool) |
| `/find` | Free legal help near you (D43) | Law clinics, PAO, IBP legal aid and barangay desks (sample places) on a map with a card column; kind filter; GPS on tap or a chosen barangay; nearest first. No lawyers. `?near=<barangay>&kind=` in the URL; GPS never. |
| `/sent` | Brief status (D42) | Who it went to (anonymous until they offer), replies (offered, passed, no reply yet; simulated replies labelled), "See who offered and choose", send to 3 more when everyone passed |
| `/matches/?id=` | Lawyers who offered | Identical factual cards (the old profile facts), ordered by distance from the chosen barangay, else name; choose one, share name and mobile with that lawyer only |
| `/qa` | Moderated general Q&A (D46) | Answered general questions by kind of matter; ask one (personal-details check, held for moderation); every answer links to `/describe/` |
| `/ask` | Chat assistant (D34) | Tell the problem as a chat (same questions as the form, ends in `/describe/review`), or ask a general question. Scripted, not AI. Unknown questions link to `/qa`. The "Ask" nav item covers `/ask` and `/qa`. |

The intake is one page (`/describe`) with three steps: consent, story, personal-details check.

## Lawyer (desktop dashboard, mobile inbox)

| Route | Screen | Job |
|---|---|---|
| `/for-lawyers` | Lawyer landing | Matched briefs (never paid for), triage in minutes, ULAS record. The subscription pays for the tools. Pricing. |
| `/for-lawyers/join` | Lawyer sign-up (D47) | Public facts, IBP ID photo, opt-in, two consents; then the status of the application: waiting, roll number checked (with re-check date) or not verified (with reason). |
| `/app/` | Today (bento) | Answer line; tiles for ULAS, new briefs, next appointment, pro bono pool, firm, open matters; link to Account |
| `/app/inbox` | Inbox: Briefs | Briefs the routing rule sent to this lawyer, plus pool matters they offered on. Tabs: new, offered, asked for more, matter open, passed or chose another |
| `/app/pool` | Inbox: Pro bono pool (D44) | Partner-referred and client-requested pro bono matters nobody has taken; legal aid status; open one to offer |
| `/app/inbox/brief/?id=` | Brief review | Conflict check → offer (paid / pro bono) · pass · ask for more; after the client or partner confirms, second check on the client's name → open the matter. A query parameter, not a path, so briefs made in the browser demo open too. |
| `/app/ulas` | ULAS dashboard | Hours vs 60, personal minimum, days left, hour log, report export |
| `/app/ulas/report` | Compliance report | A4 print sheet and CSV |
| `/app/firm` | Firm view | Pool, each lawyer's personal minimum, who is behind |
| `/app/matters` | Matters (D45) | Open and closed matters: kind, client, hours logged, next appointment |
| `/app/matters/m/?id=` | One matter | Timeline (opened, appointments, hours with evidence, closed), client contact, close the matter |
| `/app/clients` | Clients | Only people who chose this lawyer and shared contact details; linked matters |
| `/app/bookings` | Appointments | An appointment carries the brief and the paid/pro bono tag; closing logs hours (with evidence for pool matters) |
| `/app/assistant` | Assistant (D34) | Questions about the lawyer's ULAS hours, briefs, pro bono pool, matters, clients, appointments and firm, answered from the same data as the screens |
| `/app/account` | Account, seats, billing | Tier, founding-rate expiry, seats; never public. Preview of the card clients see. In the rail foot, not the main nav |

## Admin (mock only)

| Route | Screen |
|---|---|
| `/admin/verification` | Lawyer verification queue: sample applicants plus sign-ups from this browser; SC Law List check, approve, reject with a reason; re-checks due one year after the last check (D47) |
| `/admin/qa` | Q&A moderation queue: approve, or reject with a reason the asker sees (D46) |
| `/admin/test` | Facilitator console for test sessions: participant code, scenario card, results against pass marks, CSV of the step log (D39) |
| `/evidence` | Assumptions map, experiment sequence, Learning Cards, counts against targets (D40). English. Not in client nav |

## Shared state in the URL

Area and kind on `/find`, the period on `/app/ulas`, and the selected brief are in the URL so a
view can be shared and printed.
