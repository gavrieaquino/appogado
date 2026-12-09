"use client";
// Demo store (decision D14): localStorage, per browser, wrapped in try/catch so the page
// still works when storage is blocked. It hands the client's brief to the lawyer inbox.
import { useCallback, useSyncExternalStore } from "react";
import type { Applicant, Booking, Brief, HourEntry, Lang } from "./types";
import { clearFiles } from "./files";
import type { IntakeInput } from "./brief";
import type { Turn } from "./chat/types";
import type { ClientState } from "./chat/client";
import type { UlasMode } from "./ulas";

export type QaPost = { id: string; area: string; question: string; askedOn: string; lang: "en" | "fil" };

export type DemoState = {
  consent: { store: boolean; read: boolean; share: boolean } | null;
  intake: IntakeInput | null;
  draft: Brief | null;
  sent: Brief[];
  /** The signed-in lawyer's decisions on briefs (D42: offer, pass, ask, then the client confirms). */
  decisions: Record<string, Pick<Brief, "status" | "acceptedAs" | "declineReason">>;
  /** Which lawyer the client (or the referring partner) confirmed, per brief. */
  confirmed: Record<string, string>;
  /** Contact details the client shared when confirming (demo only, this browser only). */
  contacts: Record<string, { name: string; phone: string }>;
  /** The area the client chose for matching, per sent brief. Never shown to lawyers (D21). */
  sentNear: Record<string, string>;
  matterUpdates: Record<string, { status: "closed"; closedOn: string }>;
  /** Q&A questions typed in this browser (D46). Never put in the test log. */
  qa: QaPost[];
  qaModeration: Record<string, { status: "approved" | "rejected"; reason?: string }>;
  hours: HourEntry[];
  bookings: Booking[];
  bookingUpdates: Record<string, Partial<Booking>>;
  verified: Record<string, "approved" | "rejected">;
  /** When each verification decision was made, and why a rejection was made (D47). */
  verifyLog: Record<string, { on: string; reason?: string }>;
  /** Lawyer sign-ups made in this browser (D47). Sample records only: SAMPLE- roll numbers. */
  applicants: Applicant[];
  /** How the demo lawyer renders ULAS hours (H1). The sample lawyer is solo. */
  ulasMode: UlasMode;
  /** Chat transcripts on this device (decision D34). Cleared by "Reset demo". */
  chat: { client?: { turns: Turn[]; state: ClientState }; lawyer?: { turns: Turn[] } };
};

// v2: briefs are routed to several lawyers (D42); v1 data had a single addressedTo.
const KEY = "appogado.demo.v2";
const EMPTY: DemoState = { consent: null, intake: null, draft: null, sent: [], decisions: {}, confirmed: {}, contacts: {}, sentNear: {}, matterUpdates: {}, qa: [], qaModeration: {}, hours: [], bookings: [], bookingUpdates: {}, verified: {}, verifyLog: {}, applicants: [], ulasMode: "solo", chat: {} };
const listeners = new Set<() => void>();
let cache: DemoState | null = null;

function read(): DemoState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

export function update(fn: (s: DemoState) => DemoState) {
  cache = fn(read());
  try { window.localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* storage blocked: keep in memory */ }
  listeners.forEach((l) => l());
}

export function resetDemo() {
  cache = EMPTY;
  void clearFiles(); // attached photos and PDFs (D48)
  try { window.localStorage.removeItem("appogado.demo.v1"); } catch { /* ignore */ }
  try { window.localStorage.removeItem(KEY); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; l(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
};

/** Returns EMPTY during prerender and the first client render, then the stored state. */
export function useDemo(): [DemoState, typeof update] {
  const s = useSyncExternalStore(subscribe, read, () => EMPTY);
  return [s, useCallback(update, [])];
}

// Language preference lives separately so it survives "Reset demo".
const LANG_KEY = "appogado.lang";
const langListeners = new Set<() => void>();
export function readLang(): Lang {
  try { return window.localStorage.getItem(LANG_KEY) === "fil" ? "fil" : "en"; } catch { return "en"; }
}
export function writeLang(l: Lang) {
  try { window.localStorage.setItem(LANG_KEY, l); } catch { /* ignore */ }
  langListeners.forEach((f) => f());
}
export function useLang(): Lang {
  return useSyncExternalStore((l) => { langListeners.add(l); return () => langListeners.delete(l); }, readLang, () => "en");
}
