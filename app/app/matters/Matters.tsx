"use client";
// Matters (D45): every matter a client or partner confirmed you for, open first. Hours shown are the
// same entries your ULAS log counts.
import Link from "next/link";
import { useClients, useMatters } from "@/lib/useLawyer";
import { PRACTICE } from "@/lib/practice";
import { fmtDate, fmtNum } from "@/lib/demo";
import { Answer } from "@/components/Honest";
import SubTabs, { MATTER_TABS } from "@/components/SubTabs";
import type { Matter } from "@/lib/matters";
import s from "./matters.module.css";

export default function Matters() {
  const matters = useMatters();
  const clients = useClients();
  const open = matters.filter((m) => m.status === "open");
  const closed = matters.filter((m) => m.status === "closed");
  const pb = open.filter((m) => m.kind === "probono").length;
  const toSchedule = open.reduce((a, m) => a + m.toSchedule, 0);
  const nameOf = (m: Matter) => clients.find((c) => c.id === m.clientId)?.name;

  const list = (items: Matter[]) => (
    <ul className={s.list}>
      {items.map((m) => (
        <li key={m.id} className={s.row}>
          <Link href={`/app/matters/m/?id=${m.id}`} className={s.link}>{m.title}</Link>
          <ul className={s.chips}>
            <li className={`${s.chip} ${m.kind === "probono" ? s.pb : ""}`}>{m.kind === "probono" ? "Pro bono" : "Paid"}</li>
            <li className={s.chip}>{PRACTICE[m.category].en}</li>
            {m.toSchedule > 0 && <li className={`${s.chip} ${s.act}`}>Appointment to schedule</li>}
            {m.demo && <li className={`${s.chip} ${s.demo}`}>From this demo</li>}
          </ul>
          <dl className={s.kv}>
            <div><dt>Client</dt><dd>{nameOf(m) ?? "Contact details not shared yet"}</dd></div>
            <div><dt>{m.status === "open" ? "Opened" : "Closed"}</dt><dd>{fmtDate(m.status === "open" ? m.openedOn : m.closedOn ?? m.openedOn)}</dd></div>
            <div><dt>Hours logged</dt><dd className={s.n}>{fmtNum(m.hours)} h</dd></div>
            {m.status === "open" && <div><dt>Next appointment</dt><dd>{m.next ? `${fmtDate(m.next.date!)}, ${m.next.time}` : "None booked"}</dd></div>}
          </dl>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="page-in">
      <SubTabs label="Matters" tabs={MATTER_TABS} />
      <Answer kicker="Matters">
        {open.length} open {open.length === 1 ? "matter" : "matters"}, {pb} pro bono. {toSchedule ? `${toSchedule} ${toSchedule === 1 ? "appointment" : "appointments"} to schedule.` : "Nothing to schedule."}
      </Answer>
      <p className="muted small">A matter opens when a client (or a partner, for the pro bono pool) confirms you and your second conflict check passes. Close it here when the work ends.</p>
      <h2 className={s.h2}>Open</h2>
      {open.length ? list(open) : <p className={s.empty}>No open matters. Offer on a brief in your inbox or the pro bono pool.</p>}
      <h2 className={s.h2}>Closed</h2>
      {closed.length ? list(closed) : <p className={s.empty}>None yet.</p>}
    </div>
  );
}
