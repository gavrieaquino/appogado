"use client";
import { useRef, useState } from "react";
import { lawyers, verificationQueue } from "@/lib/data";
import { PRACTICE } from "@/lib/practice";
import { DEMO_TODAY, fmtDate } from "@/lib/demo";
import { useDemo } from "@/lib/store";
import { applicantToLawyer, recheckDue } from "@/lib/applicants";
import { Answer, Honest } from "@/components/Honest";
import type { PracticeArea } from "@/lib/types";
import s from "./verification.module.css";

// Manual check against the SC Law List (open item M6, decision D47). Sample applicants from
// data/verification.json plus lawyers who signed up in this browser at /for-lawyers/join/.
// Approval reads no plan, tier or price (C2). Reject is secondary, asks for a reason, and is confirmed.
// The Law List page address is not confirmed from this build environment (the site returns 403), so link the Court's home page.
const LAW_LIST = "https://sc.judiciary.gov.ph/";
const REASONS = [
  "Not found on the SC Law List",
  "Name and roll number do not match",
  "IBP ID photo cannot be read",
  "Roll number is not in the demo format",
];

type Row = { id: string; name: string; rollNo: string; idLabel: string; practiceAreas: PracticeArea[]; submittedOn: string; demo: boolean };

export default function Verification() {
  const [state, set] = useDemo();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [target, setTarget] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [reasonErr, setReasonErr] = useState(false);
  const [needCheck, setNeedCheck] = useState<string | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);

  const rows: Row[] = [
    ...state.applicants.map((a) => ({ id: a.id, name: `${a.firstName} ${a.surname}`, rollNo: a.rollNo, idLabel: `Photo given (${Math.max(1, Math.round(a.idFile.size / 1024))} KB, not kept)`, practiceAreas: a.practiceAreas, submittedOn: a.submittedOn, demo: true })),
    ...verificationQueue.map((v) => ({ id: v.id, name: v.name, rollNo: v.rollNo, idLabel: v.ibpId, practiceAreas: v.practiceAreas, submittedOn: v.submittedOn, demo: false })),
  ];
  const pending = rows.filter((r) => !state.verified[r.id]);
  const mark = (id: string, v: "approved" | "rejected", why?: string) =>
    set((x) => ({ ...x, verified: { ...x.verified, [id]: v }, verifyLog: { ...x.verifyLog, [id]: { on: DEMO_TODAY, ...(why ? { reason: why } : {}) } } }));

  // Re-checks: every verified lawyer is checked again one year after the last check.
  const verified = [
    ...lawyers.map((l) => ({ id: l.id, name: `${l.firstName} ${l.surname}`, on: l.verifiedOn })),
    ...state.applicants.filter((a) => state.verified[a.id] === "approved")
      .map((a) => applicantToLawyer(a, state.verifyLog[a.id]?.on ?? DEMO_TODAY))
      .map((l) => ({ id: l.id, name: `${l.firstName} ${l.surname}`, on: l.verifiedOn })),
  ].map((v) => ({ ...v, due: recheckDue(v.on) })).sort((a, b) => a.due.localeCompare(b.due));
  const dueNow = verified.filter((v) => v.due <= DEMO_TODAY);
  const targetRow = rows.find((r) => r.id === target);

  return (
    <div className="page-in">
      <Answer kicker="Admin · mock">{pending.length} {pending.length === 1 ? "lawyer waits" : "lawyers wait"} for verification. {dueNow.length} {dueNow.length === 1 ? "re-check is" : "re-checks are"} due.</Answer>
      <Honest>
        <p>The Supreme Court Law List (on the <a href={LAW_LIST} target="_blank" rel="noreferrer">Supreme Court website</a>) is public but searched by hand, and reportedly incomplete. There is no bulk or API access, so each check is manual. If a lawyer is missing from the list, ask the Office of the Bar Confidant in writing before rejecting. A match confirms admission to the Bar, not good standing. All applicants here are sample records.</p>
      </Honest>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th scope="col">Applicant</th><th scope="col">Roll no.</th><th scope="col">IBP ID</th><th scope="col">Practice areas</th><th scope="col">Submitted</th><th scope="col">SC Law List</th><th scope="col">Decision</th></tr></thead>
          <tbody>
            {rows.map((v) => {
              const done = state.verified[v.id];
              const log = state.verifyLog[v.id];
              return (
                <tr key={v.id}>
                  <td>{v.name}{v.demo && <span className="hint"><br />Signed up in this demo</span>}</td>
                  <td>{v.rollNo}</td><td>{v.idLabel}</td>
                  <td>{v.practiceAreas.map((a) => PRACTICE[a].en).join(", ")}</td>
                  <td>{fmtDate(v.submittedOn)}</td>
                  <td>
                    <label className={s.check}>
                      <input type="checkbox" id={`chk-${v.id}`} disabled={!!done} checked={!!checked[v.id] || done === "approved"} onChange={(e) => { setChecked({ ...checked, [v.id]: e.target.checked }); setNeedCheck(null); }} />
                      Name and roll no. found, status Active
                    </label>
                    {checked[v.id] && !done && <span className="hint">Checked {fmtDate(DEMO_TODAY)}</span>}
                    {needCheck === v.id && <span className="error" role="alert" id={`need-${v.id}`}>Check the SC Law List first.</span>}
                  </td>
                  <td>
                    {done ? (
                      <>
                        <span className={done === "approved" ? s.ok : s.no}>{done === "approved" ? `Roll number checked ${fmtDate(log?.on ?? DEMO_TODAY)}` : "Rejected"}</span>
                        {done === "approved" && <span className="hint"><br />Next check {fmtDate(recheckDue(log?.on ?? DEMO_TODAY))}</span>}
                        {done === "rejected" && log?.reason && <span className="hint"><br />{log.reason}</span>}
                      </>
                    ) : (
                      <div className={s.actions}>
                        <button className="btn btn-primary" aria-disabled={!checked[v.id] || undefined} aria-describedby={needCheck === v.id ? `need-${v.id}` : undefined}
                          onClick={() => { if (!checked[v.id]) { setNeedCheck(v.id); document.getElementById(`chk-${v.id}`)?.focus(); return; } mark(v.id, "approved"); }}>Approve</button>
                        <button className="btn btn-quiet btn-danger" onClick={() => { setTarget(v.id); setReason(""); setReasonErr(false); dlg.current?.showModal(); }}>Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="hint">Approve asks for the Law List check first. A rejection needs a reason, which the applicant sees.</p>

      <h2 className={s.h2Section}>Re-checks</h2>
      <p className="muted">{dueNow.length ? `${dueNow.length} verified ${dueNow.length === 1 ? "lawyer needs" : "lawyers need"} a new Law List check.` : `None due on ${fmtDate(DEMO_TODAY)}. Next due ${fmtDate(verified[0].due)}.`} A lawyer who is not re-checked stops receiving briefs.</p>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th scope="col">Lawyer</th><th scope="col">Last checked</th><th scope="col">Next check due</th></tr></thead>
          <tbody>{verified.slice(0, 5).map((v) => <tr key={v.id}><td>{v.name}</td><td>{fmtDate(v.on)}</td><td>{fmtDate(v.due)}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="hint">The 5 soonest of {verified.length} verified lawyers.</p>

      <dialog ref={dlg} className={s.dialog} onClose={() => setTarget(null)} aria-labelledby="rej-title">
        <form method="dialog" onSubmit={(e) => {
          const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
          if (submitter?.value !== "reject") return;
          if (!reason) { e.preventDefault(); setReasonErr(true); document.getElementById("rej-0")?.focus(); return; }
          if (target) mark(target, "rejected", reason);
        }}>
          <h2 className={s.h2} id="rej-title">Reject {targetRow?.name}?</h2>
          <p className="small">They will not receive matched briefs or pool matters. They see the reason and can apply again with corrected details.</p>
          <fieldset className={s.reasons} aria-describedby={reasonErr ? "rej-err" : undefined}>
            <legend>Reason</legend>
            {REASONS.map((r, i) => (
              <label key={r} className={s.check}><input type="radio" name="reason" id={`rej-${i}`} checked={reason === r} onChange={() => { setReason(r); setReasonErr(false); }} />{r}</label>
            ))}
          </fieldset>
          {reasonErr && <p className="error" role="alert" id="rej-err">Choose a reason first.</p>}
          <div className="btn-row">
            <button className="btn" value="cancel">Keep in queue</button>
            <button className="btn btn-danger" value="reject">Reject</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
