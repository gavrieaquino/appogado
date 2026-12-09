"use client";
// After sending (D42): who the brief went to and how each has replied. Lawyers stay anonymous to the
// client until they offer; the client stays anonymous to lawyers until they confirm one.
import Link from "next/link";
import { useDemo } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { fullName, ME_ID } from "@/lib/data";
import { findLawyer } from "@/lib/applicants";
import { repliesFor } from "@/lib/routing";
import { sendToMore } from "@/lib/actions";
import BriefCard from "@/components/BriefCard";
import s from "./sent.module.css";

export default function Sent() {
  const [state] = useDemo();
  const { t, lang } = useT();
  const last = state.sent[state.sent.length - 1];
  if (!last) {
    return (
      <div className="page-in stack">
        <h1>{t("st.none")}</h1>
        <Link className="btn btn-primary" href="/describe/">{t("rv.start")}</Link>
      </div>
    );
  }
  const chosen = state.confirmed[last.id];
  const chosenLawyer = chosen ? findLawyer(chosen, state) : undefined;
  const pool = last.route === "pool";
  const rows = pool ? [] : repliesFor(last, state);
  const offered = pool ? (state.decisions[last.id]?.status === "offered" ? 1 : 0) : rows.filter((r) => r.reply === "offered").length;
  const allOut = !pool && offered === 0 && rows.every((r) => r.reply !== "pending");
  const toMe = (last.routedTo ?? []).includes(ME_ID);
  const label = { offered: t("st.rOffered"), passed: t("st.rPassed"), pending: t("st.rPending"), asked: t("st.rAsked") };

  return (
    <div className={`page-in ${s.wrap}`}>
      <p className={s.ok} aria-hidden>✓</p>
      <h1 className={s.title}>{t("st.title")}</h1>
      <p className={s.to}>{pool ? t("st.toPb") : t("st.toN", { n: rows.length })}</p>

      {chosenLawyer ? (
        <p className={`panel ${s.chosen}`} role="status">{t("st.chosen", { name: fullName(chosenLawyer) })}</p>
      ) : pool ? (
        <div className="panel stack">
          <p>{offered ? t("st.pbOffer") : t("st.pbWait")}</p>
          {offered > 0 && <Link className="btn btn-primary" href={`/matches/?id=${last.id}`}>{t("st.see")}</Link>}
        </div>
      ) : (
        <section aria-labelledby="replies" className="panel stack">
          <h2 id="replies" className={s.h2}>{t("st.replies")}</h2>
          <ul className={s.replies}>
            {rows.map((r) => {
              const l = findLawyer(r.lawyerId, state)!;
              return (
                <li key={r.lawyerId} className={s.reply}>
                  <span className={s.who}>{r.reply === "offered" ? fullName(l) : t("st.anon")}</span>
                  <span className={`${s.state} ${s[r.reply]}`}>{label[r.reply]}</span>
                  {r.simulated && <span className={s.sim}>{t("st.sim")}</span>}
                </li>
              );
            })}
          </ul>
          {offered > 0 && <Link className="btn btn-primary" href={`/matches/?id=${last.id}`}>{t("st.see")}</Link>}
          {allOut && (
            <div className="stack">
              <p>{t("st.allPassed")}</p>
              <div className="btn-row">
                <button className="btn" onClick={() => sendToMore(last)}>{t("st.more")}</button>
                <Link className="btn btn-quiet" href="/find/">{t("h.near")}</Link>
              </div>
            </div>
          )}
        </section>
      )}

      <h2 className={s.h2}>{t("st.next")}</h2>
      <ol className={s.next}>
        <li>{t("st.n1")}</li>
        <li>{t("st.n2")}</li>
        <li>{t("st.n3")}</li>
      </ol>
      <details className={s.copy}>
        <summary>{t("rv.title")}</summary>
        <BriefCard brief={last} lang={lang} headingLevel={3} />
      </details>
      {pool || toMe ? (
        <p className={s.demo}>{!pool && <>{t("st.me")} </>}<Link href={pool ? "/app/pool/" : `/app/inbox/brief/?id=${last.id}`}>{t("st.demo")} →</Link></p>
      ) : (
        <p className={s.demo}>{t("st.notMe")}</p>
      )}
    </div>
  );
}
