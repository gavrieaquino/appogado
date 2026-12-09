"use client";
// Lawyer-side view of the data: sample records merged with what happened in this browser's demo.
// Rule C4: the lawyer sees only briefs the matching rule sent to them, the pro bono pool, and the
// clients who confirmed them. Never other lawyers' briefs, never a list of prospective clients.
import { useMemo } from "react";
import { useDemo } from "./store";
import { ME_ID, sampleBookings, sampleBriefs, sampleClients, sampleHours, sampleMatters } from "./data";
import type { Booking, Brief, Client } from "./types";
import { summarize, type UlasMode } from "./ulas";
import { demoToday, DEMO_TODAY } from "./demo";
import { buildMatters } from "./matters";

const urgencyRank = { urgent: 0, soon: 1, routine: 2 } as const;
const sortBriefs = (a: Brief, b: Brief) =>
  Number(a.status !== "new") - Number(b.status !== "new") ||
  urgencyRank[a.urgency] - urgencyRank[b.urgency] ||
  b.receivedAt.localeCompare(a.receivedAt);

/** Every brief known to this demo, with the signed-in lawyer's decisions and client links applied. */
function useAllBriefs(): Brief[] {
  const [s] = useDemo();
  return useMemo(() => [...sampleBriefs, ...s.sent].map((b) => {
    const d = s.decisions[b.id];
    const merged: Brief = { ...b, ...(d ?? {}) };
    if (s.confirmed[b.id] === ME_ID && s.contacts[b.id]) merged.clientId = `c-${b.id}`;
    return merged;
  }), [s.sent, s.decisions, s.confirmed, s.contacts]);
}

/** Inbox: matched briefs sent to me, plus pool items I have offered to take. */
export function useBriefs(): Brief[] {
  const all = useAllBriefs();
  return useMemo(() => all
    .filter((b) => (b.route === "matched" && b.routedTo?.includes(ME_ID)) || (b.route === "pool" && b.status !== "new"))
    .sort(sortBriefs), [all]);
}

/** Pro bono pool (D44): referred or client-requested pro bono matters nobody has taken yet. */
export function usePool(): Brief[] {
  const all = useAllBriefs();
  const [s] = useDemo();
  return useMemo(() => all.filter((b) => b.route === "pool" && b.status === "new" && !s.confirmed[b.id]).sort(sortBriefs), [all, s.confirmed]);
}

/** Any brief by id that this lawyer may open: in the inbox or in the pool. */
export function useBrief(id: string): Brief | undefined {
  const mine = useBriefs();
  const pool = usePool();
  return mine.find((b) => b.id === id) ?? pool.find((b) => b.id === id);
}

export function useHours() {
  const [s] = useDemo();
  return useMemo(() => [...sampleHours, ...s.hours].sort((a, b) => b.date.localeCompare(a.date)), [s.hours]);
}

export function useBookings(): Booking[] {
  const [s] = useDemo();
  return useMemo(() => [...sampleBookings, ...s.bookings].map((b) => ({ ...b, ...(s.bookingUpdates[b.id] ?? {}) })), [s.bookings, s.bookingUpdates]);
}

/** My clients: only people who confirmed me and shared contact details (C4). */
export function useClients(): Client[] {
  const [s] = useDemo();
  return useMemo(() => {
    const demo: Client[] = Object.entries(s.confirmed)
      .filter(([id, l]) => l === ME_ID && s.contacts[id])
      .map(([id]) => ({ id: `c-${id}`, name: s.contacts[id].name, phone: s.contacts[id].phone, language: [...sampleBriefs, ...s.sent].find((b) => b.id === id)?.language ?? "en", sharedOn: DEMO_TODAY, demo: true }));
    return [...demo, ...sampleClients];
  }, [s.confirmed, s.contacts, s.sent]);
}

export function useMatters() {
  const [s] = useDemo();
  const briefs = useBriefs();
  const bookings = useBookings();
  const hours = useHours();
  return useMemo(() => buildMatters(briefs, bookings, hours, sampleMatters, s.matterUpdates), [briefs, bookings, hours, s.matterUpdates]);
}

/** ULAS summary for the demo lawyer, in the mode they chose (solo or registered organization). */
export function useUlas() {
  const [s, set] = useDemo();
  const hours = useHours();
  const sum = useMemo(() => summarize(hours, demoToday(), { mode: s.ulasMode }), [hours, s.ulasMode]);
  const setMode = (m: UlasMode) => set((st) => ({ ...st, ulasMode: m }));
  return { hours, sum, setMode };
}
