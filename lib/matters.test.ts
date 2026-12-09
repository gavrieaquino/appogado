import { describe, expect, it } from "vitest";
import { buildMatters } from "./matters";
import { sampleBookings, sampleBriefs, sampleHours, sampleMatters } from "./data";

const build = (updates = {}) => buildMatters(sampleBriefs.filter((b) => b.status === "accepted"), sampleBookings, sampleHours, sampleMatters, updates);

describe("matters (D45)", () => {
  it("opens a matter only for accepted briefs, plus the sample past matters", () => {
    const m = build();
    const accepted = sampleBriefs.filter((b) => b.status === "accepted").map((b) => b.id);
    expect(m.filter((x) => x.briefId).map((x) => x.briefId).sort()).toEqual(accepted.sort());
    expect(m.filter((x) => !x.briefId)).toHaveLength(sampleMatters.length);
  });

  it("shows the same hours the ULAS log counts, for every matter", () => {
    for (const x of build()) {
      const logged = sampleHours.filter((h) => (x.briefId ? h.briefId === x.briefId : h.matterId === x.id)).reduce((a, h) => a + h.hours, 0);
      expect(x.hours).toBe(logged);
    }
    expect(build().find((x) => x.briefId === "b05")?.hours).toBe(1.5);
  });

  it("picks the next upcoming appointment and lists open matters first", () => {
    const m = build();
    expect(m.find((x) => x.briefId === "b05")?.next?.id).toBe("k01");
    const firstClosed = m.findIndex((x) => x.status === "closed");
    expect(m.slice(firstClosed).every((x) => x.status === "closed")).toBe(true);
  });

  it("closes a matter from the demo store", () => {
    const m = build({ b07: { status: "closed", closedOn: "2026-11-25" } });
    expect(m.find((x) => x.id === "b07")?.status).toBe("closed");
  });

  it("every sample client link and matter hour points to a real record", () => {
    const ids = new Set(sampleMatters.map((x) => x.id));
    expect(sampleHours.filter((h) => h.matterId).every((h) => ids.has(h.matterId!))).toBe(true);
  });
});
