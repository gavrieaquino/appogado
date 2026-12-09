import Link from "next/link";
import { lawyers, sampleBriefs, sampleHours } from "@/lib/data";
import { personalLine, summarize } from "@/lib/ulas";
import { demoToday, fmtNum, peso } from "@/lib/demo";
import { account } from "@/lib/data";
import BriefCard from "@/components/BriefCard";
import LawyerCard from "@/components/LawyerCard";
import s from "./lawyers.module.css";

export const metadata = { title: "For lawyers and law firms · APPogado prototype" };

// Lawyer front door: the buyer. English only in the prototype (decision D18).
export default function Page() {
  const sum = summarize(sampleHours, demoToday());
  const brief = sampleBriefs.find((b) => b.id === "b03")!;
  const card = lawyers.find((l) => l.id === "l02")!;
  return (
    <div className="page-in" lang="en">
      <section className={s.hero}>
        <p className={s.kicker}>For lawyers and law firms in the Philippines</p>
        <h1 className={s.title}>Receive briefs that match your practice, run your matters in one place, and keep your ULAS record ready for the Supreme Court&rsquo;s portal.</h1>
        <p className={s.lead}>There is no public directory to pay for. Every verified lawyer who opts in receives matched briefs under the same rule, whether they subscribe or not. The subscription pays for the tools: matters, clients, appointments, ULAS tracking and the firm view. Clients never pay. APPogado never takes a share of your fees.</p>
        <div className="btn-row">
          <Link className="btn btn-primary" href="/for-lawyers/join/">Join as a lawyer</Link>
          <Link className="btn" href="/app/inbox/">Open the lawyer demo</Link>
          <a className="btn" href="#pricing">See pricing</a>
        </div>
      </section>

      <section className={`${s.job} reveal`}>
        <div>
          <p className={s.n}>1 · Matched briefs</p>
          <h2 className={s.h2}>Clients come to you through one neutral rule</h2>
          <p className="muted">A client describes the problem once. The brief goes to up to 3 opted-in lawyers who handle that kind of matter and speak the client&rsquo;s language, spreading work evenly, then by distance. You offer or pass after a conflict check. The client sees the same factual card for every lawyer who offered and chooses one. Nobody can pay to receive more briefs. This is designed around the CPRA rules on advertising and solicitation; a lawyer has not reviewed it yet.</p>
        </div>
        <div className={s.preview}><LawyerCard lawyer={card} lang="en" /></div>
      </section>

      <section className={`${s.job} reveal`}>
        <div>
          <p className={s.n}>2 · Triage in minutes</p>
          <h2 className={s.h2}>Every matter arrives as a one-page brief</h2>
          <p className="muted">Clients describe the problem in English or Filipino. You get the key facts, the kind of matter, how urgent it is, the documents, and the other party&rsquo;s name for your conflict check. Offer to take it as paid or pro bono, ask for more, or pass. Once the client chooses you, check their name for a conflict and the matter opens with its appointments and hours.</p>
        </div>
        <div className={s.preview}><BriefCard brief={brief} headingLevel={3} /></div>
      </section>

      <section className={`${s.job} reveal`}>
        <div>
          <p className={s.n}>3 · Keep your ULAS record</p>
          <h2 className={s.h2}>Your 60 hours, counted as you go</h2>
          <p className="muted">Pro bono matters log their hours when you close each appointment. You see your personal minimum, the days left, and a report ready to print or copy into the Supreme Court&rsquo;s ULAS Portal. Firms see the pool and who is behind. The pro bono pool collects matters that legal aid clinics, barangay desks and IBP desks referred with the client&rsquo;s consent: offer to take one, and the partner confirms.</p>
        </div>
        <div className={`${s.preview} ${s.ulas}`}>
          <p className={s.ulasLine}>{fmtNum(sum.logged)} of {sum.required} hours logged. {personalLine(sum)} {sum.daysLeft} days left.</p>
          <div className={s.bar}><span style={{ width: `${(sum.logged / sum.required) * 100}%` }} /></div>
          <p className="hint">Sample lawyer. ULAS rules in this prototype are not yet confirmed by a lawyer.</p>
        </div>
      </section>

      <section id="pricing" className={`${s.pricing} reveal`}>
        <h2 className={s.h2}>Pricing</h2>
        <div className={s.plans}>
          <div className="panel">
            <h3>Solo practitioner</h3>
            <p className={s.price}>{peso(account.foundingPrice)}<span> a month</span></p>
            <p className="small muted">Founding rate. List price {peso(account.listPrice)} a month.</p>
            <ul className={s.incl}><li>Matters, clients and appointments</li><li>Personal ULAS tracker and report</li><li>Pro bono pool</li><li>Assistant</li></ul>
          </div>
          <div className="panel">
            <h3>Law firm, 2 or more seats</h3>
            <p className={s.price}>{peso(account.firmPlan.foundingPrice)}<span> per seat a month</span></p>
            <p className="small muted">Founding rate. List price {peso(account.firmPlan.listPrice)} per seat a month.</p>
            <ul className={s.incl}><li>Everything in Solo</li><li>Firm ULAS pool</li><li>Seat management</li><li>Compliance reports for every lawyer</li></ul>
          </div>
        </div>
        <p className="small muted">Monthly, cancel anytime. Prices from the APPogado business plan (Proposal V6).</p>
      </section>

      <section className={`panel ${s.never}`}>
        <h2 className={s.h2}>What APPogado never does</h2>
        <ul>
          <li>Sell briefs, placement, badges or a higher spot. Matched briefs never depend on what you pay.</li>
          <li>Take a commission or any share of your legal fees.</li>
          <li>Let lawyers browse clients or contact them first.</li>
          <li>Present itself as the provider of legal services. Lawyers on APPogado are independent, not its employees.</li>
        </ul>
        <p className="hint">These follow the business plan&rsquo;s reading of the CPRA. A lawyer has not yet reviewed them.</p>
      </section>

      <p className={s.evidence}>What we assume, how we are testing it, and what we have learned so far: <Link href="/evidence/">see the evidence</Link>.</p>
    </div>
  );
}
