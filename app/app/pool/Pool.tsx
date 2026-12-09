"use client";
// Pro bono pool (D44, rule C16): matters a legal aid partner referred with the client's consent, and
// clients who asked for free help. Redacted until the partner or client confirms a lawyer. A lawyer
// offers from the brief page, after the conflict check; nobody is contacted from here.
import Link from "next/link";
import { useState } from "react";
import { usePool } from "@/lib/useLawyer";
import { PRACTICE } from "@/lib/practice";
import { fmtDate } from "@/lib/demo";
import { partnerById } from "@/lib/data";
import type { PracticeArea } from "@/lib/types";
import { Answer } from "@/components/Honest";
import Term from "@/components/Term";
import { translate } from "@/lib/i18n";
import SubTabs, { INBOX_TABS } from "@/components/SubTabs";
import s from "../inbox/inbox.module.css";

export default function Pool() {
  const pool = usePool();
  const [area, setArea] = useState<PracticeArea | "">("");
  const areas = [...new Set(pool.map((b) => b.category))];
  const shown = area ? pool.filter((b) => b.category === area) : pool;
  const referred = pool.filter((b) => b.partnerId).length;
  const toCheck = pool.filter((b) => b.qualification === "to-check").length;
  return (
    <div className="page-in">
      <SubTabs label="Inbox" tabs={INBOX_TABS(undefined, pool.length)} />
      <Answer kicker="Pro bono pool">
        {pool.length} {pool.length === 1 ? "matter waits" : "matters wait"} for a volunteer lawyer. {referred} referred by partners, {toCheck} still to check for legal aid.
      </Answer>
      <p className="muted small">
        The <Term def={translate("en", "t.pool")}>pro bono pool</Term> is the same for every lawyer and is listed by urgency, then date. Open one to read the redacted brief, check for a conflict and offer to take it. The partner or client confirms who takes it; only then do you get contact details. The ULAS Board, not APPogado, decides which hours count.
      </p>

      {areas.length > 1 && (
        <div className="field" style={{ maxWidth: 280, margin: "var(--s-3) 0" }}>
          <label htmlFor="area">Kind of matter</label>
          <select id="area" className="select" value={area} onChange={(e) => setArea(e.target.value as PracticeArea | "")}>
            <option value="">All ({pool.length})</option>
            {areas.map((a) => <option key={a} value={a}>{PRACTICE[a].en} ({pool.filter((b) => b.category === a).length})</option>)}
          </select>
        </div>
      )}

      {shown.length === 0 ? (
        <p className={s.empty}>Nothing waiting. When a partner refers a matter or a client asks for free help, it appears here.</p>
      ) : (
        <ul className={s.list}>
          {shown.map((b) => (
            <li key={b.id} className={s.row}>
              <Link href={`/app/inbox/brief/?id=${b.id}`} className={s.link}><span className={s.title}>{b.title}</span></Link>
              <ul className={s.chips}>
                <li className={s.chip}>{PRACTICE[b.category].en}</li>
                {b.urgency === "urgent" && <li className={`${s.chip} ${s.urgent}`}>Urgent</li>}
                {b.urgency === "soon" && <li className={`${s.chip} ${s.soon}`}>Soon</li>}
                <li className={`${s.chip} ${b.qualification === "partner-confirmed" ? s.pb : s.soon}`}>{b.qualification === "partner-confirmed" ? "Legal aid checked by partner" : "Legal aid not checked yet"}</li>
                {b.demo && <li className={`${s.chip} ${s.demo}`}>From this demo</li>}
              </ul>
              <p className={s.meta}>
                {fmtDate(b.receivedAt)} · Written in {b.language === "fil" ? "Filipino" : "English"} · {b.partnerId ? `Referred by ${partnerById(b.partnerId)?.name}` : "A client asked for free help"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
