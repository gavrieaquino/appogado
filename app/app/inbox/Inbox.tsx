"use client";
import Link from "next/link";
import { useState } from "react";
import { useBriefs, usePool } from "@/lib/useLawyer";
import SubTabs, { INBOX_TABS } from "@/components/SubTabs";
import { PRACTICE } from "@/lib/practice";
import { fmtDate } from "@/lib/demo";
import { fullName, me, partnerById } from "@/lib/data";
import type { BriefStatus } from "@/lib/types";
import { Answer } from "@/components/Honest";
import s from "./inbox.module.css";

type Tab = "new" | "offered" | "more-info" | "accepted" | "closed";
const TABS: { key: Tab; label: string; has: BriefStatus[] }[] = [
  { key: "new", label: "New", has: ["new"] },
  { key: "offered", label: "Offered", has: ["offered", "confirmed"] },
  { key: "more-info", label: "Asked for more", has: ["more-info"] },
  { key: "accepted", label: "Matter open", has: ["accepted"] },
  { key: "closed", label: "Passed or chose another", has: ["declined", "taken"] },
];

export default function Inbox() {
  const briefs = useBriefs();
  const pool = usePool();
  const [tab, setTab] = useState<Tab>("new");
  const fresh = briefs.filter((b) => b.status === "new");
  const urgent = fresh.filter((b) => b.urgency === "urgent").length;
  const inTab = (k: Tab) => briefs.filter((b) => TABS.find((x) => x.key === k)!.has.includes(b.status));
  const shown = inTab(tab);
  const chose = briefs.filter((b) => b.status === "confirmed").length;
  return (
    <div className="page-in">
      <SubTabs label="Inbox" tabs={INBOX_TABS(undefined, pool.length)} />
      <Answer kicker={`${fullName(me)} · sample lawyer`}>
        {fresh.length} new {fresh.length === 1 ? "brief" : "briefs"}. {urgent} marked urgent.{chose > 0 && ` ${chose} ${chose === 1 ? "client" : "clients"} chose you.`}
      </Answer>
      <p className="muted small">You see only briefs the matching rule sent to you (same rule for every lawyer, never touched by payment) and pro bono pool matters you offered to take. You cannot browse or contact clients first.</p>

      <div className={s.tabs} role="tablist" aria-label="Filter briefs">
        {TABS.map((x) => {
          const n = inTab(x.key).length;
          return (
            <button key={x.key} role="tab" aria-selected={tab === x.key} className={s.tab} onClick={() => setTab(x.key)}>
              {x.label} <span className={s.count}>{n}</span>
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className={s.empty}>Nothing here.</p>
      ) : (
        <ul className={s.list} role="tabpanel">
          {shown.map((b) => {
            return (
              <li key={b.id} className={s.row}>
                <Link href={`/app/inbox/brief/?id=${b.id}`} className={s.link}>
                  <span className={s.title}>{b.title}</span>
                </Link>
                <ul className={s.chips}>
                  <li className={s.chip}>{PRACTICE[b.category].en}</li>
                  {b.urgency === "urgent" && <li className={`${s.chip} ${s.urgent}`}>Urgent</li>}
                  {b.urgency === "soon" && <li className={`${s.chip} ${s.soon}`}>Soon</li>}
                  {b.proBonoRequested && <li className={`${s.chip} ${s.pb}`}>Pro bono asked</li>}
                  {b.route === "pool" && <li className={`${s.chip} ${s.pb}`}>Pro bono pool</li>}
                  {b.status === "offered" && <li className={s.chip}>You offered ({b.acceptedAs === "probono" ? "pro bono" : "paid"})</li>}
                  {b.status === "confirmed" && <li className={`${s.chip} ${s.soon}`}>{b.route === "pool" && b.partnerId ? "Partner" : "Client"} chose you: check the name</li>}
                  {b.status === "accepted" && <li className={`${s.chip} ${b.acceptedAs === "probono" ? s.pb : ""}`}>Open as {b.acceptedAs === "probono" ? "pro bono" : "paid"}</li>}
                  {b.status === "declined" && <li className={s.chip}>You passed</li>}
                  {b.status === "taken" && <li className={s.chip}>Client chose another lawyer</li>}
                  {b.demo && <li className={`${s.chip} ${s.demo}`}>From this demo</li>}
                </ul>
                <p className={s.meta}>
                  {fmtDate(b.receivedAt)} · Written in {b.language === "fil" ? "Filipino" : "English"} · {b.partnerId ? `Referred by ${partnerById(b.partnerId)?.name}` : b.route === "pool" ? "Client asked for pro bono help" : "Matched by the routing rule"}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
