"use client";
// Moderated general Q&A (D46, rules C5, C17): a credible alternative to asking on social media.
// Questions are general, checked for personal details on the client side, and held for a moderator.
// Answers are attributed to "a volunteer lawyer whose roll number we checked": no name, contact or
// profile link, so the Q&A cannot become lawyer advertising. Every answer routes to /describe/.
import Link from "next/link";
import { useRef, useState } from "react";
import { useDemo, update } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { sampleQa } from "@/lib/data";
import { PRACTICE, PRACTICE_KEYS } from "@/lib/practice";
import { findSensitive, LABEL } from "@/lib/redact";
import { DEMO_TODAY, fmtDate } from "@/lib/demo";
import { logStep } from "@/lib/testlog";
import type { PracticeArea } from "@/lib/types";
import Notice from "@/components/Notice";
import s from "./qa.module.css";

export default function Qa() {
  const { t, lang } = useT();
  const [state] = useDemo();
  const [area, setArea] = useState<PracticeArea | "">("");
  const [askArea, setAskArea] = useState<PracticeArea>("labor");
  const [q, setQ] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const qRef = useRef<HTMLTextAreaElement>(null);
  const shown = area ? sampleQa.filter((x) => x.area === area) : sampleQa;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = q.trim();
    if (text.split(/\s+/).length < 3) { setErr(t("qa.qErr")); qRef.current?.focus(); return; }
    const hits = findSensitive(text);
    if (hits.length) {
      const kinds = [...new Set(hits.map((h) => LABEL[h.kind]))].join(", ");
      setErr(t("qa.detailErr", { kinds }));
      qRef.current?.focus();
      return;
    }
    update((st) => ({ ...st, qa: [...st.qa, { id: `qa${Date.now().toString(36)}`, area: askArea, question: text, askedOn: DEMO_TODAY, lang }] }));
    logStep("qa-submitted", { fil: lang === "fil" }); // never the question text
    setQ(""); setErr(null); setSent(true);
  }

  return (
    <div className={`page-in ${s.wrap}`}>
      <p className="eyebrow">{t("qa.kicker")}</p>
      <h1 className={s.title}>{t("qa.answer", { n: sampleQa.length })}</h1>
      <p className={s.lead}>{t("qa.lead")}</p>
      <Notice />
      <p className={s.lead}><Link href="/ask/">{t("qa.chat")}</Link></p>

      <div className="field" style={{ maxWidth: 280, margin: "var(--s-4) 0 var(--s-3)" }}>
        <label htmlFor="qa-area">{t("qa.area")}</label>
        <select id="qa-area" className="select" value={area} onChange={(e) => setArea(e.target.value as PracticeArea | "")}>
          <option value="">{t("qa.all")}</option>
          {PRACTICE_KEYS.map((k) => <option key={k} value={k}>{PRACTICE[k][lang]}</option>)}
        </select>
      </div>

      {shown.length === 0 ? <p className="panel">{t("qa.none")}</p> : (
        <ul className={s.list}>
          {shown.map((x) => (
            <li key={x.id} className={s.item}>
              <details>
                <summary className={s.q}>{x.q[lang]}<span className={s.meta}>{PRACTICE[x.area][lang]} · {fmtDate(x.askedOn)}</span></summary>
                <div className={s.a}>
                  <p>{x.a[lang]}</p>
                  <p className={s.by}>{t("qa.by")}</p>
                  <p className={s.sample}>{t("qa.sample")}</p>
                  <p className={s.own}>{t("qa.own")} <Link href="/describe/">{t("qa.ownLink")}</Link></p>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}

      <section className={`panel ${s.ask}`} aria-labelledby="qa-ask">
        <h2 id="qa-ask" className={s.h2}>{t("qa.askH")}</h2>
        <p className="small">{t("qa.rules")}</p>
        <form className="stack" noValidate onSubmit={submit}>
          <div className="field">
            <label htmlFor="qa-ask-area">{t("qa.area")}</label>
            <select id="qa-ask-area" className="select" value={askArea} onChange={(e) => setAskArea(e.target.value as PracticeArea)}>
              {PRACTICE_KEYS.map((k) => <option key={k} value={k}>{PRACTICE[k][lang]}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="qa-q">{t("qa.q")}</label>
            <p className="hint" id="qa-q-hint">{t("qa.qHint")}</p>
            <textarea id="qa-q" ref={qRef} className="textarea" style={{ minHeight: 100 }} value={q}
              aria-invalid={err ? true : undefined} aria-describedby={err ? "qa-q-hint qa-q-err" : "qa-q-hint"}
              onChange={(e) => { setQ(e.target.value); if (err) setErr(null); setSent(false); }} />
            {err && <p className="error" role="alert" id="qa-q-err">{err}</p>}
          </div>
          <p className={s.sample}>{t("qa.demo")}</p>
          <button className="btn btn-primary" type="submit">{t("qa.submit")}</button>
          {sent && <p role="status" className={s.ok}>{t("qa.sent")}</p>}
        </form>
      </section>

      {state.qa.length > 0 && (
        <section aria-labelledby="qa-mine">
          <h2 id="qa-mine" className={s.h2}>{t("qa.mine")}</h2>
          <ul className={s.list}>
            {state.qa.map((x) => {
              const m = state.qaModeration[x.id];
              return (
                <li key={x.id} className={s.item}>
                  <p className={s.mq}>{x.question}</p>
                  <p className={s.meta}>{PRACTICE[x.area as PracticeArea]?.[lang] ?? x.area} · {m ? (m.status === "approved" ? t("qa.approved") : t("qa.rejected", { reason: m.reason ?? "" })) : t("qa.pending")}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
