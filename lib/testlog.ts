"use client";
// Test-session mode (grill H9, H10, H17). A facilitator starts a session on the test console
// (/admin/test/); the participant works through a fictional scenario card; the app records which
// steps they reached and when. It records NO typed text: event names come from a fixed list, and
// meta values may only be numbers or true/false. Stored on this device only, separate from the demo
// store so "Reset demo" between participants keeps the log. Exported as CSV by the facilitator.
import { useSyncExternalStore } from "react";

export const STEPS = [
  "session-start", "session-end", "view",
  // client
  "consent-given", "story-submitted", "brief-made", "brief-sent", "chat-handoff", "lawyer-confirmed", "qa-submitted",
  // lawyer
  "brief-opened", "conflict-answered", "brief-judged", "brief-decided", "pool-taken",
  // admin
  "qa-moderated",
] as const;
export type StepName = (typeof STEPS)[number];
export type Meta = Record<string, number | boolean>;

export type Session = { id: string; participant: string; kind: "client" | "lawyer"; scenario: string; startedAt: number };
export type TestEvent = { session: string; participant: string; scenario: string; step: StepName; page?: string; ms: number; meta: Meta };
export type TestLog = { active: Session | null; events: TestEvent[] };

const KEY = "appogado.test.v1";
const EMPTY: TestLog = { active: null, events: [] };
const KEY_RE = /^[a-z][a-zA-Z0-9]{0,31}$/;
// App routes only: lower-case path segments, ids, and dynamic segment names. No query strings.
const PAGE_RE = /^\/[a-z0-9\-/[\]]{0,60}$/;

/** Keeps only numbers and booleans under short camelCase keys. Strings never pass, so typed text cannot be logged. */
export function sanitizeMeta(meta: unknown): Meta {
  const out: Meta = {};
  if (!meta || typeof meta !== "object") return out;
  for (const [k, v] of Object.entries(meta as Record<string, unknown>)) {
    if (!KEY_RE.test(k)) continue;
    if (typeof v === "boolean") out[k] = v;
    else if (typeof v === "number" && Number.isFinite(v)) out[k] = Math.round(v * 10) / 10;
  }
  return out;
}

/** Builds an event, or null when there is no session or the step is not on the list. */
export function makeEvent(log: TestLog, step: string, now: number, meta?: unknown, page?: string): TestEvent | null {
  const s = log.active;
  if (!s || !(STEPS as readonly string[]).includes(step)) return null;
  const ev: TestEvent = { session: s.id, participant: s.participant, scenario: s.scenario, step: step as StepName, ms: Math.max(0, now - s.startedAt), meta: sanitizeMeta(meta) };
  if (page && PAGE_RE.test(page)) ev.page = page;
  return ev;
}

/** Participant codes are P01, L01 and so on: never names. */
export const PARTICIPANT_RE = /^[PL]\d{2}$/;

// ---- storage (browser) ----
type Store = { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void };
const listeners = new Set<() => void>();
let cache: TestLog | null = null;
const store = (): Store | null => { try { return window.localStorage; } catch { return null; } };

export function readLog(st: Store | null = store()): TestLog {
  if (cache) return cache;
  try { const raw = st?.getItem(KEY); cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY; } catch { cache = EMPTY; }
  return cache!;
}
function write(next: TestLog, st: Store | null = store()) {
  cache = next;
  try { st?.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked: keep in memory */ }
  listeners.forEach((l) => l());
}

export function logStep(step: StepName, meta?: Meta, page?: string, st: Store | null = store()) {
  const log = readLog(st);
  const ev = makeEvent(log, step, Date.now(), meta, page);
  if (ev) write({ ...log, events: [...log.events, ev] }, st);
}

export function startSession(s: Omit<Session, "id" | "startedAt">, st: Store | null = store()): Session | null {
  if (!PARTICIPANT_RE.test(s.participant)) return null;
  const log = readLog(st);
  const session: Session = { ...s, id: `${s.participant}-${Date.now().toString(36)}`, startedAt: Date.now() };
  write({ active: session, events: log.events }, st);
  logStep("session-start", { lawyer: s.kind === "lawyer" }, undefined, st);
  return session;
}

export function endSession(st: Store | null = store()) {
  logStep("session-end", undefined, undefined, st);
  write({ ...readLog(st), active: null }, st);
}

export function clearLog(st: Store | null = store()) {
  write(EMPTY, st);
}

/** For tests: forget the in-memory copy. */
export function _resetCache() { cache = null; }

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export function useTestLog(): TestLog {
  return useSyncExternalStore(subscribe, () => readLog(), () => EMPTY);
}

/** One row per event, then a summary row per session. */
export function logRows(events: TestEvent[]): unknown[][] {
  const rows: unknown[][] = [["Session", "Participant", "Scenario", "Step", "Page", "Seconds from start", "Details (numbers and yes/no only)"]];
  for (const e of events) {
    rows.push([e.session, e.participant, e.scenario, e.step, e.page ?? "", Math.round(e.ms / 100) / 10, Object.entries(e.meta).map(([k, v]) => `${k}=${v}`).join("; ")]);
  }
  return rows;
}

export type SessionSummary = { session: string; participant: string; scenario: string; kind: "client" | "lawyer"; completed: boolean; seconds: number; steps: number };
/** Client sessions complete when a brief is sent; lawyer sessions when at least one brief is judged. */
export function summarizeSessions(events: TestEvent[]): SessionSummary[] {
  const by = new Map<string, TestEvent[]>();
  for (const e of events) by.set(e.session, [...(by.get(e.session) ?? []), e]);
  return [...by.entries()].map(([session, evs]) => {
    const lawyer = evs.some((e) => e.step === "session-start" && e.meta.lawyer === true);
    const done = lawyer ? evs.find((e) => e.step === "brief-judged") : evs.find((e) => e.step === "brief-sent");
    const last = evs[evs.length - 1];
    return { session, participant: evs[0].participant, scenario: evs[0].scenario, kind: lawyer ? "lawyer" : "client", completed: !!done, seconds: Math.round((done ?? last).ms / 1000), steps: evs.length };
  });
}

const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** The numbers each experiment's pass mark is written in (E2 lawyers, E3 clients). Null when there is no data. */
export function testMetrics(events: TestEvent[]) {
  const sessions = summarizeSessions(events);
  const client = sessions.filter((s) => s.kind === "client");
  const sent = client.filter((s) => s.completed);
  const judged = events.filter((e) => e.step === "brief-judged");
  // Last answer per session on the planted-conflict brief: changing your mind counts once.
  const plantedAnswers = [...new Map(events.filter((e) => e.step === "conflict-answered" && e.meta.planted === true).map((e) => [e.session, e])).values()];
  const share = (n: number, d: number) => (d ? Math.round((n / d) * 100) : null);
  return {
    clientSessions: client.length,
    clientCompletedPct: share(sent.length, client.length),
    clientMedianSeconds: median(sent.map((s) => s.seconds)),
    viaChat: events.filter((e) => e.step === "chat-handoff").length,
    lawyerSessions: sessions.filter((s) => s.kind === "lawyer").length,
    briefsJudged: judged.length,
    couldDecidePct: share(judged.filter((e) => e.meta.couldDecide === true).length, judged.length),
    medianDecisionSeconds: median(judged.map((e) => Number(e.meta.seconds))),
    plantedConflictCaught: plantedAnswers.filter((e) => e.meta.conflictYes === true).length,
    plantedConflictSeen: plantedAnswers.length,
  };
}
