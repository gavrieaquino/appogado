"use client";
// Facilitator console for test sessions (grill H9–H11, H17; experiments E2 and E3). Starts a
// session for a participant code (never a name) and a fictional scenario card, resets the demo so
// each participant starts clean, and exports the step log as CSV. The log holds step names,
// timings, numbers and yes/no answers only.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { clearLog, endSession, logRows, PARTICIPANT_RE, startSession, summarizeSessions, testMetrics, useTestLog } from "@/lib/testlog";
import { clientScenarios, lawyerScenarios, scenarioById } from "@/lib/scenarios";
import { resetDemo, writeLang } from "@/lib/store";
import { downloadCsv } from "@/lib/csv";
import { DEMO_TODAY } from "@/lib/demo";
import { Answer, Honest } from "@/components/Honest";
import s from "./test.module.css";

const pct = (n: number | null) => (n === null ? "no data" : `${n}%`);
const secs = (n: number | null) => (n === null ? "no data" : n >= 90 ? `${Math.round(n / 6) / 10} min` : `${Math.round(n)} s`);

export default function TestConsole() {
  const router = useRouter();
  const log = useTestLog();
  const [kind, setKind] = useState<"client" | "lawyer">("client");
  const [code, setCode] = useState("");
  const [scenario, setScenario] = useState(clientScenarios[0].id);
  const [lang, setLang] = useState<"en" | "fil">("en");
  const [err, setErr] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const sessions = summarizeSessions(log.events);
  const m = testMetrics(log.events);
  const list = kind === "client" ? clientScenarios : lawyerScenarios;

  const start = (e: React.FormEvent) => {
    e.preventDefault();
    const p = code.trim().toUpperCase();
    if (!PARTICIPANT_RE.test(p) || (kind === "client") !== p.startsWith("P")) { setErr(true); document.getElementById("pcode")?.focus(); return; }
    resetDemo();
    if (kind === "client") writeLang(lang);
    startSession({ participant: p, kind, scenario });
    router.push(kind === "client" ? "/" : "/app/inbox/");
  };

  return (
    <div className="page-in">
      <Answer kicker="Admin · test sessions">
        {sessions.length} {sessions.length === 1 ? "session" : "sessions"} on this device. Client completion {pct(m.clientCompletedPct)}; briefs decidable from the page {pct(m.couldDecidePct)}.
      </Answer>
      <Honest>
        <p>For moderated tests with the fictional scenario cards, so nobody types a real problem (CLAUDE.md data gate). The log records step names, times, numbers and yes/no answers. It never records typed text, names or contact details. It stays on this device until you download it. Read the consent note in <code>docs/validation/consent-note.md</code> to each participant first.</p>
      </Honest>

      {log.active ? (
        <section className="panel">
          <h2 className={s.h2}>Session running: {log.active.participant}</h2>
          <p className="small">{scenarioById(log.active.scenario)?.title.en}. The participant sees a yellow bar with their card on every page.</p>
          <div className="btn-row">
            <button className="btn btn-primary" onClick={() => router.push(log.active!.kind === "client" ? "/" : "/app/inbox/")}>Back to the session</button>
            <button className="btn" onClick={() => endSession()}>End session</button>
          </div>
        </section>
      ) : (
        <form className="panel" onSubmit={start} noValidate>
          <h2 className={s.h2}>Start a session</h2>
          <fieldset className={s.set}>
            <legend>Who is testing</legend>
            {([["client", "A first-time client (experiment E3)"], ["lawyer", "A lawyer (experiment E2)"]] as const).map(([v, l]) => (
              <label key={v} className={s.opt}><input type="radio" name="kind" checked={kind === v} onChange={() => { setKind(v); setScenario((v === "client" ? clientScenarios : lawyerScenarios)[0].id); setErr(false); }} /> {l}</label>
            ))}
          </fieldset>
          <div className={s.row}>
            <div className="field">
              <label htmlFor="pcode">Participant code</label>
              <p className="hint" id="pcode-hint">{kind === "client" ? "P01 to P99" : "L01 to L99"}. Never a name. Keep the code-to-person list on paper, not here.</p>
              <input id="pcode" className="input" value={code} onChange={(e) => { setCode(e.target.value); setErr(false); }} aria-invalid={err || undefined} aria-describedby={err ? "pcode-hint pcode-err" : "pcode-hint"} autoComplete="off" />
              {err && <p className="error" role="alert" id="pcode-err">Use a code like {kind === "client" ? "P03" : "L03"}.</p>}
            </div>
            <div className="field">
              <label htmlFor="scen">Scenario card</label>
              <select id="scen" className="select" value={scenario} onChange={(e) => setScenario(e.target.value)}>
                {list.map((sc) => <option key={sc.id} value={sc.id}>{sc.title.en}</option>)}
              </select>
            </div>
            {kind === "client" && (
              <div className="field">
                <label htmlFor="slang">Language</label>
                <select id="slang" className="select" value={lang} onChange={(e) => setLang(e.target.value as "en" | "fil")}>
                  <option value="en">English</option><option value="fil">Filipino</option>
                </select>
              </div>
            )}
          </div>
          <p className="small">{scenarioById(scenario)?.card.en}</p>
          <button className="btn btn-primary" type="submit">Reset the demo and start</button>
        </form>
      )}

      <section className={s.section}>
        <h2 className={s.h2}>Results against the pass marks</h2>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th scope="col">Experiment</th><th scope="col">Measure</th><th scope="col">Now</th><th scope="col">Pass mark (fixed before testing)</th></tr></thead>
            <tbody>
              <tr><td>E3 intake</td><td>Client sessions that sent a brief</td><td>{pct(m.clientCompletedPct)} of {m.clientSessions}</td><td>At least 80%</td></tr>
              <tr><td>E3 intake</td><td>Median time to send</td><td>{secs(m.clientMedianSeconds)}</td><td>Recorded, no mark</td></tr>
              <tr><td>E2 brief</td><td>Briefs decidable from the page</td><td>{pct(m.couldDecidePct)} of {m.briefsJudged}</td><td>At least 70%</td></tr>
              <tr><td>E2 brief</td><td>Median time to judge a brief</td><td>{secs(m.medianDecisionSeconds)}</td><td>3 minutes or less</td></tr>
              <tr><td>E2 brief</td><td>Planted conflict caught</td><td>{m.plantedConflictCaught} of {m.plantedConflictSeen}</td><td>At least 8 of 10</td></tr>
            </tbody>
          </table>
        </div>
        <p className="hint">E3 also asks each participant to explain the consent screen in their own words. The facilitator scores that on paper.</p>
      </section>

      <section className={s.section}>
        <h2 className={s.h2}>Sessions</h2>
        {sessions.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th scope="col">Participant</th><th scope="col">Scenario</th><th scope="col">Completed</th><th scope="col" className="num">Time</th><th scope="col" className="num">Steps</th></tr></thead>
              <tbody>{sessions.map((x) => (
                <tr key={x.session}><td>{x.participant}</td><td>{scenarioById(x.scenario)?.title.en ?? x.scenario}</td><td>{x.completed ? "Yes" : "No"}</td><td className="num">{secs(x.seconds)}</td><td className="num">{x.steps}</td></tr>
              ))}</tbody>
            </table>
          </div>
        ) : <p className="muted">No sessions yet on this device.</p>}
        <div className="btn-row">
          <button className="btn" onClick={() => downloadCsv(`appogado-test-log-${DEMO_TODAY}.csv`, logRows(log.events))}>Download the step log (CSV)</button>
          {!confirmClear
            ? <button className="btn btn-quiet" onClick={() => setConfirmClear(true)}>Clear the log</button>
            : <><button className="btn btn-danger" onClick={() => { clearLog(); setConfirmClear(false); }}>Yes, delete every session</button><button className="btn" onClick={() => setConfirmClear(false)}>Keep it</button></>}
        </div>
      </section>
    </div>
  );
}
