// Demo wrapper around the matching rule (D42). The rule itself (lib/match.ts) is pure; this file adds
// the two things a one-browser demo needs, both labelled on screen:
// 1. The signed-in sample lawyer receives the brief when they are eligible, so both sides can be shown.
// 2. Replies from the other lawyers are simulated from state (no timers), so screenshots stay stable.
import { eligible, route, ROUTE_SIZE } from "./match";
import { lawyers, ME_ID, me, officeById, placeByName, routingLoad } from "./data";
import type { Brief, Lawyer } from "./types";
import type { DemoState } from "./store";

const officeOf = (l: Lawyer) => officeById(l.officeId);

export type DemoRoute = { to: string[]; meAdded: boolean; meEligible: boolean };

/** `joined`: lawyers an admin verified in this browser (D47). The same rule applies to them as to the sample lawyers. */
export function routeForDemo(brief: Pick<Brief, "id" | "category" | "language" | "city">, nearName?: string, exclude: string[] = [], joined: Lawyer[] = []): DemoRoute {
  const near = placeByName(nearName);
  const ruled = route({ brief, lawyers: [...lawyers, ...joined], load: routingLoad, near, officeOf, exclude });
  const meEligible = eligible(me, brief) && !exclude.includes(ME_ID);
  if (!meEligible || ruled.includes(ME_ID)) return { to: ruled, meAdded: false, meEligible };
  return { to: [ME_ID, ...ruled].slice(0, ROUTE_SIZE), meAdded: true, meEligible };
}

export type Reply = "pending" | "offered" | "passed" | "asked";
export type ReplyRow = { lawyerId: string; reply: Reply; simulated: boolean; acceptedAs?: "paid" | "probono" };

/** How each lawyer the brief went to has replied, as the client sees it. */
export function repliesFor(b: Brief, s: Pick<DemoState, "decisions">): ReplyRow[] {
  const others = (b.routedTo ?? []).filter((id) => id !== ME_ID);
  return (b.routedTo ?? []).map((id) => {
    if (id === ME_ID) {
      const d = s.decisions[b.id]?.status ?? "new";
      const reply: Reply = d === "declined" ? "passed" : d === "more-info" ? "asked" : d === "new" ? "pending" : "offered";
      return { lawyerId: id, reply, simulated: false, acceptedAs: s.decisions[b.id]?.acceptedAs };
    }
    // Simulated: the first other lawyer offers, the second passes, the third has not replied.
    const i = others.indexOf(id) % 3;
    const reply: Reply = i === 0 ? "offered" : i === 1 ? "passed" : "pending";
    return { lawyerId: id, reply, simulated: true, acceptedAs: b.proBonoRequested ? "probono" : "paid" };
  });
}
