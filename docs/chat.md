# Chat assistant: how it works now, and how Claude would replace the script

Decisions D34 and D35. Open items M7 (AI provider and Data Privacy position) and M18 (lawyer review of the answers).

## Now: scripted, in the browser

| Part | File | What it does |
|---|---|---|
| Contract | `lib/chat/types.ts` | `ChatEngine { start(ctx), reply(state, input, ctx) }`. A reply is bot messages (text, chips, links, cards) plus actions for the page. |
| Client engine | `lib/chat/client.ts` | Menu, then intake (consent, story, one follow-up per kind of matter, wants, other side, deadline, city, summary and redaction preview) or questions. Uses `classify`, `urgencyOf` and `buildBrief` from `lib/brief.ts`, and `segments` from `lib/redact.ts`. |
| General answers | `lib/chat/info.ts`, `data/faq.json` | Keyword match. Questions that ask what to do in the person's own case are refused and sent to a lawyer (C5). Every answer ends with "Tell my problem" and a link to `/find`. All `reviewed: false` (M18). |
| Lawyer engine | `lib/chat/lawyer.ts` | Intents (ULAS, briefs, next booking, firm, report) answered with `summarize` and `firmSummary` from `lib/ulas.ts`: the same numbers as the screens. |
| Wording | `lib/chat/say.ts` | EN and draft FIL lines, follow-up questions, the danger check (911 first). |
| UI | `components/Chat/ChatPanel.tsx`, `useChat.ts` | Live log, chips, text box; the hook appends turns, waits a beat, runs the engine, hands actions to the page. |
| Pages | `app/(client)/ask/Ask.tsx`, `app/app/assistant/Assistant.tsx` | Keep transcripts in the demo store (`chat`), apply actions: `consent` (same `state.consent` as the form), `handoff` (writes `intake` and `draft`, opens `/describe/review/`), `to-form` (opens `/describe/` filled in). |

Tests: `lib/chat/chat.test.ts` (the chat intake gives the same brief as the form; consent refused makes no brief; advice questions never get an answer; lawyer numbers equal the screens). Smoke: section 6 of `scripts/smoke.mjs`.

## Later: a Claude engine (only after M7)

Do not start until M7 records where client text may be processed, under what agreement, and how long it is kept, and a lawyer has closed M18.

1. **Server.** The prototype is a static export with no server. Add one server route (for example a serverless function next to the pilot's hosting) that holds the API key. The key never reaches the browser.
2. **Same contract.** The route implements `ChatEngine.reply`: it receives the transcript, the engine state and the input, and returns the same `Reply` shape. The pages and `ChatPanel` do not change; only `run` in `Ask.tsx` and `Assistant.tsx` switches from the scripted engine to a `fetch` to the route.
3. **Redact before sending.** Run `redact()` on every client message in the browser before it leaves, and send the redacted text only. Show the person what was hidden, as the form does.
4. **Tools, not free text, for anything that changes state.** Give the model tools that map to the existing actions and functions, and let the code decide the result:
   - `set_intake_field(field, value)` → the client state slots (`story`, `wants`, `otherParty`, `deadline`, `city`)
   - `finish_intake()` → the `handoff` action, so the brief is still built by `buildBrief` and checked by the person
   - `lookup_faq(query)` → `matchFaq`, so general answers still come from reviewed text in `data/faq.json`
   - `get_ulas_summary()`, `get_briefs()`, `get_next_booking()`, `get_firm_summary()` → the lawyer engine's functions, so numbers match the screens
5. **System prompt carries the rules:** information not advice (C5), "connect with a lawyer" wording (C6), no ranking or recommending a particular lawyer (C2, C3), danger check first, answer in the language the person writes in, and always end by offering to make a brief.
6. **Keep the guards in code.** `asksForAdvice` and the danger check run on the server before the model is called, and the scripted engine stays as the fallback when the API is unavailable.
7. **Label it.** Change "Scripted, not AI" to say it is AI, and keep the notice. Log nothing beyond what M7 allows.
