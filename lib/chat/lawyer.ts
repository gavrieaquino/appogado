// Scripted lawyer assistant (decision D34): answers questions about the lawyer's own demo data
// (ULAS hours, briefs, bookings, firm) with the same numbers the screens show. English only (D18).
import { fmtDate, fmtNum } from "../demo";
import { firm } from "../data";
import { PRACTICE } from "../practice";
import { firmSummary, personalLine, summarize, type UlasMode } from "../ulas";
import type { Booking, Brief, HourEntry } from "../types";
import type { BotMessage, ChatEngine, ChatInput, Chip, Reply } from "./types";

export type LawyerCtx = { briefs: Brief[]; hours: HourEntry[]; bookings: Booking[]; today: Date; ulasMode?: UlasMode };
export type LawyerState = Record<string, never>;
type Intent = "ulas" | "briefs" | "next" | "firm" | "report" | "help";

const CHIPS: Chip[] = [
  { id: "ulas", label: "Where am I on ULAS?" },
  { id: "briefs", label: "What is new in my inbox?" },
  { id: "next", label: "When is my next appointment?" },
  { id: "firm", label: "Who in the firm is behind?" },
  { id: "report", label: "Export my compliance report" },
];

const RULES: [Intent, RegExp][] = [
  ["report", /\b(report|export|csv|print|pdf|certif)/i],
  ["firm", /\b(firm|team|partners?|associates?|behind|pool(ed)?|colleagues?)\b/i],
  ["ulas", /\b(ulas|hours?|pro bono|probono|compliant|compliance|minimum|deadline|days left|on track)\b/i],
  ["next", /\b(appointments?|bookings?|meetings?|schedule[d]?|calendar|next|today|tomorrow)\b/i],
  ["briefs", /\b(briefs?|inbox|new|urgent|matters?|clients?|cases?|leads?)\b/i],
];

export function intentOf(text: string): Intent {
  return RULES.find(([, re]) => re.test(text))?.[0] ?? "help";
}

export function answer(intent: Intent, ctx: LawyerCtx): BotMessage {
  switch (intent) {
    case "ulas": {
      const s = summarize(ctx.hours, ctx.today, { mode: ctx.ulasMode });
      return {
        text: `${fmtNum(s.logged)} of ${s.required} ULAS hours logged, ${s.daysLeft} days left. ${personalLine(s)} ${s.remaining > 0 ? `At ${fmtNum(s.hoursPerMonthNeeded)} hours a month you finish by ${fmtDate(s.periodEnd)}.` : "You have logged the full requirement."} The ULAS Board decides which hours count.`,
        card: { kind: "rows", rows: [["Service logged", `${fmtNum(s.rendered)} h`], ["Still needed", `${fmtNum(s.remaining)} h`], ["Your own service still needed", `${fmtNum(s.personalRemaining)} h`], ["Report due", fmtDate(s.reportDue)]] },
        links: [{ href: "/app/ulas/", label: "Open ULAS hours" }],
      };
    }
    case "briefs": {
      const fresh = ctx.briefs.filter((b) => b.status === "new");
      const urgent = fresh.filter((b) => b.urgency === "urgent");
      if (!fresh.length) return { text: "No new briefs. Your inbox is clear.", links: [{ href: "/app/inbox/", label: "Open inbox" }] };
      return {
        text: `${fresh.length} new ${fresh.length === 1 ? "brief" : "briefs"}, ${urgent.length} urgent.${urgent[0] ? ` Start with "${urgent[0].title}": ${urgent[0].urgencyReason}` : ""}`,
        card: { kind: "rows", rows: fresh.slice(0, 4).map((b) => [b.title, `${PRACTICE[b.category].en}${b.urgency === "urgent" ? " · urgent" : ""}${b.proBonoRequested ? " · pro bono asked" : ""}`]) },
        links: [
          ...(urgent[0] ? [{ href: `/app/inbox/brief/?id=${urgent[0].id}`, label: `Open "${urgent[0].title}"` }] : []),
          { href: "/app/inbox/", label: "Open inbox" },
        ],
      };
    }
    case "next": {
      const up = ctx.bookings.filter((b) => b.status === "upcoming").sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
      const toSchedule = ctx.bookings.filter((b) => b.status === "to-schedule").length;
      const later = toSchedule ? ` ${toSchedule} ${toSchedule === 1 ? "booking needs" : "bookings need"} a date.` : "";
      if (!up[0]) return { text: `Nothing scheduled.${later}`, links: [{ href: "/app/bookings/", label: "Open bookings" }] };
      const n = up[0];
      return {
        text: `${fmtDate(n.date!)} at ${n.time}, ${n.mode.toLowerCase()}: ${n.matter} (${n.tag === "probono" ? "pro bono" : "paid"}).${later}`,
        links: [{ href: "/app/bookings/", label: "Open bookings" }],
      };
    }
    case "firm": {
      const f = firmSummary(firm.members);
      const names = f.behind.map((m) => `${m.name} (${m.serviceHours} h)`).join(", ");
      return {
        text: `${f.rendered} of ${f.required} pooled hours. ${f.behind.length} of ${f.covered} lawyers are behind on the 15-hour personal minimum${names ? `: ${names}` : ""}.`,
        links: [{ href: "/app/firm/", label: "Open firm view" }],
      };
    }
    case "report":
      return { text: "Your compliance report is an A4 sheet you can print or save as PDF, with a CSV of every logged hour.", links: [{ href: "/app/ulas/report/", label: "Open the compliance report" }] };
    case "help":
      return { text: "I can answer from your APPogado data: ULAS hours, new briefs, bookings and the firm pool. Choose a question or type one.", chips: CHIPS };
  }
}

export function lawyerStep(input: ChatInput, ctx: LawyerCtx): BotMessage {
  const intent = (input.chip && CHIPS.some((c) => c.id === input.chip) ? input.chip : intentOf(input.text ?? "")) as Intent;
  const m = answer(intent, ctx);
  return intent === "help" ? m : { ...m, chips: CHIPS.filter((c) => c.id !== intent).slice(0, 3) };
}

export const lawyerEngine: ChatEngine<LawyerState, LawyerCtx> = {
  start: () => ({ state: {}, messages: [{ text: "Ask about your ULAS hours, briefs, bookings or firm. Answers come from your APPogado data, worked out by the same rules as the screens. Scripted, not AI.", chips: CHIPS }] }),
  reply: async (state, input, ctx): Promise<Reply<LawyerState>> => ({ state, messages: [lawyerStep(input, ctx)] }),
};
