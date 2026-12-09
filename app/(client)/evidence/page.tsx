import Link from "next/link";
import data from "@/data/experiments.json";
import { fmtDate } from "@/lib/demo";
import { Answer, Honest } from "@/components/Honest";
import s from "./evidence.module.css";

export const metadata = { title: "Evidence: what we assume and how we test it · APPogado prototype" };

type Assumption = (typeof data.assumptions)[number];
type Experiment = (typeof data.experiments)[number];

const TYPE: Record<string, string> = { desirability: "Desirability", feasibility: "Feasibility", viability: "Viability" };
const STATUS: Record<string, string> = { planned: "Test Card filed, not run", waiting: "Waiting on the SC Portal", running: "Running", passed: "Passed", failed: "Failed", mixed: "Mixed result" };

// Judges' view of the experiment trail (grill H8). Built from data/experiments.json. Shows the plan
// with pass marks fixed in advance and honest zero counts until tests run. English only (D18).
export default function Page() {
  const { counts, assumptions, experiments, learningCards } = data;
  const run = experiments.filter((e) => e.result !== null).length;
  const weak = (a: Assumption) => a.evidence !== "tested";
  const quad = (imp: string, w: boolean) => assumptions.filter((a) => (imp === "high" ? a.importance === "high" : a.importance !== "high") && weak(a) === w);
  const cell = (list: Assumption[], empty: string) => list.length
    ? <ul className={s.chips}>{list.map((a) => <li key={a.id} title={a.text}><strong>{a.id}</strong> {a.text}</li>)}</ul>
    : <p className={s.empty}>{empty}</p>;
  const tally = (n: number, of: number, label: string) => (
    <div className={s.tally}><p className={s.num}>{n}<span> of {of}</span></p><p className={s.lbl}>{label}</p></div>
  );

  return (
    <div className="page-in" lang="en">
      <Answer kicker={`Evidence · updated ${fmtDate(data._meta.updated)}`}>
        {run} of {experiments.length} experiments run. {assumptions.length} assumptions mapped, {learningCards.length} Learning {learningCards.length === 1 ? "Card" : "Cards"} so far.
      </Answer>
      <Honest>
        <p>We have not tested APPogado with lawyers or clients yet. This page shows what we believe, which beliefs could sink the business, and the tests we will run, with pass marks written down before each test. The pass marks were committed to the project&rsquo;s version history on {fmtDate(data.experiments[0].testCardFiled)}, so any later change to them is visible. It fills in as results arrive. Results are counted and anonymised; no participant data is shown or stored here.</p>
      </Honest>

      <div className={s.tallies}>
        {tally(counts.lawyerInterviews, counts.targets.lawyerInterviews, "lawyer interviews")}
        {tally(counts.clientInterviews, counts.targets.clientInterviews, "client interviews")}
        {tally(counts.lawyerLOIs, counts.targets.lawyerLOIs, "lawyer letters of intent")}
        {tally(counts.partnerLetters, counts.targets.partnerLetters, "partner letters of support")}
      </div>

      <section className={s.section} aria-labelledby="map-h">
        <h2 id="map-h" className={s.h2}>Assumptions map</h2>
        <p className="muted">Top left is where the business is most at risk: important beliefs with little evidence. Those are tested first.</p>
        <div className={s.grid} role="table" aria-label="Assumptions by importance and evidence">
          <div role="row" className={s.gridRow}>
            <span role="columnheader" className={s.corner} />
            <span role="columnheader" className={s.colH}>Little or no evidence</span>
            <span role="columnheader" className={s.colH}>Evidence from our own tests</span>
          </div>
          <div role="row" className={s.gridRow}>
            <span role="rowheader" className={s.rowH}>Critical</span>
            <div role="cell" className={`${s.q} ${s.risk}`}><p className={s.qLabel}>Test first<span className={s.tag}> · critical, little evidence</span></p>{cell(quad("high", true), "None")}</div>
            <div role="cell" className={s.q}><p className={s.tagOnly}>Critical, tested</p>{cell(quad("high", false), "Nothing here until tests run.")}</div>
          </div>
          <div role="row" className={s.gridRow}>
            <span role="rowheader" className={s.rowH}>Less critical</span>
            <div role="cell" className={s.q}><p className={s.tagOnly}>Less critical, little evidence</p>{cell(quad("medium", true), "None")}</div>
            <div role="cell" className={s.q}><p className={s.tagOnly}>Less critical, tested</p>{cell(quad("medium", false), "Nothing here until tests run.")}</div>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th scope="col">ID</th><th scope="col">We believe</th><th scope="col">Type</th><th scope="col">Evidence today</th></tr></thead>
            <tbody>{assumptions.map((a) => (
              <tr key={a.id}><td>{a.id}</td><td>{a.text}</td><td>{TYPE[a.type]}</td><td>{a.evidence === "none" ? "None. " : "Indirect. "}{a.evidenceNote}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </section>

      <section className={s.section} aria-labelledby="seq-h">
        <h2 id="seq-h" className={s.h2}>Experiment sequence</h2>
        <p className="muted">Desirability first, then feasibility, then viability. Letters of intent are asked only of lawyers who already showed the problem.</p>
        <ol className={s.seq}>
          {experiments.map((e: Experiment) => (
            <li key={e.id} className={s.card}>
              <p className={s.cardTop}><strong>{e.id}</strong><span>tests {e.tests.join(", ")}</span><span className={s.pill} data-s={e.status}>{STATUS[e.status] ?? e.status}</span></p>
              <p className={s.method}>{e.method}</p>
              <dl className={s.dl}>
                <div><dt>We measure</dt><dd>{e.measure}</dd></div>
                <div><dt>Pass</dt><dd>{e.pass}</dd></div>
                <div><dt>If it fails</dt><dd>{e.ifFail}</dd></div>
                <div><dt>Result</dt><dd>{e.result ?? "Not run yet."}</dd></div>
              </dl>
            </li>
          ))}
        </ol>
      </section>

      <section className={s.section} aria-labelledby="lc-h">
        <h2 id="lc-h" className={s.h2}>Learning Cards</h2>
        {learningCards.map((l) => (
          <article key={l.id} className={`panel ${s.lc}`}>
            <p className={s.cardTop}><strong>{l.id}</strong><span>{fmtDate(l.date)}</span><span>{l.kind}</span><span>tests {l.tests.join(", ")}</span></p>
            <dl className={s.dl}>
              <div><dt>We observed</dt><dd>{l.observed}</dd></div>
              <div><dt>We learned</dt><dd>{l.learned}</dd></div>
              <div><dt>So we</dt><dd>{l.decision}</dd></div>
              <div><dt>Confidence</dt><dd>{l.confidence}</dd></div>
            </dl>
          </article>
        ))}
      </section>

      <p className={s.foot}><Link href="/for-lawyers/">For lawyers and law firms</Link> · <Link href="/app/ulas/">See the corrected ULAS tracker</Link></p>
    </div>
  );
}
