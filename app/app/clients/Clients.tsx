"use client";
// Clients (D45, rule C4): only people who confirmed you and shared contact details. There is no list
// of prospective clients, and no way to contact anyone who did not choose you.
import Link from "next/link";
import { useClients, useMatters } from "@/lib/useLawyer";
import { fmtDate } from "@/lib/demo";
import { Answer } from "@/components/Honest";
import SubTabs, { MATTER_TABS } from "@/components/SubTabs";
import s from "../matters/matters.module.css";

export default function Clients() {
  const clients = useClients();
  const matters = useMatters();
  const active = clients.filter((c) => matters.some((m) => m.clientId === c.id && m.status === "open")).length;
  return (
    <div className="page-in">
      <SubTabs label="Matters" tabs={MATTER_TABS} />
      <Answer kicker="Clients">{clients.length} {clients.length === 1 ? "client" : "clients"}, {active} with an open matter.</Answer>
      <p className="muted small">A client appears here only after they chose you and shared their contact details. When a matter ends and you no longer need the record, delete it (Data Privacy Act: keep personal data only as long as needed). Deleting is not built in this prototype.</p>
      <ul className={s.list}>
        {clients.map((c) => {
          const mine = matters.filter((m) => m.clientId === c.id);
          return (
            <li key={c.id} className={s.row}>
              <span className={s.link}>{c.name}</span>
              <dl className={s.kv}>
                <div><dt>Mobile</dt><dd>{c.phone}</dd></div>
                <div><dt>Language</dt><dd>{c.language === "fil" ? "Filipino" : "English"}</dd></div>
                <div><dt>Shared on</dt><dd>{fmtDate(c.sharedOn)}</dd></div>
              </dl>
              <p className="small" style={{ margin: 0 }}>
                {mine.length ? mine.map((m, i) => <span key={m.id}>{i ? " · " : ""}<Link href={`/app/matters/m/?id=${m.id}`}>{m.title}</Link> ({m.status})</span>) : "No matter linked."}
                {c.demo && " · From this demo"}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
