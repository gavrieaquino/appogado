# Surfaces

Build order: 1 → 7. Each entry: job, user, answer-first line, states, rules that apply.
Supporting surfaces (forum, case library, bulletin, messaging, admin moderation) are out
of prototype scope.

## 1. Client intake + brief (`/describe`, `/describe/review`)
- **User:** first-time client, phone, prepaid data, low legal literacy.
- **Job:** describe the problem once and get a brief they agree with.
- **Answer-first line:** "This is what a lawyer will see. Check it, then choose who gets it."
- **States:** consent (itemised) → describe (type / photo / upload, EN or FIL) → generating (status pill: "Reading your photo · Step 2 of 3") → review/edit → choose lawyer or pro bono routing → sent. Error: "This is taking longer than usual. Your text is saved. Try again."
- **Rules:** C5, C7, C9. Redaction shown before AI step. Brief labelled "AI summary of what you wrote. Check it before sending."

## 2. Lawyer inbox + brief review (`/app/inbox`)
- **User:** QC solo practitioner, mostly on phone for this screen.
- **Job:** decide on a matter in under a minute.
- **Answer-first line:** "3 new briefs. 1 marked urgent."
- **Brief layout:** key facts, category, urgency, documents, client language, parties (for conflict check).
- **Actions:** conflict check, then Offer to take it as a paid matter · Offer to take it pro bono · Ask for more information · Pass (reason: conflict / outside practice / capacity). Pool matters offer pro bono only.
- **After the client or partner confirms:** second conflict check on the client's name, then "Open the matter" (creates the matter and an appointment to schedule). If the client chose another lawyer: "The client chose another lawyer", contact details never shared.
- **Pool (`/app/pool`, D44):** "3 matters wait for a volunteer lawyer. 2 referred by partners, 1 still to check for legal aid."
- **Rules:** C4, C10, C16.

## 3. ULAS dashboard (`/app/ulas`, then `/app/firm`)
- **User:** same lawyer; desktop.
- **Answer-first line:** "22 of 60 hours logged. 8 more hours must be your own service (30-hour minimum for a lawyer outside a registered organization). 401 days left." (H1; was the 15-hour figure, which applies only inside a registered organization)
- **Honest box:** "Based on rules not yet confirmed by a lawyer. See how we count." (until M5 closes)
- **Parts:** progress meter, personal minimum marker, hour log per matter, milestone reminders, compliance report (A4 print + CSV), firm pool view.
- **Rules:** all constants from `docs/ulas-rules.md` config. M14 (SC Portal) decides the export format.

## 4. Routing, status and choosing a lawyer (`/sent`, `/matches`, D42)
- **User:** client.
- **Job:** see who replied and choose one lawyer who offered.
- **Answer-first line:** "Your brief was sent. Sent to 3 matching lawyers. They see your brief without your name or contact details."
- **Status:** one row per lawyer: anonymous ("A matching lawyer") until they offer, then their name; Offered / Passed / No reply yet; demo rows say "Demo: simulated reply". When everyone passed: send to 3 more, or free help near you.
- **Cards (`/matches`):** name, roll number checked on {date}, practice areas, languages, office and distance, years, availability, whether the offer is paid or pro bono. Identical for every tier. Order: distance from the chosen barangay, else name; stated on screen.
- **Choose:** contact form (name, mobile) validated on click; only the chosen lawyer gets it; the others are told the client chose someone else.
- **Rules:** C2, C3, C6, C8, C9.

## 4b. Free legal help near you (`/find`, D43)
- **User:** client, often one who cannot pay or whose brief found no lawyer.
- **Answer-first line:** "1.9 km to the nearest place for free legal help: Public Attorney's Office, Kamuning."
- Map page from D29 with partner places (clinic, PAO, IBP, barangay), kind filter, hours and what each helps with. No lawyers on the map; a line says how to reach one.
- **Rules:** C11.

## 4c. Moderated general Q&A (`/qa`, `/admin/qa`, D46)
- **User:** client with a general question who would otherwise ask on social media.
- **Answer-first line:** "4 general questions answered. For your own problem, describe it and send it to matching lawyers."
- Answers attributed to "a volunteer lawyer whose roll number we checked", no name. Each ends with "Describe my problem". Ask form: personal-details check, held for a moderator; the asker sees pending, approved or the rejection reason.
- **Rules:** C5, C17.

## 5. Matters, clients, appointments (`/app/matters`, `/app/clients`, `/app/bookings`, D45)
- **Matters answer line:** "3 open matters, 2 pro bono. 1 appointment to schedule." Each matter: kind, client, opened, hours logged (same entries as ULAS), next appointment. Detail page: timeline with evidence per hour entry, close the matter.
- **Clients:** only people who chose the lawyer and shared contact details; delete-record note (Data Privacy Act).
- An appointment carries the brief and the paid/pro bono tag. Closing a pro bono appointment asks "How long did this take?" and logs ULAS hours.
- **Rules:** C1.

## 6. Account, seats, billing (`/app/account`)
- Tier, founding-rate expiry date, seats (firm), monthly cancel-anytime. Prices from V6: solo ₱1,099/mo list (₱750 founding), firm ₱799/seat/mo list (₱550 founding). No payment processing in the prototype.
- **Rules:** C8.

## 7. Landing pages (`/`, `/for-lawyers`)
- Two front doors. The brief is the hero on both.
- Client: plain language, FIL/EN toggle visible. Lawyer: three jobs, pricing, the ULAS answer line as proof.

## 8. Chat assistant (`/ask`, `/app/assistant`)
- **User:** client (intake and general questions); lawyer (their own data).
- **Job:** client: tell the problem one question at a time and reach the same brief review as the form, or get general information that ends with a route to a brief or a lawyer. Lawyer: the answer line for any screen, in one question.
- **Answer-first:** lawyer replies open with the number ("22 of 60 ULAS hours, 412 days left.") and link to the screen with the detail.
- **Parts:** transcript (live log), suggested-reply chips (only the latest set is active), text box (Enter sends), "Scripted, not AI" label, "Start over", short bilingual notice above the box plus the full notice under the panel, summary and redaction cards before the brief is made.
- **Rules:** C5 (notice, no case advice), C7 (consent asked in the chat before the story; reuses the form's consent), D15/D34 (scripted, nothing leaves the browser), M18 (answers unreviewed).

## 9. Evidence and test sessions (grill round 1)

### `/evidence`
- **Question it answers:** what does the team believe, and how is it testing that?
- **Answer-first line:** "0 of 9 experiments run. 10 assumptions mapped, 1 Learning Card so far."
- **Parts:** counts against targets, assumptions 2×2 (critical/less critical × little evidence/tested), assumption table, experiment cards (measure, pass, if it fails, result), Learning Cards.
- **Rule:** aggregated and anonymised results only. Zeros stay visible.

### `/admin/test` and the test bar
- **Question it answers:** how did each participant do against the pass marks?
- **Parts:** start form (participant code, scenario, language), running-session panel, results table (E2, E3), sessions table, CSV download, clear with confirmation.
- **Test bar:** on every page during a session; "Read the card" disclosure; End session.
- **Brief test (lawyer sessions):** on the brief page; yes/no "decidable from this page", checkboxes for what is missing, saves time taken. No free text.

## 10. Lawyer sign-up and verification (`/for-lawyers/join`, `/admin/verification`; D47)
- **User:** a lawyer joining; the admin who checks them.
- **Job:** lawyer: give public facts and permission, then see where the application stands. Admin: check the roll number on the SC Law List by hand, approve or reject with a reason, and see which re-checks are due.
- **Answer-first:** "Join in about 5 minutes. An admin checks your roll number before any brief reaches you." Admin: "3 lawyers wait for verification. 0 re-checks are due."
- **Parts:** three-step strip, form (you, your practice, your permission), status panel, admin queue table, reject dialog with reasons, re-checks table.
- **Rules:** C2, C13, C18; D26 (validate on click).

## 11. Client files (`/describe`; D48)
- **User:** client.
- **Job:** add a photo of a notice or a letter without exposing it to every lawyer.
- **Parts:** file picker (ghost pill), thumbnails with Remove, warning plus a separate tick, inline errors (too many, too big, wrong type), labels on the brief, files on the matter page after the client chose the lawyer.
- **Rules:** C7, C19; M7 (nothing reads the files).
