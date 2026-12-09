"use client";
// Demo actions shared by client and lawyer screens. Everything writes to the browser-only demo store.
// Flow (D42): the client sends → matching lawyers offer or pass → the client confirms one →
// that lawyer checks the client's name for a conflict → the matter opens.
import { update, type DemoState } from "./store";
import type { Booking, Brief, HourEntry } from "./types";
import { DEMO_TODAY } from "./demo";
import { logStep } from "./testlog";
import { ME_ID, sampleBriefs } from "./data";
import { routeForDemo } from "./routing";
import { approvedLawyers } from "./applicants";

/** Send the draft. "matched": to up to 3 matching lawyers. "pool": the pro bono pool (D44). */
export function sendBrief(how: "matched" | "pool", nearName?: string) {
  let routed = 0;
  update((s) => {
    if (!s.draft) return s;
    const id = `d${Date.now().toString(36)}`;
    const base: Brief = { ...s.draft, id, receivedAt: new Date().toISOString(), status: "new" };
    const sent: Brief = how === "pool"
      ? { ...base, route: "pool", proBonoRequested: true, source: "client", qualification: "to-check", routedTo: undefined }
      : { ...base, route: "matched", routedTo: routeForDemo(base, nearName, [], approvedLawyers(s)).to };
    routed = sent.routedTo?.length ?? 0;
    return { ...s, sent: [...s.sent, sent], draft: null, intake: null, sentNear: nearName ? { ...s.sentNear, [id]: nearName } : s.sentNear };
  });
  logStep("brief-sent", { proBono: how === "pool", routed: how === "matched", lawyers: routed });
}

/** Send a matched brief to up to 3 more lawyers when everyone passed. */
export function sendToMore(b: Brief) {
  update((s) => {
    const more = routeForDemo(b, s.sentNear[b.id], b.routedTo ?? [], approvedLawyers(s)).to;
    return { ...s, sent: s.sent.map((x) => (x.id === b.id ? { ...x, routedTo: [...(x.routedTo ?? []), ...more] } : x)) };
  });
}

/** The signed-in lawyer's reply: offer to take it, ask for more, or pass. */
export function decide(brief: Brief, d: Pick<Brief, "status" | "acceptedAs" | "declineReason">) {
  update((s) => ({ ...s, decisions: { ...s.decisions, [brief.id]: d } }));
  logStep(brief.route === "pool" ? "pool-taken" : "brief-decided", {
    offered: d.status === "offered", proBono: d.acceptedAs === "probono", declined: d.status === "declined", moreInfo: d.status === "more-info",
  });
}

function confirmIn(s: DemoState, briefId: string, lawyerId: string, contact: { name: string; phone: string }): DemoState {
  const mine = s.decisions[briefId];
  const decisions = { ...s.decisions };
  if (lawyerId === ME_ID) decisions[briefId] = { ...mine, status: "confirmed" };
  else if (mine && mine.status === "offered") decisions[briefId] = { ...mine, status: "taken" };
  return { ...s, decisions, confirmed: { ...s.confirmed, [briefId]: lawyerId }, contacts: { ...s.contacts, [briefId]: contact } };
}

/** The client confirms one of the lawyers who offered and shares contact details with that lawyer only. */
export function confirmLawyer(briefId: string, lawyerId: string, contact: { name: string; phone: string }) {
  update((s) => confirmIn(s, briefId, lawyerId, contact));
  logStep("lawyer-confirmed", { mine: lawyerId === ME_ID });
}

/** Lawyer-only demo: stands in for the client's (or partner's) confirmation. Labelled on screen. */
export function simulateConfirm(b: Brief) {
  update((s) => confirmIn(s, b.id, ME_ID, { name: "Sample client (demo)", phone: "0900 000 0199" }));
}

/** Second conflict check passed: the matter opens and an appointment waits to be scheduled. */
export function openMatter(brief: Brief) {
  update((s) => {
    const d = s.decisions[brief.id];
    const as = d?.acceptedAs ?? (brief.route === "pool" ? "probono" : "paid");
    const booking: Booking = { id: `k-${brief.id}`, briefId: brief.id, matter: brief.title, date: null, time: null, mode: "In person", place: "To agree with the client", tag: as, status: "to-schedule", demo: true };
    return {
      ...s,
      decisions: { ...s.decisions, [brief.id]: { status: "accepted", acceptedAs: as } },
      bookings: s.bookings.some((b) => b.id === booking.id) ? s.bookings : [...s.bookings, booking],
    };
  });
}

/** Demo undo: back to "new", and remove what the decision created. */
export function undoDecision(briefId: string) {
  update((s) => {
    const decisions = { ...s.decisions, [briefId]: { status: "new" as const } };
    const confirmed = { ...s.confirmed }; const contacts = { ...s.contacts };
    if (confirmed[briefId] === ME_ID) { delete confirmed[briefId]; delete contacts[briefId]; }
    return { ...s, decisions, confirmed, contacts, bookings: s.bookings.filter((b) => b.id !== `k-${briefId}`) };
  });
}

export function closeMatter(id: string) {
  update((s) => ({ ...s, matterUpdates: { ...s.matterUpdates, [id]: { status: "closed", closedOn: DEMO_TODAY } } }));
}

export function logHours(entry: Omit<HourEntry, "id" | "kind" | "demo">) {
  update((s) => ({ ...s, hours: [...s.hours, { ...entry, id: `h-${Date.now().toString(36)}`, kind: "service", demo: true }] }));
}

/** Proof to keep for a pro bono hour (D44): what the referring partner confirmed, or "to check". */
export function evidenceFor(briefId: string | undefined, sent: Brief[]): HourEntry["evidence"] {
  const b = [...sampleBriefs, ...sent].find((x) => x.id === briefId);
  return b?.route === "pool" && b.qualification ? b.qualification : "to-check";
}

export function closeBooking(b: Booking, hours: number | null) {
  update((s) => {
    const next = { ...s, bookingUpdates: { ...s.bookingUpdates, [b.id]: { status: "done" as const, hoursLogged: hours ?? undefined } } };
    if (b.tag === "probono" && hours && hours > 0) {
      next.hours = [...s.hours, { id: `h-${b.id}`, date: DEMO_TODAY, matter: b.matter, briefId: b.briefId, hours, kind: "service", evidence: evidenceFor(b.briefId, s.sent), demo: true }];
    }
    return next;
  });
}

export function scheduleBooking(b: Booking, date: string, time: string, mode: Booking["mode"]) {
  update((s) => ({ ...s, bookingUpdates: { ...s.bookingUpdates, [b.id]: { status: "upcoming", date, time, mode, place: mode === "Video call" ? "Video call" : "Office" } } }));
}
