// Matters (D45): a matter is a brief the signed-in lawyer took on and the client confirmed, plus the
// sample past matters in data/matters.json. Hours and appointments hang off it by brief or matter id,
// so the hours shown here are the same entries the ULAS log counts.
import type { Booking, Brief, HourEntry, PracticeArea, SampleMatter } from "./types";

export type Matter = {
  id: string;
  briefId?: string;
  title: string;
  category: PracticeArea;
  kind: "paid" | "probono";
  status: "open" | "closed";
  clientId?: string;
  partnerId?: string;
  openedOn: string;
  closedOn?: string;
  hours: number;
  next?: Booking; // next upcoming appointment
  toSchedule: number;
  demo?: boolean;
};

export function buildMatters(
  briefs: Brief[],
  bookings: Booking[],
  hours: HourEntry[],
  samples: SampleMatter[],
  updates: Record<string, { status: "closed"; closedOn: string }>,
): Matter[] {
  const sumFor = (f: (h: HourEntry) => boolean) => hours.filter(f).reduce((a, h) => a + h.hours, 0);
  const fromBriefs: Matter[] = briefs
    .filter((b) => b.status === "accepted")
    .map((b) => {
      const mine = bookings.filter((k) => k.briefId === b.id);
      const next = mine.filter((k) => k.status === "upcoming" && k.date).sort((x, y) => `${x.date}${x.time}`.localeCompare(`${y.date}${y.time}`))[0];
      return {
        id: b.id, briefId: b.id, title: b.title, category: b.category,
        kind: b.acceptedAs === "probono" ? "probono" : "paid",
        status: updates[b.id]?.status ?? "open", closedOn: updates[b.id]?.closedOn,
        clientId: b.clientId, partnerId: b.partnerId, openedOn: b.receivedAt.slice(0, 10),
        hours: sumFor((h) => h.briefId === b.id), next, toSchedule: mine.filter((k) => k.status === "to-schedule").length,
        demo: b.demo,
      };
    });
  const fromSamples: Matter[] = samples.map((m) => ({
    ...m, status: updates[m.id]?.status ?? m.status, closedOn: updates[m.id]?.closedOn ?? m.closedOn,
    hours: sumFor((h) => h.matterId === m.id), toSchedule: 0,
  }));
  return [...fromBriefs, ...fromSamples].sort((a, b) =>
    Number(a.status === "closed") - Number(b.status === "closed") || b.openedOn.localeCompare(a.openedOn));
}
