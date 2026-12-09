"use client";
import Link from "next/link";
import { useState } from "react";
import { useBriefs, useUlas } from "@/lib/useLawyer";
import { minimumBasis, personalLine, portalRows, ULAS_CONFIG, type UlasMode } from "@/lib/ulas";
import { DEMO_TODAY, fmtDate, fmtHours, fmtNum, peso } from "@/lib/demo";
import { evidenceFor, logHours } from "@/lib/actions";
import { useDemo } from "@/lib/store";
import { downloadCsv } from "@/lib/csv";
import { fullName, me } from "@/lib/data";
import { Answer, Honest } from "@/components/Honest";
import UlasMeter from "@/components/UlasMeter";
import Term from "@/components/Term";
import { reportRows } from "./reportRows";
import s from "./ulas.module.css";

export default function Ulas() {
  const { hours, sum, setMode } = useUlas();
  const briefs = useBriefs();
  const [demo] = useDemo();
  const proBonoMatters = briefs.filter((b) => b.status === "accepted" && b.acceptedAs === "probono");
  const [form, setForm] = useState({ date: DEMO_TODAY, matter: proBonoMatters[0]?.id ?? "other", other: "", hours: "1" });
  const [pesos, setPesos] = useState("");
  const [logged, setLogged] = useState<string | null>(null);

  const cap = sum.fundCapHours;
  const offset = Math.min(cap, (Number(pesos) || 0) / ULAS_CONFIG.contributionPerHour.value);
  const matterTitle = (id: string) => briefs.find((b) => b.id === id)?.title;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const h = Number(form.hours);
    if (!(h > 0)) return;
    const title = form.matter === "other" ? form.other.trim() || "Other legal aid activity" : matterTitle(form.matter) ?? "Pro bono matter";
    logHours({ date: form.date, matter: title, briefId: form.matter === "other" ? undefined : form.matter, hours: h, evidence: form.matter === "other" ? "attendance" : evidenceFor(form.matter, demo.sent) });
    setLogged(`${fmtHours(h)} logged for ${title}.`);
  };

  return (
    <div className="page-in">
      <Answer kicker={`Compliance period ${fmtDate(sum.periodStart)} to ${fmtDate(sum.periodEnd)} · ${fullName(me)}`}>
        {fmtNum(sum.logged)} of {sum.required} hours logged. {personalLine(sum)} {sum.daysLeft} days left.
      </Answer>
      <Honest>
        <p>Based on <Term def="Rules on Unified Legal Aid Service: Supreme Court rules that require most lawyers to give 60 hours of free legal aid every 36 months.">ULAS</Term> rules read from the Supreme Court FAQ and news reports through search summaries. A lawyer has not confirmed them. These are hours you logged; the ULAS Board decides which ones count. Hours qualify only for actual legal aid to a qualified beneficiary (Advisory 7); keep the proof. <a href="#how">See how we count</a>.</p>
      </Honest>

      <fieldset className={s.mode}>
        <legend>How you give ULAS hours</legend>
        {([["solo", "On my own", `You must give ${ULAS_CONFIG.soloPersonalMinimum.value} hours yourself (${ULAS_CONFIG.incentiveHours.value} with the early-completion incentive). The rest may be paid to the ULAS Fund.`],
           ["org", "Through a registered organization", `A firm or legal aid group registered with the ULAS Board. You give ${ULAS_CONFIG.orgPersonalMinimum.value} hours yourself; the organization may pool the rest.`]] as [UlasMode, string, string][]).map(([v, label, help]) => (
          <label key={v} className={s.modeOpt}>
            <input type="radio" name="ulasMode" value={v} checked={sum.mode === v} onChange={() => setMode(v)} />
            <span><strong>{label}</strong><span className={s.modeHelp}>{help}</span></span>
          </label>
        ))}
      </fieldset>

      <UlasMeter value={sum.logged} max={sum.required || 60} marker={sum.personalMinimum || undefined} markerLabel={`${sum.personalMinimum}-hour personal minimum`} label="ULAS hours logged this period" />

      <div className={s.stats}>
        <div className={s.stat}><p className={s.statNum}>{fmtNum(sum.remaining)}</p><p className={s.statLbl}>hours still needed</p></div>
        <div className={s.stat}><p className={s.statNum}>{fmtNum(sum.hoursPerMonthNeeded)}</p><p className={s.statLbl}>hours a month to finish by {fmtDate(sum.periodEnd)}</p></div>
        <div className={s.stat}><p className={s.statNum}>{fmtNum(sum.personalRemaining)}</p><p className={s.statLbl}>of them must be your own service</p></div>
        <div className={s.stat}><p className={s.statNum}>{fmtDate(sum.reportDue)}</p><p className={s.statLbl}>compliance report due</p></div>
        <div className={s.stat}><p className={s.statNum}>{sum.remaining > 0 ? `${peso(sum.fineIfShort.min)} to ${peso(sum.fineIfShort.max)}` : peso(0)}</p><p className={s.statLbl}>fine if the period ended today, at the reported <Term def={`${peso(ULAS_CONFIG.fineMin.value)} to ${peso(ULAS_CONFIG.fineMax.value)} for each hour short (two to three times the fund payment), per news reports of Sec. 25 of the Rules. Unconfirmed.`}>rate</Term></p></div>
      </div>

      <div className={s.cols}>
        <section className="panel">
          <h2 className={s.h2}>Log pro bono hours</h2>
          <form onSubmit={submit}>
            <div className="field">
              <label htmlFor="matter">Matter</label>
              <select id="matter" className="select" value={form.matter} onChange={(e) => setForm({ ...form, matter: e.target.value })}>
                {proBonoMatters.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
                <option value="other">Other legal aid activity</option>
              </select>
            </div>
            {form.matter === "other" && (
              <div className="field">
                <label htmlFor="other">What did you do?</label>
                <input id="other" className="input" value={form.other} onChange={(e) => setForm({ ...form, other: e.target.value })} placeholder="For example: barangay legal aid day" />
              </div>
            )}
            <div className={s.two}>
              <div className="field"><label htmlFor="date">Date</label><input id="date" type="date" className="input" max={DEMO_TODAY} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
              <div className="field"><label htmlFor="hours">Hours</label><input id="hours" type="number" min="0.5" max="12" step="0.5" className="input" value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} /></div>
            </div>
            <button className="btn btn-primary" type="submit">Log hours</button>
            {logged && <p className={s.ok} role="status">{logged}</p>}
          </form>
        </section>

        <section className="panel">
          <h2 className={s.h2}>Milestones</h2>
          <ul className={s.miles}>
            {sum.incentive && (
              <li data-done={sum.incentive.earned || undefined}><strong>Early-completion incentive: {sum.incentive.hours} hours by {fmtDate(sum.incentive.by)}</strong><span>{sum.incentive.earned
                ? `Earned. Your personal minimum is ${sum.incentive.hours} hours and up to ${sum.fundCapHours} hours may be paid.`
                : sum.incentive.open
                  ? `${fmtNum(sum.incentive.hours - sum.incentive.renderedBy)} hours to go. Earning it lowers your personal minimum to ${sum.incentive.hours} hours.`
                  : `Probably missed: ${fmtNum(sum.incentive.renderedBy)} hours by then, so we use the ${sum.personalMinimum}-hour minimum. ULAS Advisory 5 (2026) extends the deadline to claim the incentive in the first period; whether later hours count toward it is unconfirmed.`}</span></li>
            )}
            <li data-done={(sum.personalMet && sum.personalMinimum > 0) || undefined}><strong>{sum.personalMinimum}-hour personal minimum</strong><span>{sum.personalMet ? `Met on ${fmtDate(sum.personalMetOn ?? sum.periodStart)}` : `Not met. These hours cannot come from ${sum.mode === "org" ? "your organization's pool" : "anyone else"} or a fund payment (minimum ${minimumBasis(sum)}).`}</span></li>
            <li data-done={sum.remaining === 0 || undefined}><strong>All 60 hours</strong><span>{sum.remaining === 0 ? "Complete" : `${fmtNum(sum.remaining)} hours to go`}</span></li>
            <li><strong>Period ends</strong><span>{fmtDate(sum.periodEnd)}, in {sum.daysLeft} days. Report due {fmtDate(sum.reportDue)}.</span></li>
          </ul>
          <div className="btn-row">
            <Link className="btn" href="/app/ulas/report/">Compliance report</Link>
            <button className="btn" onClick={() => downloadCsv(`ulas-hours-${DEMO_TODAY}.csv`, reportRows(hours, sum))}>Download CSV</button>
          </div>
        </section>
      </div>

      <section className={s.section}>
        <h2 className={s.h2}>Hour log</h2>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th scope="col">Date</th><th scope="col">Matter or activity</th><th scope="col" className="num">Hours</th><th scope="col">Source</th></tr></thead>
            <tbody>
              {hours.map((h) => (
                <tr key={h.id}><td>{fmtDate(h.date)}</td><td>{h.matter}</td><td className="num">{fmtNum(h.hours)}</td><td>{h.demo ? "Logged in this demo" : "Sample"}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={`panel ${s.section}`}>
        <h2 className={s.h2}>Paying into the ULAS Fund instead</h2>
        <p className="small">Some hours may be covered by a payment to the ULAS Fund. Sources found so far say {peso(ULAS_CONFIG.contributionPerHour.value)} per hour, for up to {cap} hours ({Math.round((cap / ULAS_CONFIG.minimumHours.value) * 100)}% of 60{sum.incentive?.earned ? ", raised by the early-completion incentive" : ""}).</p>
        <div className="field" style={{ maxWidth: 280 }}>
          <label htmlFor="pesos">Amount in pesos</label>
          <input id="pesos" type="number" min="0" step="500" className="input" value={pesos} onChange={(e) => setPesos(e.target.value)} />
        </div>
        <p className="small" aria-live="polite">{pesos ? `This would cover ${fmtNum(offset)} hours${offset === cap ? " (the cap)" : ""}. Your ${sum.personalMinimum} personal hours still have to be your own service.` : "Enter an amount to see how many hours it would cover. Nothing is paid here."}</p>
      </section>

      <section id="portal" className={`panel ${s.section}`} aria-labelledby="portal-h">
        <h2 id="portal-h" className={s.h2}>The Supreme Court&rsquo;s ULAS Portal</h2>
        <p className="small">The Supreme Court runs the official ULAS Portal. That is where compliance is reported; APPogado files nothing with the Court. What has been reported so far, not yet checked at the source:</p>
        <ul className={`small ${s.portal}`}>
          <li><strong>Phase 1, registration:</strong> reported live since 3 March 2026.</li>
          <li><strong>Phase 2, hour logging and reports:</strong> not seen live when this was last checked (9 Dec 2026, a real date, not the demo date). ULAS Advisory 5 (reported) gives 60 working days after it opens to enter the first period&rsquo;s hours.</li>
        </ul>
        <p className="small">What APPogado does meanwhile: keeps your log and evidence notes as you go, so the Portal entry is a copy job, not a search through old files. The download below has one row per activity, ready to copy.</p>
        <button className="btn" onClick={() => downloadCsv(`ulas-portal-${DEMO_TODAY}.csv`, portalRows(hours, sum, { name: fullName(me), rollNo: me.rollNo }))}>Download for the Portal (CSV)</button>
      </section>

      <section id="how" className={s.section}>
        <h2 className={s.h2}>How we count</h2>
        <p className="small">Every rule below comes from secondary sources (law-firm summaries and news reports). Most come from the Supreme Court&rsquo;s ULAS FAQ, which this team could only read through search summaries. A lawyer must check each one against A.M. No. 22-11-01-SC and the ULAS Manual before this tracker is used for real.</p>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th scope="col">Rule</th><th scope="col">Value used</th><th scope="col">Status</th><th scope="col">Where it comes from</th></tr></thead>
            <tbody>
              {Object.entries(ULAS_CONFIG).map(([k, r]) => (
                <tr key={k}>
                  <td>{r.label}</td>
                  <td>{typeof r.value === "number" && r.value < 1 ? `${r.value * 100}%` : String(r.value)}</td>
                  <td><span className={r.status === "conflict" ? s.conflict : s.unconf}>{r.status === "conflict" ? "Sources conflict" : "Unconfirmed"}</span></td>
                  <td>{r.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
