import { describe, expect, it } from "vitest";
import { approvedLawyers, applicantToLawyer, findLawyer, joinProblems, recheckDue, toApplicant, type JoinForm } from "./applicants";
import { eligible, route } from "./match";
import { lawyers, officeById, routingLoad } from "./data";
import type { Applicant, Lawyer } from "./types";

const officeOf = (l: Lawyer) => officeById(l.officeId);
const form: JoinForm = {
  firstName: "Ana", surname: "Reyes", rollNo: "sample-0420", ibpChapter: "Quezon City", yearAdmitted: "2015",
  practiceAreas: ["business"], languages: ["fil", "ilo"], barangay: "Fairview", takesProBono: true, acceptsMatched: true,
  idFile: { name: "id.jpg", size: 120_000 }, consentCheck: true, consentShow: true,
};
const a: Applicant = toApplicant(form, "a1");
const brief = { id: "t9", category: "business" as const, language: "fil" as const, city: "Quezon City" };
// Sample lawyers who could not receive this brief, so the test shows the applicant's own eligibility.
const others = lawyers.filter((l) => !eligible(l, brief));

describe("lawyer sign-up and verification (D47)", () => {
  it("accepts a complete form and normalises the roll number", () => {
    expect(joinProblems(form)).toEqual({});
    expect(a.rollNo).toBe("SAMPLE-0420");
    expect(a.city).toBe("Quezon City");
  });

  it("refuses a real-looking roll number and missing consent, in form order", () => {
    const p = joinProblems({ ...form, rollNo: "12345", consentShow: false, idFile: null });
    expect(Object.keys(p)).toEqual(["rollNo", "idFile", "consentShow"]);
  });

  it("re-check falls due one year after the last check", () => {
    expect(recheckDue("2026-11-25")).toBe("2027-11-25");
  });

  it("a pending or rejected applicant receives no briefs", () => {
    for (const v of [{}, { a1: "rejected" }] as Record<string, "approved" | "rejected">[]) {
      const joined = approvedLawyers({ applicants: [a], verified: v, verifyLog: {} });
      expect(joined).toEqual([]);
      expect(route({ brief, lawyers: [...others, ...joined], load: routingLoad, officeOf })).not.toContain("a1");
    }
  });

  it("an approved applicant is routed by the same rule as every sample lawyer", () => {
    const joined = approvedLawyers({ applicants: [a], verified: { a1: "approved" }, verifyLog: { a1: { on: "2026-11-25" } } });
    expect(joined).toHaveLength(1);
    expect(joined[0].verifiedOn).toBe("2026-11-25");
    const to = route({ brief, lawyers: [...others, ...joined], load: routingLoad, officeOf });
    expect(to).toEqual(["a1"]);
    // With every sample lawyer in the list, the applicant is ordered by the same load, distance and rotation steps.
    expect(route({ brief, lawyers: [...lawyers, ...joined], load: routingLoad, officeOf }).length).toBeLessThanOrEqual(3);
    // Opting out removes them, exactly as for a sample lawyer.
    const out = approvedLawyers({ applicants: [{ ...a, acceptsMatched: false }], verified: { a1: "approved" }, verifyLog: {} });
    expect(route({ brief, lawyers: [...others, ...out], load: routingLoad, officeOf })).not.toContain("a1");
  });

  it("the lawyer made from an applicant carries public facts only, never a plan or price", () => {
    const l = applicantToLawyer(a, "2026-11-25");
    for (const k of Object.keys(l)) expect(["plan", "tier", "price", "account", "billing"]).not.toContain(k);
    expect(Object.keys(l).sort()).toEqual(Object.keys(lawyers[0]).sort());
  });

  it("finds sample lawyers and approved applicants", () => {
    const s = { applicants: [a], verified: { a1: "approved" as const }, verifyLog: {} };
    expect(findLawyer(lawyers[0].id, s)?.id).toBe(lawyers[0].id);
    expect(findLawyer("a1", s)?.surname).toBe("Reyes");
    expect(findLawyer("a1", { ...s, verified: {} })).toBeUndefined();
  });
});
