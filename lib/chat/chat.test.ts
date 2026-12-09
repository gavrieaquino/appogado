import { describe, expect, it } from "vitest";
import { buildBrief } from "../brief";
import { EXAMPLE } from "../example";
import { demoToday } from "../demo";
import { firm, sampleBookings, sampleBriefs, sampleHours } from "../data";
import { firmSummary, summarize } from "../ulas";
import { fmtNum } from "../demo";
import { START, step, type ClientState } from "./client";
import { FAQ, asksForAdvice, matchFaq } from "./info";
import { answer, intentOf, lawyerStep } from "./lawyer";
import type { ChatAction, ChatInput, ClientCtx } from "./types";

const en: ClientCtx = { lang: "en", consentGiven: false };

/** Plays inputs through the client engine; returns the final state and every action. */
function play(inputs: ChatInput[], ctx = en, from: ClientState = START) {
  let st = from;
  const actions: ChatAction[] = [];
  const said: string[] = [];
  for (const i of inputs) {
    const r = step(st, i, ctx);
    st = r.state;
    actions.push(...(r.actions ?? []));
    said.push(...r.messages.map((m) => m.text));
  }
  return { st, actions, said };
}

describe("client intake chat", () => {
  const full: ChatInput[] = [
    { chip: "tell" }, { chip: "yes" }, { chip: "yes" }, { chip: "yes" },
    { chip: "example" }, { chip: "skip" }, { chip: "example" }, { chip: "example" }, { chip: "nodate" }, { chip: "city:Quezon City" }, { chip: "make" },
  ];

  it("asks consent, fills every slot and hands off the same brief the form would make", () => {
    const { actions } = play(full);
    expect(actions[0]).toEqual({ type: "consent", consent: { store: true, read: true, share: true } });
    const h = actions.find((a) => a.type === "handoff");
    expect(h).toBeDefined();
    if (h?.type !== "handoff") return;
    const formIntake = { story: EXAMPLE.en.story, wants: EXAMPLE.en.wants, otherParty: EXAMPLE.en.other, deadline: null, files: [], city: "Quezon City", language: "en" as const, proBono: false };
    expect(h.intake).toEqual(formIntake);
    const a = buildBrief(h.intake), b = buildBrief(formIntake);
    expect({ ...a, id: "", receivedAt: "" }).toEqual({ ...b, id: "", receivedAt: "" });
    expect(a.category).toBe("labor");
  });

  it("skips consent when it was already given", () => {
    const r = step(START, { chip: "tell" }, { ...en, consentGiven: true });
    expect(r.state.slot).toBe("story");
  });

  it("stops and makes no brief when consent is refused", () => {
    const { st, actions } = play([{ chip: "tell" }, { chip: "yes" }, { chip: "no" }]);
    expect(st.slot).toBe("menu");
    expect(actions).toEqual([]);
  });

  it("adds the follow-up answer to the story and keeps a typed deadline", () => {
    const { actions } = play([{ chip: "tell" }, { text: "My landlord told me to leave the house." }, { text: "The notice is dated 1 December." }, { text: "Stay until my lease ends" }, { chip: "skip" }, { text: "15 December 2026" }, { text: "Pasig" }, { chip: "make" }], { ...en, consentGiven: true });
    const h = actions.find((a) => a.type === "handoff");
    if (h?.type !== "handoff") throw new Error("no handoff");
    expect(h.intake.story).toContain("1 December");
    expect(h.intake.deadline).toBe("15 December 2026");
    expect(h.intake.city).toBe("Pasig");
    expect(buildBrief(h.intake).urgency).toBe("urgent");
  });

  it("re-asks a too-short story instead of moving on", () => {
    const r = step({ ...START, slot: "story" }, { text: "help" }, en);
    expect(r.state.slot).toBe("story");
  });

  it("puts a danger notice first when the text suggests someone is in danger now", () => {
    const r = step({ ...START, slot: "story" }, { text: "My husband is hurting me and the children." }, en);
    expect(r.messages[0].tone).toBe("danger");
    expect(r.messages[0].text).toContain("911");
  });

  it("offers the form with the answers filled in", () => {
    const { actions } = play(full.slice(0, -1).concat({ chip: "form" }));
    expect(actions.some((a) => a.type === "to-form")).toBe(true);
  });
});

describe("client questions (rule C5)", () => {
  it("never answers a question asking what to do in the person's own case", () => {
    for (const q of ["Should I sue my employer for my final pay?", "Will I win against my landlord?", "Dapat ba akong magdemanda?", "What should I do about the lending app?"]) {
      expect(asksForAdvice(q)).toBe(true);
      const r = step({ ...START, slot: "question" }, { text: q }, en);
      const texts = r.messages.map((m) => m.text).join(" ");
      expect(FAQ.some((f) => texts.includes(f.a.en))).toBe(false);
      expect(r.messages.at(-1)?.chips?.some((c) => c.id === "tell")).toBe(true);
    }
  });

  it("does not mistake a general question for an advice request", () => {
    for (const q of ["When should I get my final pay?", "Who gets 13th month pay?", "Where can I get free legal help?"]) expect(asksForAdvice(q)).toBe(false);
  });

  it("matches common questions in English and Filipino", () => {
    expect(matchFaq("when do I get my final pay")?.id).toBe("final-pay");
    expect(matchFaq("pinapaalis ako ng landlord")?.id).toBe("eviction");
    expect(matchFaq("lending app is harassing my contacts")?.id).toBe("online-lending");
    expect(matchFaq("saan may libreng abogado, PAO?")?.id).toBe("free-legal-aid");
  });

  it("ends every answer with a route to a brief or a lawyer, marked as unreviewed", () => {
    for (const f of FAQ) {
      const r = step({ ...START, slot: "question" }, { chip: `faq:${f.id}` }, en);
      expect(r.messages[0].card).toEqual({ kind: "draft", note: expect.any(String) });
      const last = r.messages.at(-1)!;
      expect(last.chips?.some((c) => c.id === "tell")).toBe(true);
      expect(last.links?.[0].href.startsWith("/find/")).toBe(true);
      expect(f.reviewed).toBe(false);
      expect(f.a.fil.length).toBeGreaterThan(20);
    }
  });

  it("routes unknown questions to the moderated Q&A and free help near you", () => {
    const r = step({ ...START, slot: "question" }, { text: "What is the capital of Peru?" }, en);
    expect(r.messages[0].links?.map((l) => l.href)).toEqual(["/qa/", "/find/"]);
  });
});

describe("lawyer assistant", () => {
  const ctx = { briefs: sampleBriefs, hours: sampleHours, bookings: sampleBookings, today: demoToday() };

  it("reads intents from plain questions", () => {
    expect(intentOf("how many ULAS hours do I still need?")).toBe("ulas");
    expect(intentOf("anything urgent in my inbox")).toBe("briefs");
    expect(intentOf("when is my next appointment")).toBe("next");
    expect(intentOf("who in the firm is behind")).toBe("firm");
    expect(intentOf("export the report")).toBe("report");
    expect(intentOf("hello")).toBe("help");
    expect(intentOf("anything in the pro bono pool?")).toBe("pool");
    expect(intentOf("what did the clinics refer?")).toBe("pool");
    expect(intentOf("who in the firm pool is behind")).toBe("firm");
    expect(intentOf("which matters are open")).toBe("matters");
    expect(intentOf("show my clients")).toBe("clients");
  });

  it("gives the same ULAS numbers as the ULAS screen", () => {
    const s = summarize(sampleHours, demoToday());
    const m = answer("ulas", ctx);
    expect(m.text.startsWith(`${fmtNum(s.logged)} of ${s.required} ULAS hours logged, ${s.daysLeft} days left. 8 more hours must be your own service`)).toBe(true);
  });

  it("gives the same firm numbers as the firm screen", () => {
    const f = firmSummary(firm.members);
    expect(answer("firm", ctx).text).toContain(`${f.rendered} of ${f.required} pooled hours`);
  });

  it("counts new and urgent briefs and links each answer to its screen", () => {
    const fresh = sampleBriefs.filter((b) => b.status === "new");
    expect(answer("briefs", ctx).text).toContain(`${fresh.length} new`);
    for (const id of ["ulas", "briefs", "pool", "matters", "next", "firm", "report"]) expect(lawyerStep({ chip: id }, ctx).links?.[0].href.startsWith("/app/")).toBe(true);
  });
});
