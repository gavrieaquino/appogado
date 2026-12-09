// The matching rule (decision D42, rules C2 and C9). It decides which lawyers receive a client's
// brief. It reads public lawyer facts and a count of recent briefs only: it never imports account,
// plan, price or tier data, and the compliance script checks that. The client still chooses.
import type { Brief, Lawyer, LatLng } from "./types";
import { distanceKm } from "./geo";

export const ROUTE_SIZE = 3;

/** Load bands: lawyers who received 0–1, 2–3 or 4+ matched briefs in the last 7 days. */
export const loadBand = (n: number) => (n <= 1 ? 0 : n <= 3 ? 1 : 2);

/** Stable hash of a string, used to rotate the order between lawyers in the same band. */
export function hashOf(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Why a lawyer can receive this brief: every condition is a public fact or the lawyer's own choice. */
export function eligible(l: Lawyer, b: Pick<Brief, "category" | "language" | "city">): boolean {
  return l.acceptsMatched
    && l.availability !== "closed"
    && l.practiceAreas.includes(b.category)
    && l.languages.includes(b.language)
    && l.city === b.city;
}

export type RouteInput = {
  brief: Pick<Brief, "id" | "category" | "language" | "city">;
  lawyers: Lawyer[];
  load: Record<string, number>;
  /** The client's chosen area, if they gave one. Used only to order, never shown to lawyers (D21). */
  near?: LatLng;
  officeOf: (l: Lawyer) => LatLng | undefined;
  hash?: (s: string) => number;
  exclude?: string[]; // lawyers who already received this brief ("send to 3 more")
};

/**
 * Up to ROUTE_SIZE eligible lawyers, ordered by: load band (fewest recent briefs first),
 * then distance from the client's chosen area (1 km steps, if given), then a rotation that
 * depends on the brief, so the same lawyers are not always first.
 */
export function route({ brief, lawyers, load, near, officeOf, hash = hashOf, exclude = [] }: RouteInput): string[] {
  const km = (l: Lawyer) => {
    const o = near && officeOf(l);
    return o && near ? Math.round(distanceKm(near, o)) : 0;
  };
  return lawyers
    .filter((l) => eligible(l, brief) && !exclude.includes(l.id))
    .map((l) => ({ l, band: loadBand(load[l.id] ?? 0), km: km(l), turn: hash(`${brief.id}:${l.id}`) }))
    .sort((a, b) => a.band - b.band || a.km - b.km || a.turn - b.turn)
    .slice(0, ROUTE_SIZE)
    .map((x) => x.l.id);
}
