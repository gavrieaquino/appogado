// ULAS tracker logic. Every constant comes from docs/ulas-rules.md and is UNCONFIRMED
// until a lawyer checks it against A.M. No. 22-11-01-SC. A confirmed value is a one-line change.
// Wording rule (Advisory 7): the tracker shows hours "logged", never "credited". The ULAS Board decides.
import type { HourEntry } from "./types";

type Rule<T> = { value: T; label: string; source: string; status: "unconfirmed" | "conflict" | "confirmed" };

// Sources are listed in docs/ulas-rules.md. "SC FAQ" is the Supreme Court's ULAS FAQ for lawyers
// (as of 31 May 2025), read through search summaries only: the SC site refuses this environment.
export const ULAS_CONFIG = {
  minimumHours: { value: 60, label: "Hours required per period", source: "SC FAQ; news reports agree", status: "unconfirmed" } as Rule<number>,
  periodMonths: { value: 36, label: "Length of the compliance period, in months", source: "SC FAQ; news reports agree", status: "unconfirmed" } as Rule<number>,
  periodStart: { value: "2025-01-01", label: "Start of the first period", source: "SC FAQ (1 Jan 2025 to 31 Dec 2027). The Rules took effect 3 Feb 2025; one firm summary says February.", status: "unconfirmed" } as Rule<string>,
  contributionPerHour: { value: 500, label: "ULAS Fund payment per hour offset, in pesos", source: "SC FAQ; Philippine News Agency", status: "unconfirmed" } as Rule<number>,
  contributionCapShare: { value: 0.5, label: "Share of the 60 hours a lawyer may offset by paying", source: "SC FAQ. 100% for lawyers abroad (not modelled).", status: "unconfirmed" } as Rule<number>,
  soloPersonalMinimum: { value: 30, label: "Hours a lawyer outside a registered organization must give personally", source: "Follows from the 50% cap: 60 hours less 30 paid", status: "unconfirmed" } as Rule<number>,
  orgPersonalMinimum: { value: 15, label: "Hours a member of a registered organization must give personally (cannot be pooled)", source: "SC FAQ; Ocampo & Suralvo summary", status: "unconfirmed" } as Rule<number>,
  incentiveHours: { value: 24, label: "Early-completion incentive: hours given in the first year", source: "SC FAQ", status: "unconfirmed" } as Rule<number>,
  incentiveMonths: { value: 12, label: "Early-completion incentive: months from the start of the period", source: "SC FAQ", status: "unconfirmed" } as Rule<number>,
  incentiveCapShare: { value: 0.6, label: "Early-completion incentive: share that may then be offset by paying", source: "SC FAQ", status: "unconfirmed" } as Rule<number>,
  reportDueDays: { value: 31, label: "Compliance report due, days after the period ends", source: "SC FAQ (due 31 Jan 2028)", status: "unconfirmed" } as Rule<number>,
  fineMin: { value: 1000, label: "Fine per hour short, lowest, in pesos", source: "News reports on the Rules", status: "unconfirmed" } as Rule<number>,
  fineMax: { value: 1500, label: "Fine per hour short, highest, in pesos", source: "News reports on the Rules", status: "unconfirmed" } as Rule<number>,
  exemptAge: { value: 60, label: "Age at which a lawyer is not covered", source: "News reports", status: "unconfirmed" } as Rule<number>,
  exemptYears: { value: 35, label: "Years of practice after which a lawyer is not covered", source: "News reports", status: "unconfirmed" } as Rule<number>,
};

/** How the lawyer renders hours: on their own, or as a member of a registered organization (a firm or group registered with the ULAS Board). */
export type UlasMode = "solo" | "org";

const DAY = 86_400_000;
const atNoon = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`);

/** Last day of the period that contains `today`. */
export function periodBounds(today: Date, start = ULAS_CONFIG.periodStart.value, months = ULAS_CONFIG.periodMonths.value) {
  let s = atNoon(start);
  for (;;) {
    const e = new Date(s);
    e.setUTCMonth(e.getUTCMonth() + months);
    if (today < e) {
      const last = new Date(e.getTime() - DAY);
      return { start: s.toISOString().slice(0, 10), end: last.toISOString().slice(0, 10), nextStart: e };
    }
    s = e;
  }
}

export function daysLeft(today: Date, endIso: string): number {
  const t = atNoon(today.toISOString());
  return Math.max(0, Math.round((atNoon(endIso).getTime() - t.getTime()) / DAY));
}

export type ExemptionInput = { age?: number; yearsOfPractice?: number; admittedOn?: string; excludedOffice?: boolean };

export function exemptionReason(p: ExemptionInput, periodStart: string): string | null {
  if (p.excludedOffice) return "Works in an excluded office";
  if (p.age !== undefined && p.age >= ULAS_CONFIG.exemptAge.value) return `Aged ${ULAS_CONFIG.exemptAge.value} or older`;
  if (p.yearsOfPractice !== undefined && p.yearsOfPractice >= ULAS_CONFIG.exemptYears.value) return `${ULAS_CONFIG.exemptYears.value} or more years of practice`;
  if (p.admittedOn && p.admittedOn >= periodStart) return "Admitted to the Bar during this period";
  return null;
}

export type UlasSummary = {
  mode: UlasMode;
  required: number;
  /** Service hours the lawyer logged this period. */
  rendered: number;
  /** Hours a fund payment would offset (within the cap). */
  contributedHours: number;
  /** Service plus offset, at most 60. "Logged", not "credited": the ULAS Board decides what counts. */
  logged: number;
  remaining: number;
  personalMinimum: number;
  personalMet: boolean;
  personalMetOn: string | null;
  /** Service hours still to give personally (0 when met). */
  personalRemaining: number;
  /** Most hours a fund payment may cover, given the incentive. */
  fundCapHours: number;
  incentive: { hours: number; by: string; renderedBy: number; earned: boolean; open: boolean } | null;
  periodStart: string;
  periodEnd: string;
  reportDue: string;
  daysLeft: number;
  hoursPerMonthNeeded: number;
  /** Fine range if the period ended today with nothing more logged. */
  fineIfShort: { min: number; max: number };
  exempt: string | null;
};

const addDays = (iso: string, n: number) => new Date(atNoon(iso).getTime() + n * DAY).toISOString().slice(0, 10);
const addMonths = (iso: string, n: number) => { const d = atNoon(iso); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 10); };

export function summarize(entries: HourEntry[], today: Date, opts: { fundPaymentPesos?: number; exemption?: ExemptionInput; mode?: UlasMode } = {}): UlasSummary {
  const C = ULAS_CONFIG;
  const mode = opts.mode ?? "solo";
  const { start, end } = periodBounds(today);
  const exempt = exemptionReason(opts.exemption ?? {}, start);
  const required = exempt ? 0 : C.minimumHours.value;
  const inPeriod = entries.filter((e) => e.date >= start && e.date <= end).sort((a, b) => a.date.localeCompare(b.date));
  const rendered = round1(inPeriod.reduce((s, e) => s + e.hours, 0));
  const todayIso = today.toISOString().slice(0, 10);

  // Early-completion incentive (solo lawyers): give 24 h in the first 12 months and up to 60% may be paid.
  let incentive: UlasSummary["incentive"] = null;
  if (mode === "solo") {
    const by = addDays(addMonths(start, C.incentiveMonths.value), -1);
    const renderedBy = round1(inPeriod.filter((e) => e.date <= by).reduce((s, e) => s + e.hours, 0));
    incentive = { hours: C.incentiveHours.value, by, renderedBy, earned: renderedBy >= C.incentiveHours.value, open: todayIso <= by };
  }
  const capShare = incentive?.earned ? C.incentiveCapShare.value : C.contributionCapShare.value;
  const fundCapHours = round1(C.minimumHours.value * capShare);
  const personalMinimum = exempt ? 0
    : mode === "org" ? C.orgPersonalMinimum.value
    : incentive?.earned ? C.incentiveHours.value
    : C.soloPersonalMinimum.value;

  const contributedHours = Math.min(fundCapHours, (opts.fundPaymentPesos ?? 0) / C.contributionPerHour.value);

  let run = 0;
  let personalMetOn: string | null = null;
  for (const e of inPeriod) {
    run += e.hours;
    if (!personalMetOn && personalMinimum > 0 && run >= personalMinimum) personalMetOn = e.date;
  }
  const logged = round1(Math.min(C.minimumHours.value, rendered + contributedHours));
  const remaining = round1(Math.max(0, required - logged));
  const dl = daysLeft(today, end);
  const monthsLeft = Math.max(1, dl / 30.44);
  return {
    mode, required, rendered, contributedHours, logged, remaining,
    personalMinimum,
    personalMet: rendered >= personalMinimum,
    personalMetOn,
    personalRemaining: round1(Math.max(0, personalMinimum - rendered)),
    fundCapHours,
    incentive,
    periodStart: start, periodEnd: end,
    reportDue: addDays(end, C.reportDueDays.value),
    daysLeft: dl,
    hoursPerMonthNeeded: round1(remaining / monthsLeft),
    fineIfShort: { min: remaining * C.fineMin.value, max: remaining * C.fineMax.value },
    exempt,
  };
}

/** Firm pool (a registered organization): 60 × covered lawyers; each covered lawyer still owes 15 hours personally. */
export function firmSummary(members: { name: string; serviceHours: number; exempt?: string }[]) {
  const covered = members.filter((m) => !m.exempt);
  const required = covered.length * ULAS_CONFIG.minimumHours.value;
  const rendered = covered.reduce((s, m) => s + m.serviceHours, 0);
  const behind = covered.filter((m) => m.serviceHours < ULAS_CONFIG.orgPersonalMinimum.value);
  return { required, rendered, covered: covered.length, behind, remaining: Math.max(0, required - rendered) };
}

const round1 = (n: number) => Math.round(n * 10) / 10;

const n1 = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/** Who the personal minimum applies to, in words. */
export function minimumBasis(s: UlasSummary): string {
  if (s.mode === "org") return "for a member of a registered organization";
  if (s.incentive?.earned) return "with the early-completion incentive";
  return "for a lawyer outside a registered organization";
}

/** One sentence on the personal minimum, shared by the tracker, report, chat and pitch page. */
export function personalLine(s: UlasSummary): string {
  if (s.exempt) return `Not covered this period: ${s.exempt.toLowerCase()}.`;
  return s.personalMet
    ? `Your ${s.personalMinimum}-hour personal minimum is met.`
    : `${n1(s.personalRemaining)} more ${s.personalRemaining === 1 ? "hour" : "hours"} must be your own service (${s.personalMinimum}-hour minimum ${minimumBasis(s)}).`;
}

/** Portal-ready rows (H4): one row per activity, for copying into the SC ULAS Portal once hour logging opens there. */
/** What to keep as proof for one entry (D44). Partner-confirmed legal aid is the strongest we can show. */
export function evidenceText(e: Pick<HourEntry, "evidence" | "briefId" | "matterId">): string {
  if (e.evidence === "partner-confirmed") return "Partner's referral confirming the client qualifies; engagement letter, notes";
  if (e.evidence === "attendance") return "Attendance sheet or certificate from the organizer";
  if (e.evidence === "to-check" || e.briefId || e.matterId) return "Proof the client qualifies (still to check); brief, engagement letter, notes";
  return "Attendance sheet or certificate from the organizer";
}

export function portalRows(entries: HourEntry[], s: UlasSummary, lawyer: { name: string; rollNo: string }): unknown[][] {
  const inPeriod = entries.filter((e) => e.date >= s.periodStart && e.date <= s.periodEnd).sort((a, b) => a.date.localeCompare(b.date));
  return [
    ["Prepared for the SC ULAS Portal. Column layout is a guess until the Portal publishes its import format. Prototype, sample data."],
    ["Lawyer", lawyer.name, "Roll no.", lawyer.rollNo, "Period", `${s.periodStart} to ${s.periodEnd}`],
    [],
    ["Date of service", "Activity or matter", "Hours", "APPogado reference", "Evidence to keep"],
    ...inPeriod.map((e) => [e.date, e.matter, e.hours, e.briefId ?? e.matterId ?? e.id, evidenceText(e)]),
  ];
}
