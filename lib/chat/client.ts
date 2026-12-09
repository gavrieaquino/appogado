// Scripted client assistant (decision D34): intake by conversation, plus general legal information.
// Pure and synchronous inside, so it is easy to test; the ChatEngine wrapper is async so a
// server-backed engine can take its place later. Nothing typed here leaves the browser.
import { classify, urgencyOf, type IntakeInput } from "../brief";
import { translate } from "../copy";
import { EXAMPLE } from "../example";
import { PRACTICE } from "../practice";
import { segments } from "../redact";
import type { PracticeArea } from "../types";
import { asksForAdvice, faqById, matchFaq, STARTERS } from "./info";
import { CITIES, DANGER, FOLLOW_UP, say } from "./say";
import type { BotMessage, ChatAction, ChatEngine, ChatInput, Chip, ClientCtx, Reply } from "./types";

export type Slot = "menu" | "consent-store" | "consent-read" | "consent-share" | "story" | "follow" | "wants" | "other" | "deadline" | "city" | "confirm" | "question";
export type ClientState = {
  slot: Slot;
  story: string;
  wants: string;
  otherParty: string;
  deadline: string | null;
  city: string;
  area: PracticeArea | null;
};

export const START: ClientState = { slot: "menu", story: "", wants: "", otherParty: "", deadline: null, city: "Quezon City", area: null };

type R = Reply<ClientState>;

const chip = (ctx: ClientCtx, id: string, key: Parameters<typeof say>[1]): Chip => ({ id, label: say(ctx.lang, key) });
const menuChips = (ctx: ClientCtx) => [chip(ctx, "tell", "chipTell"), chip(ctx, "ask", "chipAsk")];
// No lawyer listings (D42): the routes are the brief (the "tell" chip), free help in person, and the
// moderated general Q&A for questions the FAQ does not cover.
const nearLink = (ctx: ClientCtx) => ({ href: "/find/", label: say(ctx.lang, "linkNear") });
const qaLink = (ctx: ClientCtx) => ({ href: "/qa/", label: say(ctx.lang, "linkQa") });

export function intakeOf(st: ClientState, ctx: ClientCtx): IntakeInput {
  return { story: st.story.trim(), wants: st.wants.trim(), otherParty: st.otherParty.trim(), deadline: st.deadline, files: [], city: st.city, language: ctx.lang, proBono: false };
}

/** The question for a slot. Used when entering it and when re-asking after an unclear answer. */
function ask(slot: Slot, st: ClientState, ctx: ClientCtx): BotMessage {
  const yn = [chip(ctx, "yes", "chipYes"), chip(ctx, "no", "chipNo")];
  const ex = chip(ctx, "example", "chipExample");
  const skip = chip(ctx, "skip", "chipSkip");
  switch (slot) {
    case "menu": return { text: say(ctx.lang, "restart"), chips: menuChips(ctx) };
    case "consent-store": return { text: translate(ctx.lang, "c.store"), chips: yn };
    case "consent-read": return { text: translate(ctx.lang, "c.read"), chips: yn };
    case "consent-share": return { text: translate(ctx.lang, "c.share"), chips: yn };
    case "story": return { text: say(ctx.lang, "askStory"), chips: [ex] };
    case "follow": return { text: FOLLOW_UP[st.area ?? "family"][ctx.lang], chips: [skip] };
    case "wants": return { text: say(ctx.lang, "askWants"), chips: [ex, skip] };
    case "other": return { text: say(ctx.lang, "askOther"), chips: [ex, skip] };
    case "deadline": return { text: say(ctx.lang, "askDeadline"), chips: [chip(ctx, "nodate", "chipNoDate")] };
    case "city": return { text: say(ctx.lang, "askCity"), chips: CITIES.map((c) => ({ id: `city:${c}`, label: c })) };
    case "confirm": return { text: say(ctx.lang, "summaryNext"), chips: [chip(ctx, "make", "chipMake"), chip(ctx, "form", "chipForm"), chip(ctx, "restart", "chipRestart")] };
    case "question": return { text: say(ctx.lang, "askQuestion"), chips: STARTERS.map((id) => ({ id: `faq:${id}`, label: faqById(id)!.q[ctx.lang] })) };
  }
}

function startIntake(st: ClientState, ctx: ClientCtx): R {
  if (ctx.consentGiven) return { state: { ...st, slot: "story" }, messages: [ask("story", st, ctx)] };
  return { state: { ...st, slot: "consent-store" }, messages: [{ text: say(ctx.lang, "consentIntro") }, ask("consent-store", st, ctx)] };
}

function summary(st: ClientState, ctx: ClientCtx): R {
  const area = classify(`${st.story} ${st.wants}`);
  const { urgency } = urgencyOf(st.story, st.deadline);
  const segs = segments(st.story);
  const next = { ...st, area, slot: "confirm" as const };
  const notGiven = say(ctx.lang, "notGiven");
  return {
    state: next,
    messages: [
      {
        text: say(ctx.lang, "summary"),
        card: { kind: "rows", rows: [
          [say(ctx.lang, "rowArea"), PRACTICE[area][ctx.lang]],
          [say(ctx.lang, "rowUrgency"), say(ctx.lang, urgency) + (st.deadline ? ` (${st.deadline})` : "")],
          [say(ctx.lang, "rowWants"), st.wants.trim() || notGiven],
          [say(ctx.lang, "rowOther"), st.otherParty.trim() || notGiven],
          [say(ctx.lang, "rowCity"), st.city],
        ] },
      },
      { text: translate(ctx.lang, segs.some((x) => x.kind) ? "r.found" : "r.none", { n: segs.filter((x) => x.kind).length }), card: { kind: "redaction", segments: segs, found: segs.filter((x) => x.kind).length } },
      ask("confirm", next, ctx),
    ],
  };
}

function answerQuestion(text: string, st: ClientState, ctx: ClientCtx): R {
  const state = { ...st, slot: "question" as const };
  const f = matchFaq(text);
  if (asksForAdvice(text)) {
    const chips = [chip(ctx, "tell", "chipTell")];
    if (f) chips.push({ id: `faq:${f.id}`, label: say(ctx.lang, "adviceTopic", { q: f.q[ctx.lang] }) });
    return { state, messages: [{ text: say(ctx.lang, "advice"), chips, links: [nearLink(ctx)] }] };
  }
  if (!f) return { state, messages: [{ text: say(ctx.lang, "noMatch"), chips: [chip(ctx, "tell", "chipTell"), chip(ctx, "ask-again", "chipAskAnother")], links: [qaLink(ctx), nearLink(ctx)] }] };
  return { state, messages: faqAnswer(f.id, ctx) };
}

function faqAnswer(id: string, ctx: ClientCtx): BotMessage[] {
  const f = faqById(id)!;
  return [
    { text: f.a[ctx.lang], card: { kind: "draft", note: say(ctx.lang, "draftNote") } },
    {
      text: `${say(ctx.lang, "helpLine", { help: f.help[ctx.lang] })} ${say(ctx.lang, "afterAnswer")}`,
      chips: [chip(ctx, "tell", "chipTell"), chip(ctx, "ask-again", "chipAskAnother")],
      links: [nearLink(ctx)],
    },
  ];
}

export function step(st: ClientState, input: ChatInput, ctx: ClientCtx): R {
  const text = (input.text ?? "").trim();
  const c = input.chip;
  const pre: BotMessage[] = text && DANGER.test(text) ? [{ text: say(ctx.lang, "danger"), tone: "danger" }] : [];
  const r = route(st, c, text, ctx);
  return { ...r, messages: [...pre, ...r.messages] };
}

function route(st: ClientState, c: string | undefined, text: string, ctx: ClientCtx): R {
  const ex = EXAMPLE[ctx.lang];
  // Chips that work from anywhere.
  if (c === "restart") return { state: START, messages: [ask("menu", START, ctx)] };
  if (c === "tell") return startIntake({ ...START }, ctx);
  if (c === "ask" || c === "ask-again") return { state: { ...st, slot: "question" }, messages: [ask("question", st, ctx)] };
  if (c?.startsWith("faq:") && faqById(c.slice(4))) return { state: { ...st, slot: "question" }, messages: faqAnswer(c.slice(4), ctx) };

  const reask = (): R => ({ state: st, messages: [{ text: say(ctx.lang, "notUnderstood") }, ask(st.slot, st, ctx)] });
  const go = (next: ClientState, before: BotMessage[] = []): R => ({ state: next, messages: [...before, ask(next.slot, next, ctx)] });

  switch (st.slot) {
    case "menu":
    case "question":
      return text ? answerQuestion(text, st, ctx) : reask();

    case "consent-store":
    case "consent-read":
    case "consent-share": {
      const yes = c === "yes" || /^(yes|oo|opo|sige|ok)\b/i.test(text);
      const no = c === "no" || /^(no|hindi|ayaw)\b/i.test(text);
      if (no) return { state: { ...st, slot: "menu" }, messages: [{ text: say(ctx.lang, "consentNo"), chips: [chip(ctx, "ask", "chipAsk")], links: [nearLink(ctx)] }] };
      if (!yes) return reask();
      if (st.slot === "consent-store") return go({ ...st, slot: "consent-read" });
      if (st.slot === "consent-read") return go({ ...st, slot: "consent-share" });
      const actions: ChatAction[] = [{ type: "consent", consent: { store: true, read: true, share: true } }];
      return { ...go({ ...st, slot: "story" }, [{ text: say(ctx.lang, "consentDone") }]), actions };
    }

    case "story": {
      const story = c === "example" ? ex.story : text;
      if (story.length < 10) return { state: st, messages: [{ text: say(ctx.lang, "storyShort") }, ask("story", st, ctx)] };
      const area = classify(story);
      return go({ ...st, story, area, slot: "follow" }, [{ text: say(ctx.lang, "heard", { area: PRACTICE[area][ctx.lang].toLowerCase() }) }]);
    }
    case "follow":
      return go({ ...st, story: c === "skip" || !text ? st.story : `${st.story}\n${text}`, slot: "wants" });
    case "wants":
      return go({ ...st, wants: c === "example" ? ex.wants : c === "skip" ? "" : text, slot: "other" });
    case "other":
      return go({ ...st, otherParty: c === "example" ? ex.other : c === "skip" ? "" : text, slot: "deadline" });
    case "deadline":
      return go({ ...st, deadline: c === "nodate" || !text || /^(no|none|wala)\b/i.test(text) ? null : text, slot: "city" });
    case "city": {
      const city = c?.startsWith("city:") ? c.slice(5) : CITIES.find((x) => x.toLowerCase() === text.toLowerCase()) ?? (text ? "Other" : "");
      if (!city) return reask();
      const next = { ...st, city };
      const r = summary(next, ctx);
      return city === "Quezon City" ? r : { ...r, messages: [{ text: say(ctx.lang, "cityOutside") }, ...r.messages] };
    }
    case "confirm":
      if (c === "make") return { state: st, messages: [{ text: say(ctx.lang, "making") }], actions: [{ type: "handoff", intake: intakeOf(st, ctx) }] };
      if (c === "form") return { state: st, messages: [{ text: say(ctx.lang, "toForm") }], actions: [{ type: "to-form", intake: intakeOf(st, ctx) }] };
      return reask();
  }
}

export const clientEngine: ChatEngine<ClientState, ClientCtx> = {
  start: (ctx) => ({ state: START, messages: [{ text: say(ctx.lang, "hello") }, { text: say(ctx.lang, "helloNote"), chips: menuChips(ctx) }] }),
  reply: async (st, input, ctx) => step(st, input, ctx),
};
