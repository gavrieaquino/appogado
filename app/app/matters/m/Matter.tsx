"use client";
// One matter (D45): who the client is, what happened when, hours logged, and closing it.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useBookings, useClients, useHours, useMatters } from "@/lib/useLawyer";
import { closeMatter } from "@/lib/actions";
import { PRACTICE } from "@/lib/practice";
import { fmtDate, fmtNum } from "@/lib/demo";
import { partnerById } from "@/lib/data";
import { Answer } from "@/components/Honest";
import SubTabs, { MATTER_TABS } from "@/components/SubTabs";
import FileThumbs from "@/components/FileThumbs";
import { useDemo } from "@/lib/store";
import s from "../matters.module.css";

const EVIDENCE = { "partner-confirmed": "Partner confirmed legal aid", "to-check": "Legal aid still to check", attendance: "Attendance record" } as const;

export default function Matter() {
  const id = useSearchParams().get("id") ?? "";
  const m = useMatters().find((x) => x.id === id);
  const client = useClients().find((c) => c.id === m?.clientId);
  const bookings = useBookings().filter((b) => m?.briefId && b.briefId === m.briefId);
  const hours = useHours().filter((h) => (m?.briefId && h.briefId === m.briefId) || h.matterId === id);
  // A matter exists only after the client chose this lawyer, so the files they attached can be shown (D48).
  const [state] = useDemo();
  const files = state.sent.find((b) => b.id === m?.briefId)?.attachments ?? [];

  if (!m) {
    return (
      <div className="stack">
        <h1>Matter not found</h1>
        <p className="muted">Demo data stays in the browser that made it.</p>
        <Link className="btn" href="/app/matters/">Back to matters</Link>
      </div>
    );
  }

  type Ev = { date: string; text: string };
  const events: Ev[] = [
    { date: m.openedOn, text: m.partnerId ? `Referred by ${partnerById(m.partnerId)?.name}; matter opened` : "Client confirmed you; matter opened" },
    ...bookings.filter((b) => b.date).map((b) => ({ date: b.date!, text: `Appointment, ${b.mode.toLowerCase()} at ${b.time} (${b.status === "done" ? "done" : b.status})` })),
    ...hours.map((h) => ({ date: h.date, text: `${fmtNum(h.hours)} h logged${h.evidence ? ` · ${EVIDENCE[h.evidence]}` : ""}` })),
    ...(m.closedOn ? [{ date: m.closedOn, text: "Matter closed" }] : []),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const toSchedule = bookings.filter((b) => b.status === "to-schedule").length;

  return (
    <div className="page-in">
      <SubTabs label="Matters" tabs={MATTER_TABS} />
      <p className="no-print"><Link href="/app/matters/">← Matters</Link></p>
      <Answer kicker={`${PRACTICE[m.category].en} · ${m.kind === "probono" ? "pro bono" : "paid"} · ${m.status}`}>
        {m.title}. {fmtNum(m.hours)} h logged{m.kind === "probono" ? " in your ULAS log" : ""}.{m.status === "open" ? (m.next ? ` Next: ${fmtDate(m.next.date!)} at ${m.next.time}.` : toSchedule ? " Appointment to schedule." : "") : ""}
      </Answer>
      <div className={s.grid}>
        <section aria-labelledby="tl">
          <h2 id="tl" className={s.h2}>What happened</h2>
          <ol className={s.timeline}>
            {events.map((e, i) => <li key={i}><span className={s.when}>{fmtDate(e.date)}</span>{e.text}</li>)}
          </ol>
        </section>
        <aside className="panel stack">
          <h2 className={s.h2} style={{ marginTop: 0 }}>Client</h2>
          {client ? (
            <dl className={s.kv}>
              <div><dt>Name</dt><dd>{client.name}</dd></div>
              <div><dt>Mobile</dt><dd>{client.phone}</dd></div>
            </dl>
          ) : <p className="small">Contact details not shared yet.</p>}
          <div className="btn-row">
            {m.briefId && <Link className="btn" href={`/app/inbox/brief/?id=${m.briefId}`}>Read the brief</Link>}
            {toSchedule > 0 && <Link className="btn btn-primary" href="/app/bookings/">Schedule the appointment</Link>}
            {m.status === "open" && <button className="btn" onClick={() => closeMatter(m.id)}>Close this matter</button>}
          </div>
          {files.length > 0 && (
            <section aria-labelledby="files-h">
              <h2 id="files-h" className={s.h2}>Files from the client</h2>
              <p className="small">The client shared these when they chose you. In this demo they stay in this browser.</p>
              <FileThumbs list={files} />
            </section>
          )}
          {m.kind === "probono" && <p className="small">Keep proof that the client qualifies for legal aid. The ULAS Board decides which hours count.</p>}
        </aside>
      </div>
    </div>
  );
}
