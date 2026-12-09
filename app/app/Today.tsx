"use client";
// Lawyer overview as a bento grid (direction D, decision D30): the day organised the way a solo
// practitioner thinks (new matters, hours owed, next appointment, the plan). Answer first, then tiles
// sized by importance. Hero motion: the ULAS bar fills. Tiles enter with a short staggered spring.
import Link from "next/link";
import { useBookings, useBriefs, useMatters, usePool, useUlas } from "@/lib/useLawyer";
import { firmSummary } from "@/lib/ulas";
import { DEMO_TODAY, fmtDate, fmtNum, peso } from "@/lib/demo";
import { PRACTICE } from "@/lib/practice";
import { account, firm, fullName, me, partnerById } from "@/lib/data";
import { Answer } from "@/components/Honest";
import UlasMeter from "@/components/UlasMeter";
import RollNumber from "@/components/RollNumber";
import Icon from "@/components/Icon";
import s from "./today.module.css";

export default function Today() {
  const briefs = useBriefs();
  const { sum } = useUlas();
  const bookings = useBookings();
  const fresh = briefs.filter((b) => b.status === "new");
  const urgent = fresh.filter((b) => b.urgency === "urgent");
  const pool = usePool();
  const chose = briefs.filter((b) => b.status === "confirmed").length;
  const open = useMatters().filter((m) => m.status === "open");
  const next = bookings.filter((b) => b.status === "upcoming").sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0];
  const toSchedule = bookings.filter((b) => b.status === "to-schedule").length;
  const f = firmSummary(firm.members);

  return (
    <div className="page-in">
      <Answer kicker={`${fmtDate(DEMO_TODAY)} · ${fullName(me)} · sample lawyer`}>
        {fresh.length} new {fresh.length === 1 ? "brief" : "briefs"}, {urgent.length} urgent.{chose > 0 && ` ${chose} ${chose === 1 ? "client" : "clients"} chose you.`} {fmtNum(sum.logged)} of {sum.required} ULAS hours logged, {sum.daysLeft} days left.
      </Answer>

      <div className={`${s.grid} stagger`}>
        <section className={`${s.tile} ${s.ulas}`} style={{ "--i": 0 } as React.CSSProperties} aria-labelledby="t-ulas">
          <h2 id="t-ulas" className={s.h}><Link href="/app/ulas/" className={s.cover}>ULAS hours</Link></h2>
          <UlasMeter value={sum.logged} max={sum.required || 60} marker={sum.personalMinimum || undefined} markerLabel={`${sum.personalMinimum} h personal minimum`} label="ULAS hours logged this period" />
          <dl className={s.kv}>
            <div><dt>Still needed</dt><dd>{fmtNum(sum.remaining)} h</dd></div>
            <div><dt>Your own service</dt><dd>{fmtNum(sum.personalRemaining)} h</dd></div>
            <div><dt>Pace</dt><dd>{fmtNum(sum.hoursPerMonthNeeded)} h a month</dd></div>
            <div><dt>Period ends</dt><dd>{fmtDate(sum.periodEnd)}</dd></div>
          </dl>
          <p className={s.note}>Rules not yet confirmed by a lawyer.</p>
        </section>

        <section className={`${s.tile} ${s.briefs}`} style={{ "--i": 1 } as React.CSSProperties} aria-labelledby="t-briefs">
          <h2 id="t-briefs" className={s.h}><Link href="/app/inbox/" className={s.cover}>New briefs</Link></h2>
          <p className={s.big}><RollNumber value={fresh.length} /><span className={s.unit}>{urgent.length} urgent</span></p>
          <ul className={s.list}>
            {fresh.slice(0, 3).map((b) => (
              <li key={b.id}>
                <span className={b.urgency === "urgent" ? s.dotUrgent : s.dot} aria-hidden />
                <span className={s.lt}>{b.title}<span className={s.ls}>{PRACTICE[b.category].en}{b.proBonoRequested ? " · pro bono asked" : ""}</span></span>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${s.tile} ${s.next}`} style={{ "--i": 2 } as React.CSSProperties} aria-labelledby="t-next">
          <h2 id="t-next" className={s.h}><Link href="/app/bookings/" className={s.cover}>Next appointment</Link></h2>
          {next ? (
            <>
              <p className={s.mid}>{fmtDate(next.date!)}<span className={s.unit}>{next.time} · {next.mode}</span></p>
              <p className={s.small}>{next.matter}</p>
              <span className={next.tag === "probono" ? s.tagPb : s.tag}>{next.tag === "probono" ? "Pro bono" : "Paid"}</span>
            </>
          ) : <p className={s.small}>Nothing scheduled.</p>}
          {toSchedule > 0 && <p className={s.note}>{toSchedule} to schedule</p>}
        </section>

        <section className={`${s.tile} ${s.clinic}`} style={{ "--i": 3 } as React.CSSProperties} aria-labelledby="t-clinic">
          <h2 id="t-clinic" className={s.h}><Link href="/app/pool/" className={s.cover}>Pro bono pool</Link></h2>
          <p className={s.mid}><RollNumber value={pool.length} /><span className={s.unit}>{pool.length === 1 ? "matter" : "matters"} waiting for a lawyer</span></p>
          <p className={s.small}>{pool[0] ? (pool[0].partnerId ? `Latest from ${partnerById(pool[0].partnerId)?.name}` : "Latest from a client asking for free help") : "Nothing waiting right now."}</p>
        </section>

        <section className={`${s.tile} ${s.firm}`} style={{ "--i": 4 } as React.CSSProperties} aria-labelledby="t-firm">
          <h2 id="t-firm" className={s.h}><Link href="/app/firm/" className={s.cover}>Firm view (sample)</Link></h2>
          <p className={s.mid}>{f.rendered}<span className={s.unit}>of {f.required} pooled hours</span></p>
          <p className={s.small}>{f.behind.length} of {f.covered} lawyers behind on the 15-hour personal minimum</p>
        </section>

        <section className={`${s.tile} ${s.plan}`} style={{ "--i": 5 } as React.CSSProperties} aria-labelledby="t-matters">
          <h2 id="t-matters" className={s.h}><Link href="/app/matters/" className={s.cover}>Open matters</Link></h2>
          <p className={s.mid}><RollNumber value={open.length} /><span className={s.unit}>{open.filter((m) => m.kind === "probono").length} pro bono</span></p>
          <p className={s.small}>{open[0]?.title ?? "None open."}</p>
        </section>
      </div>
      <p className={s.foot}><Icon name="arrow" size={16} /> Each tile opens its screen. Sample data only. <Link href="/app/account/">Account and plan</Link> ({peso(account.foundingPrice)} a month, founding rate).</p>
    </div>
  );
}
