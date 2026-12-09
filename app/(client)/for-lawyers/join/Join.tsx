"use client";
// Lawyer sign-up (decision D47). English only, like the rest of the lawyer side (D18).
// Sample data only: roll numbers must use the SAMPLE- format, and the IBP ID photo is shown here
// from memory and never stored; the application keeps only its file name and size.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useDemo } from "@/lib/store";
import { places } from "@/lib/data";
import { LANGUAGES, PRACTICE, PRACTICE_KEYS } from "@/lib/practice";
import { fmtDate } from "@/lib/demo";
import { joinProblems, recheckDue, toApplicant, type JoinForm } from "@/lib/applicants";
import type { LanguageCode } from "@/lib/types";
import s from "./join.module.css";

const BARANGAYS = places.map((p) => p.name).filter((n) => n !== "Quezon City");
const LANG_KEYS = Object.keys(LANGUAGES) as LanguageCode[];
const EMPTY: JoinForm = {
  firstName: "", surname: "", rollNo: "", ibpChapter: "", yearAdmitted: "",
  practiceAreas: [], languages: [], barangay: "", takesProBono: true, acceptsMatched: true,
  idFile: null, consentCheck: false, consentShow: false,
};
const FIELD_ID: Record<string, string> = {
  firstName: "j-first", surname: "j-surname", rollNo: "j-roll", ibpChapter: "j-chapter", yearAdmitted: "j-year",
  idFile: "j-id", practiceAreas: "j-area-0", languages: "j-lang-0", barangay: "j-brgy", consentCheck: "j-c1", consentShow: "j-c2",
};

export default function Join() {
  const [state, set] = useDemo();
  const [f, setF] = useState<JoinForm>(EMPTY);
  const [tried, setTried] = useState(false);
  const [idUrl, setIdUrl] = useState<string | null>(null);
  const [again, setAgain] = useState(false);
  const problems = joinProblems(f);
  const err = (k: keyof JoinForm) => (tried ? problems[k] : undefined);
  const last = state.applicants[state.applicants.length - 1];
  const showStatus = last && !again;

  useEffect(() => () => { if (idUrl) URL.revokeObjectURL(idUrl); }, [idUrl]);

  const toggle = <K extends "practiceAreas" | "languages">(k: K, v: JoinForm[K][number]) =>
    setF((x) => ({ ...x, [k]: (x[k] as string[]).includes(v) ? (x[k] as string[]).filter((y) => y !== v) : [...(x[k] as string[]), v] }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const first = Object.keys(FIELD_ID).find((k) => problems[k as keyof JoinForm]);
    if (first) { setTried(true); document.getElementById(FIELD_ID[first])?.focus(); return; }
    const a = toApplicant(f, `a${Date.now().toString(36)}`);
    set((x) => ({ ...x, applicants: [...x.applicants, a] }));
    setF(EMPTY); setTried(false); setIdUrl(null); setAgain(false);
    window.scrollTo({ top: 0 });
  };

  const Err = ({ k }: { k: keyof JoinForm }) => (err(k) ? <p className="error" id={`${FIELD_ID[k]}-err`} role="alert">{err(k)}</p> : null);
  const desc = (k: keyof JoinForm, hint?: string) => [hint, err(k) ? `${FIELD_ID[k]}-err` : undefined].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`page-in ${s.wrap}`} lang="en">
      <p className={s.kicker}>For lawyers · sign-up (demo)</p>
      <h1 className={s.title}>Join in about 5 minutes. An admin checks your roll number before any brief reaches you.</h1>
      <p className={s.lead}>Joining is free. Matched briefs go to every verified lawyer who opts in, whether or not they subscribe. Your plan is never shown to clients and never changes which briefs reach you.</p>

      {showStatus && (() => {
        const v = state.verified[last.id];
        const log = state.verifyLog[last.id];
        return (
          <section className={`panel ${s.status}`} role="status" aria-live="polite">
            {!v && <>
              <h2>Application sent on {fmtDate(last.submittedOn)}. Waiting for the roll number check.</h2>
              <p>An admin searches the Supreme Court Law List by hand for {last.firstName} {last.surname}, roll {last.rollNo}. You receive no briefs until this is done.</p>
              <p className="hint">Demo: play the admin on the <Link href="/admin/verification/">verification page</Link>.</p>
            </>}
            {v === "approved" && <>
              <h2>Roll number checked on {fmtDate(log?.on ?? last.submittedOn)}. Next check due {fmtDate(recheckDue(log?.on ?? last.submittedOn))}.</h2>
              <p>{last.acceptsMatched
                ? `You now receive matched briefs about ${last.practiceAreas.map((a) => PRACTICE[a].en.toLowerCase()).join(", ")} in ${last.languages.map((l) => LANGUAGES[l]).join(" or ")}, under the same rule as every other lawyer.`
                : "You chose not to receive matched briefs. You can still take matters from the pro bono pool."}</p>
              <p className="hint">This confirms admission to the Bar. It does not confirm good standing.</p>
            </>}
            {v === "rejected" && <>
              <h2>Not verified yet: {log?.reason ?? "the details did not match the Law List"}.</h2>
              <p>Check your details and apply again. If you are missing from the Law List, write to the Office of the Bar Confidant.</p>
            </>}
            <div className="btn-row"><button className="btn" onClick={() => setAgain(true)}>Start another application</button></div>
          </section>
        );
      })()}

      {!showStatus && <>
        <ol className={s.steps}>
          <li><b>1</b>You fill in this form with your public facts.</li>
          <li><b>2</b>An admin checks your name and roll number against the SC Law List.</li>
          <li><b>3</b>Briefs that match your practice start to reach you. You offer or pass.</li>
        </ol>

        <form className={s.form} onSubmit={submit} noValidate>
          <p className="hint">Demo: use made-up details. Do not enter a real name, roll number or ID.</p>
          <h2 className={s.section}>You</h2>
          <div className={s.two}>
            <div className="field">
              <label htmlFor="j-first">First name</label>
              <input id="j-first" className="input" autoComplete="off" aria-invalid={!!err("firstName") || undefined} aria-describedby={desc("firstName")} value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} />
              <Err k="firstName" />
            </div>
            <div className="field">
              <label htmlFor="j-surname">Surname</label>
              <input id="j-surname" className="input" autoComplete="off" aria-invalid={!!err("surname") || undefined} aria-describedby={desc("surname")} value={f.surname} onChange={(e) => setF({ ...f, surname: e.target.value })} />
              <Err k="surname" />
            </div>
          </div>
          <div className={s.two}>
            <div className="field">
              <label htmlFor="j-roll">Roll of Attorneys number</label>
              <p className="hint" id="j-roll-hint">Demo format: SAMPLE-0420</p>
              <input id="j-roll" className="input" autoComplete="off" aria-invalid={!!err("rollNo") || undefined} aria-describedby={desc("rollNo", "j-roll-hint")} value={f.rollNo} onChange={(e) => setF({ ...f, rollNo: e.target.value })} />
              <Err k="rollNo" />
            </div>
            <div className="field">
              <label htmlFor="j-year">Year you signed the Roll</label>
              <p className="hint" id="j-year-hint">For example 2015</p>
              <input id="j-year" className="input" inputMode="numeric" aria-invalid={!!err("yearAdmitted") || undefined} aria-describedby={desc("yearAdmitted", "j-year-hint")} value={f.yearAdmitted} onChange={(e) => setF({ ...f, yearAdmitted: e.target.value })} />
              <Err k="yearAdmitted" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="j-chapter">IBP chapter</label>
            <input id="j-chapter" className="input" aria-invalid={!!err("ibpChapter") || undefined} aria-describedby={desc("ibpChapter")} value={f.ibpChapter} onChange={(e) => setF({ ...f, ibpChapter: e.target.value })} />
            <Err k="ibpChapter" />
          </div>
          <div className="field">
            <label htmlFor="j-id">Photo of your IBP ID</label>
            <p className="hint" id="j-id-hint">Only the admin who checks your roll number sees it. In this demo it stays on your device and is not kept.</p>
            <div className={s.idRow}>
              <input id="j-id" type="file" accept="image/*" aria-invalid={!!err("idFile") || undefined} aria-describedby={desc("idFile", "j-id-hint")}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (idUrl) URL.revokeObjectURL(idUrl);
                  setIdUrl(file ? URL.createObjectURL(file) : null);
                  setF({ ...f, idFile: file ? { name: file.name, size: file.size } : null });
                }} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {idUrl && <img className={s.idThumb} src={idUrl} alt="Your IBP ID photo, shown only on this device" />}
            </div>
            <Err k="idFile" />
          </div>

          <h2 className={s.section}>Your practice</h2>
          <fieldset className={s.group} aria-describedby={err("practiceAreas") ? "j-area-0-err" : undefined}>
            <legend>Kinds of matter you handle</legend>
            <div className={s.chips}>
              {PRACTICE_KEYS.map((a, i) => (
                <label key={a} className={s.chip}><input type="checkbox" id={`j-area-${i}`} checked={f.practiceAreas.includes(a)} onChange={() => toggle("practiceAreas", a)} />{PRACTICE[a].en}</label>
              ))}
            </div>
            <Err k="practiceAreas" />
          </fieldset>
          <fieldset className={s.group} aria-describedby={err("languages") ? "j-lang-0-err" : undefined}>
            <legend>Languages you work in</legend>
            <div className={s.chips}>
              {LANG_KEYS.map((l, i) => (
                <label key={l} className={s.chip}><input type="checkbox" id={`j-lang-${i}`} checked={f.languages.includes(l)} onChange={() => toggle("languages", l)} />{LANGUAGES[l]}</label>
              ))}
            </div>
            <Err k="languages" />
          </fieldset>
          <div className="field">
            <label htmlFor="j-brgy">Barangay of your office (Quezon City pilot)</label>
            <select id="j-brgy" className="select" aria-invalid={!!err("barangay") || undefined} aria-describedby={desc("barangay")} value={f.barangay} onChange={(e) => setF({ ...f, barangay: e.target.value })}>
              <option value="">Choose a barangay</option>
              {BARANGAYS.map((b) => <option key={b}>{b}</option>)}
            </select>
            <Err k="barangay" />
          </div>
          <label className={s.check}><input type="checkbox" checked={f.acceptsMatched} onChange={(e) => setF({ ...f, acceptsMatched: e.target.checked })} /><span><b>Send me matched briefs.</b> Up to 3 lawyers receive each brief under one fixed rule. You can stop at any time.</span></label>
          <label className={s.check}><input type="checkbox" checked={f.takesProBono} onChange={(e) => setF({ ...f, takesProBono: e.target.checked })} /><span><b>I take pro bono matters.</b> Clients see this as a fact on your card.</span></label>

          <h2 className={s.section}>Your permission</h2>
          <label className={s.check}><input type="checkbox" id="j-c1" aria-invalid={!!err("consentCheck") || undefined} aria-describedby={err("consentCheck") ? "j-c1-err" : undefined} checked={f.consentCheck} onChange={(e) => setF({ ...f, consentCheck: e.target.checked })} /><span>Check my name and roll number against the Supreme Court Law List, and again once a year.</span></label>
          <Err k="consentCheck" />
          <label className={s.check}><input type="checkbox" id="j-c2" aria-invalid={!!err("consentShow") || undefined} aria-describedby={err("consentShow") ? "j-c2-err" : undefined} checked={f.consentShow} onChange={(e) => setF({ ...f, consentShow: e.target.checked })} /><span>Show my name, roll number, practice, languages and barangay to clients who received my offer. Nothing else, and no public listing.</span></label>
          <Err k="consentShow" />

          <div className="btn-row">
            <button type="submit" className="btn btn-primary">Send for verification</button>
            <Link className="btn btn-quiet" href="/for-lawyers/">Back</Link>
          </div>
        </form>
      </>}
    </div>
  );
}
