"use client";
// Moderation queue for the general Q&A (D46, rule C17). Approve only general questions; reject anything
// with personal details, about the asker's own case, abusive, or off topic. Nothing is published unread.
import { useState } from "react";
import { useDemo, update } from "@/lib/store";
import { PRACTICE } from "@/lib/practice";
import { fmtDate } from "@/lib/demo";
import { findSensitive } from "@/lib/redact";
import { logStep } from "@/lib/testlog";
import type { PracticeArea } from "@/lib/types";
import { Answer } from "@/components/Honest";
import s from "../verification/verification.module.css";

const REASONS = ["it has personal details", "it asks about the asker's own case", "it is abusive", "it is not a legal question"];

export default function QaQueue() {
  const [state] = useDemo();
  const [reason, setReason] = useState<Record<string, string>>({});
  const pending = state.qa.filter((x) => !state.qaModeration[x.id]);
  const done = state.qa.filter((x) => state.qaModeration[x.id]);
  const mark = (id: string, status: "approved" | "rejected") => {
    update((st) => ({ ...st, qaModeration: { ...st.qaModeration, [id]: status === "approved" ? { status } : { status, reason: reason[id] ?? REASONS[0] } } }));
    logStep("qa-moderated", { approved: status === "approved" });
  };
  return (
    <div className="page-in">
      <Answer kicker="General Q&amp;A moderation">{pending.length} {pending.length === 1 ? "question waits" : "questions wait"} for review. {done.length} reviewed.</Answer>
      <p className="muted small">Approve only questions about the law in general. Reject questions with names or other personal details, questions about the asker&rsquo;s own case (send them to describe it instead), abuse, and anything that is not a legal question. Answers come from volunteer lawyers and are published without their name or contact. Questions sent from /qa/ in this browser appear here.</p>
      {pending.length === 0 ? <p className="panel">Nothing to review. Ask a question on the client side at /qa/ to try it.</p> : (
        <ul className="stack" style={{ listStyle: "none", padding: 0 }}>
          {pending.map((x) => {
            const flags = findSensitive(x.question).length;
            return (
              <li key={x.id} className="panel stack">
                <p style={{ margin: 0, fontWeight: 600 }}>{x.question}</p>
                <p className="small muted" style={{ margin: 0 }}>{PRACTICE[x.area as PracticeArea]?.en ?? x.area} · {fmtDate(x.askedOn)} · {x.lang === "fil" ? "Filipino" : "English"}{flags ? ` · ${flags} possible personal ${flags === 1 ? "detail" : "details"} found` : ""}</p>
                <div className="field" style={{ maxWidth: 360 }}>
                  <label htmlFor={`r-${x.id}`}>If rejecting, the reason the asker sees</label>
                  <select id={`r-${x.id}`} className="select" value={reason[x.id] ?? REASONS[0]} onChange={(e) => setReason({ ...reason, [x.id]: e.target.value })}>
                    {REASONS.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div className="btn-row">
                  <button className="btn btn-primary" onClick={() => mark(x.id, "approved")}>Approve</button>
                  <button className="btn btn-danger" onClick={() => mark(x.id, "rejected")}>Reject</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {done.length > 0 && (
        <>
          <h2 className={s.h2}>Reviewed</h2>
          <table className="table">
            <thead><tr><th scope="col">Question</th><th scope="col">Decision</th></tr></thead>
            <tbody>{done.map((x) => <tr key={x.id}><td>{x.question}</td><td>{state.qaModeration[x.id].status}{state.qaModeration[x.id].reason ? `: ${state.qaModeration[x.id].reason}` : ""}</td></tr>)}</tbody>
          </table>
        </>
      )}
    </div>
  );
}
