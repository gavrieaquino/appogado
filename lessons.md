# Lessons

Newest first. One line each: what happened, what rule it became.

- 2026-12-15 — The third-person brief voice rewrote quoted speech ("I will fire you" from the boss became "Client will fire you"), changing who said it. A fresh checker's probe inputs found it, not the author's tests. Rule: text transforms skip quoted speech, and every transform gets a probe list of hostile inputs before it ships.
- 2026-12-15 — Full-page screenshots froze scroll-linked reveals (sections stayed transparent) and replayed the wordmark animation, and a scorer read both as design faults. Rule: score from viewport screenshots taken in place, and confirm any "blank gap" by scrolling a real page.
- 2026-12-15 — A fresh-context checker stopped at the usage limit after one command. Rule: run the full gate yourself first; spend the single subagent run on what you cannot judge yourself (fresh eyes, hostile inputs, scoring).
- 2026-12-14 — The design-stack ban scan found gradients, glass and uppercase labels that earlier decisions had added on purpose (D27, D31). Rule: bans are enforced in code (`npm run check:design`), so a later decision cannot reintroduce them silently.
- 2026-11-26 — The new snap sheet rendered 1029 px wide on a 390 px phone: the page's own `.col` and the sheet's `.sheet` had equal specificity and the page won. The smoke drag test caught it. Rule: a reusable positioned component raises its own selector specificity (`aside.sheet`).
- 2026-11-26 — The demo clock at midnight Manila was the previous day in UTC, so "today" showed 24 Nov and days-left differed by one between screens. Rule: fixed demo times are set at noon local.
- 2026-11-25 — The user said the UI was "not good at all" and asked whether the LAMBAT inspiration had been read. Only the summary had; the LAMBAT source (tokens, shell, answer card, map page) had not, and the UI used none of its visual system. Rule: read a reference's source before building, build its kit first (`gis-ui-kit`), then follow its build order.
- 2026-11-25 — A selected map office re-centred the map whenever it was not well inside the view, pushing the other nearest offices off-screen. Rule: pan only when the selection is actually out of view.
- 2026-11-25 — The status island measured its own clipped width and stayed truncated. Rule: measure natural content width against the available width, never the box being resized.
- 2026-11-25 — ui-ux-pro-max recommended a "Trust & Authority" pattern with security badges and case studies. For lawyers that breaks CPRA Canon II. Rule: run every external design recommendation past `docs/compliance-rules.md` before applying it.
- 2026-11-25 — Disabled "Continue" and "Accept" buttons could not be focused and did not say what was missing. Rule: `aria-disabled` plus an explanation on click (D26).
- 2026-11-25 — The GPS line read "accurate to about 0 m" in the test browser, which reports zero accuracy. Rule: never show a measured value the device did not really measure.
- 2026-11-25 — Adding "nearest first" touched the neutral-ordering rule (D9). Rule: any change to directory order is a dated decision tied to the CPRA review, never a silent default.
- 2026-11-25 — Critic pass on screenshots: the template brief turned "Mr. Roberto Lim" into "Mr." / "[NAME]im" (the L of Lim read as a middle initial; the splitter broke after "Mr."). Rule: a middle initial needs its period, and sentence splitting skips titles. Regression tests added.
- 2026-11-25 — The page fade-in used a transform, which made the phone bottom sheet position against the page instead of the screen. Rule: page-level animations are opacity only.
- 2026-11-25 — A popover `<div>` inside a `<p>` broke hydration (React #418) only on some pages. Rule: inline components render inline elements; the smoke test fails on any console error.
- 2026-11-25 — The bottom sheet made its body `inert` on desktop too, so the decision panel could not be used. The end-to-end smoke test caught it. Rule: phone-only behaviour checks the media query.
- 2026-11-25 — First redaction test caught "ni Mrs. Lydia Torres" hiding the title instead of the name. Rule: every redaction pattern gets a test with Filipino name markers.
- 2026-11-24 — The official SC ULAS FAQ could not be fetched by automated tools (incomplete TLS chain, then 403). Rule: legal sources come from files the owner uploads, and figures from search summaries are marked "via search summary".
- 2026-11-24 — The vision doc's "50% fund payment" figure conflicts with secondary sources (50% / 60% / 75% / 100%). Rule: every ULAS constant lives in one config object with a source and a status.
- 2026-11-24 — LAMBAT's ranked site list (gold rank circles) cannot be reused for the lawyer directory: it breaks CPRA Canon II Sec. 17. Rule: check every borrowed pattern against `docs/compliance-rules.md` before adapting it.
- 2026-12-09 — Chat (D34): a message sent while the bot is still replying must not clear the box and vanish; keep the text until it can be sent. Smoke tests should wait for each reply before typing.
- 2026-12-09 — Advice detection: "should I" anywhere matched "When should I get my final pay?". Match it at the start of a sentence, or with an action verb ("should I sue"), and keep a test of general questions that must pass.
