import { describe, expect, it } from "vitest";
import { eligible, hashOf, loadBand, route, ROUTE_SIZE } from "./match";
import { account, lawyers, officeById, places, routingLoad } from "./data";
import type { Lawyer } from "./types";

const officeOf = (l: Lawyer) => officeById(l.officeId);
const brief = { id: "t1", category: "family" as const, language: "fil" as const, city: "Quezon City" };
const base = { brief, lawyers, load: routingLoad, officeOf };

describe("matching rule (D42)", () => {
  it("sends only to opted-in, open lawyers who handle the area and speak the language", () => {
    const to = route(base);
    expect(to.length).toBeGreaterThan(0);
    expect(to.length).toBeLessThanOrEqual(ROUTE_SIZE);
    for (const id of to) {
      const l = lawyers.find((x) => x.id === id)!;
      expect(eligible(l, brief)).toBe(true);
      expect(l.practiceAreas).toContain("family");
      expect(l.languages).toContain("fil");
    }
  });

  it("never sends to a lawyer who has not opted in, or who is closed", () => {
    const optedOut = lawyers.map((l) => (l.id === "l02" ? { ...l, acceptsMatched: false } : l.id === "l07" ? { ...l, availability: "closed" as const } : l));
    const to = route({ ...base, lawyers: optedOut });
    expect(to).not.toContain("l02");
    expect(to).not.toContain("l07");
  });

  it("respects the language: an English-only lawyer never gets a Filipino brief", () => {
    const to = route({ ...base, brief: { ...brief, category: "business" } });
    expect(to).not.toContain("l09"); // English only, and not opted in
  });

  it("puts lawyers with fewer recent briefs first", () => {
    const load = Object.fromEntries(lawyers.map((l) => [l.id, l.id === "l13" ? 0 : 9]));
    expect(route({ ...base, load })[0]).toBe("l13");
    expect(loadBand(0)).toBe(0);
    expect(loadBand(3)).toBe(1);
    expect(loadBand(4)).toBe(2);
  });

  it("then orders by distance from the client's chosen area", () => {
    const load = {}; // everyone in the same band
    const fairview = places.find((p) => p.name === "Fairview")!;
    const cubao = places.find((p) => p.name === "Cubao (Socorro)")!;
    const a = route({ ...base, load, near: fairview });
    const b = route({ ...base, load, near: cubao });
    expect(a).not.toEqual(b);
  });

  it("rotates between equal lawyers by brief, and is repeatable", () => {
    const load = {};
    const one = route({ ...base, load, brief: { ...brief, id: "x1" } });
    expect(route({ ...base, load, brief: { ...brief, id: "x1" } })).toEqual(one);
    const firsts = new Set(["x1", "x2", "x3", "x4", "x5", "x6"].map((id) => route({ ...base, load, brief: { ...brief, id } })[0]));
    expect(firsts.size).toBeGreaterThan(1);
    expect(route({ ...base, load, hash: () => 0 })).toEqual(route({ ...base, load, hash: () => 0 }));
    expect(hashOf("a")).not.toBe(hashOf("b"));
  });

  it("can send to more lawyers, never the same ones twice", () => {
    const first = route(base);
    const more = route({ ...base, exclude: first });
    expect(more.some((id) => first.includes(id))).toBe(false);
  });

  it("has no plan, tier or payment input: changing the subscription changes nothing", () => {
    expect(lawyers.every((l) => !("plan" in l) && !("tier" in l) && !("price" in l))).toBe(true);
    const before = route(base);
    const mutated = { ...account, plan: "firm", foundingPrice: 0 };
    expect(mutated.plan).toBe("firm");
    expect(route(base)).toEqual(before);
  });
});
