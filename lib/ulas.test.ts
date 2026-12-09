import { describe, expect, it } from "vitest";
import { daysLeft, exemptionReason, firmSummary, periodBounds, personalLine, portalRows, summarize, ULAS_CONFIG } from "./ulas";
import { toCsv } from "./csv";
import { sampleHours } from "./data";
import type { HourEntry } from "./types";

const today = new Date("2026-11-25T12:00:00Z");
const h = (date: string, hours: number): HourEntry => ({ id: date, date, matter: "m", hours, kind: "service" });

describe("period", () => {
  it("runs 36 months from 1 Jan 2025 to 31 Dec 2027", () => {
    expect(periodBounds(today)).toMatchObject({ start: "2025-01-01", end: "2027-12-31" });
  });
  it("rolls into the next period after the end", () => {
    expect(periodBounds(new Date("2028-01-02T12:00:00Z")).start).toBe("2028-01-01");
  });
  it("counts days left to the last day", () => {
    expect(daysLeft(today, "2027-12-31")).toBe(401);
  });
});

describe("summary", () => {
  it("matches the sample solo lawyer: 22 of 60 logged, 8 more of their own service needed (H1)", () => {
    const s = summarize(sampleHours, today);
    expect(s.mode).toBe("solo");
    expect(s.rendered).toBe(22);
    expect(s.logged).toBe(22);
    expect(s.remaining).toBe(38);
    expect(s.personalMinimum).toBe(30);
    expect(s.personalMet).toBe(false);
    expect(s.personalRemaining).toBe(8);
    expect(personalLine(s)).toBe("8 more hours must be your own service (30-hour minimum for a lawyer outside a registered organization).");
  });
  it("misses the early-completion incentive with 12 hours in 2025", () => {
    expect(summarize(sampleHours, today).incentive).toMatchObject({ by: "2025-12-31", renderedBy: 12, earned: false, open: false });
  });
  it("earns the incentive with 24 hours in the first year: minimum 24, fund cap 36", () => {
    const s = summarize([h("2025-03-01", 12), h("2025-11-30", 12)], today);
    expect(s.incentive?.earned).toBe(true);
    expect(s.personalMinimum).toBe(24);
    expect(s.personalMet).toBe(true);
    expect(s.fundCapHours).toBe(36);
  });
  it("uses the 15-hour minimum for a member of a registered organization", () => {
    const s = summarize(sampleHours, today, { mode: "org" });
    expect(s.personalMinimum).toBe(15);
    expect(s.personalMetOn).toBe("2026-01-17");
    expect(s.incentive).toBeNull();
  });
  it("dates the report 31 Jan 2028 and prices the shortfall", () => {
    const s = summarize(sampleHours, today);
    expect(s.reportDue).toBe("2028-01-31");
    expect(s.fineIfShort).toEqual({ min: 38_000, max: 57_000 });
  });
  it("ignores hours outside the period", () => {
    expect(summarize([h("2024-12-31", 10), h("2025-01-01", 2)], today).rendered).toBe(2);
  });
  it("caps fund payments at the configured share of 60 hours", () => {
    const s = summarize([], today, { fundPaymentPesos: 1_000_000 });
    expect(s.contributedHours).toBe(60 * ULAS_CONFIG.contributionCapShare.value);
  });
  it("never logs more than 60 hours toward the requirement", () => {
    expect(summarize([h("2025-02-01", 75)], today).logged).toBe(60);
  });
  it("requires nothing from an exempt lawyer", () => {
    expect(summarize([], today, { exemption: { age: 61 } })).toMatchObject({ required: 0, personalMinimum: 0, exempt: "Aged 60 or older" });
  });
});

describe("exemptions", () => {
  it("covers years of practice and new admission", () => {
    expect(exemptionReason({ yearsOfPractice: 35 }, "2025-01-01")).toMatch(/35/);
    expect(exemptionReason({ admittedOn: "2025-06-01" }, "2025-01-01")).toMatch(/Admitted/);
    expect(exemptionReason({ age: 45, yearsOfPractice: 10 }, "2025-01-01")).toBeNull();
  });
});

describe("firm", () => {
  it("pools 60 hours per covered lawyer and lists who is behind", () => {
    const f = firmSummary([{ name: "A", serviceHours: 20 }, { name: "B", serviceHours: 9 }, { name: "C", serviceHours: 0, exempt: "Aged 60 or older" }]);
    expect(f.required).toBe(120);
    expect(f.rendered).toBe(29);
    expect(f.behind.map((m) => m.name)).toEqual(["B"]);
  });
});

describe("portal export (H4)", () => {
  it("has one row per activity in the period and escapes formula-like cells", () => {
    const entries = [...sampleHours, { id: "x", date: "2026-11-20", matter: "=HYPERLINK(1)", hours: 1, kind: "service" as const }];
    const rows = portalRows(entries, summarize(entries, today), { name: "Sample", rollNo: "SAMPLE-1" });
    const body = rows.slice(4);
    expect(body).toHaveLength(entries.length);
    expect(toCsv(rows)).toContain("'=HYPERLINK(1)");
  });
});
