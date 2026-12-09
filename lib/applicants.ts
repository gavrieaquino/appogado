// Lawyer sign-up and verification for the demo (decision D47). An applicant becomes a lawyer the
// matching rule can see only after an admin checked the roll number against the SC Law List by hand.
// Nothing here reads a plan, tier or price (C2): approval and routing never depend on payment.
import type { Applicant, LanguageCode, Lawyer, PracticeArea } from "./types";
import { lawyerById } from "./data";
import { DEMO_TODAY } from "./demo";

/** Demo roll numbers use the SAMPLE- format so a real one is never typed into the prototype. */
export const ROLL_FORMAT = /^SAMPLE-\d{4}$/;

/** Verified lawyers are checked again one year after the last check. */
export function recheckDue(verifiedOn: string): string {
  const [y, m, d] = verifiedOn.slice(0, 10).split("-");
  return `${Number(y) + 1}-${m}-${d}`;
}

export function applicantToLawyer(a: Applicant, verifiedOn: string): Lawyer {
  return {
    id: a.id,
    firstName: a.firstName,
    surname: a.surname,
    practiceAreas: a.practiceAreas,
    languages: a.languages,
    barangay: a.barangay,
    city: a.city,
    yearsOfPractice: Math.max(0, Number(DEMO_TODAY.slice(0, 4)) - a.yearAdmitted),
    rollNo: a.rollNo,
    rollStatus: "Active",
    verifiedOn,
    availability: "open",
    takesProBono: a.takesProBono,
    acceptsMatched: a.acceptsMatched,
    officeId: "", // no pinned office yet (M16); distance ordering treats it as unknown
  };
}

type VerifyState = { applicants: Applicant[]; verified: Record<string, "approved" | "rejected">; verifyLog: Record<string, { on: string }> };

/** Applicants an admin approved, as lawyers. Only these join the matching rule's list. */
export function approvedLawyers(s: VerifyState): Lawyer[] {
  return s.applicants
    .filter((a) => s.verified[a.id] === "approved")
    .map((a) => applicantToLawyer(a, s.verifyLog[a.id]?.on ?? DEMO_TODAY));
}

/** A sample lawyer, or an applicant approved in this browser. */
export const findLawyer = (id: string, s: VerifyState): Lawyer | undefined =>
  lawyerById(id) ?? approvedLawyers(s).find((l) => l.id === id);

export type JoinForm = {
  firstName: string; surname: string; rollNo: string; ibpChapter: string; yearAdmitted: string;
  practiceAreas: PracticeArea[]; languages: LanguageCode[]; barangay: string;
  takesProBono: boolean; acceptsMatched: boolean; idFile: { name: string; size: number } | null;
  consentCheck: boolean; consentShow: boolean;
};

/** Field → problem. Empty object means the form can be sent. Order is the order of the form. */
export function joinProblems(f: JoinForm): Partial<Record<keyof JoinForm, string>> {
  const p: Partial<Record<keyof JoinForm, string>> = {};
  const year = Number(f.yearAdmitted);
  if (!f.firstName.trim()) p.firstName = "Enter your first name.";
  if (!f.surname.trim()) p.surname = "Enter your surname.";
  if (!ROLL_FORMAT.test(f.rollNo.trim().toUpperCase())) p.rollNo = "Use the demo format SAMPLE- and 4 digits, for example SAMPLE-0420. Do not enter a real roll number.";
  if (!f.ibpChapter.trim()) p.ibpChapter = "Enter your IBP chapter.";
  if (!Number.isInteger(year) || year < 1950 || year > Number(DEMO_TODAY.slice(0, 4))) p.yearAdmitted = "Enter the year you signed the Roll of Attorneys, for example 2015.";
  if (!f.idFile) p.idFile = "Add a photo of your IBP ID.";
  if (!f.practiceAreas.length) p.practiceAreas = "Choose at least one kind of matter you handle.";
  if (!f.languages.length) p.languages = "Choose at least one language you work in.";
  if (!f.barangay) p.barangay = "Choose the barangay of your office.";
  if (!f.consentCheck) p.consentCheck = "We need your permission to check your roll number.";
  if (!f.consentShow) p.consentShow = "We need your permission to show your facts to clients you are matched with.";
  return p;
}

export function toApplicant(f: JoinForm, id: string): Applicant {
  return {
    id,
    firstName: f.firstName.trim(),
    surname: f.surname.trim(),
    rollNo: f.rollNo.trim().toUpperCase(),
    ibpChapter: f.ibpChapter.trim(),
    yearAdmitted: Number(f.yearAdmitted),
    practiceAreas: f.practiceAreas,
    languages: f.languages,
    barangay: f.barangay,
    city: "Quezon City",
    takesProBono: f.takesProBono,
    acceptsMatched: f.acceptsMatched,
    idFile: f.idFile!,
    submittedOn: DEMO_TODAY,
  };
}
