"use client";
// The client chooses among the lawyers who offered (D42, rule C9). Identical factual cards (C2, C3);
// order is distance from the barangay the client chose, else name. Never touched by payment.
import { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDemo } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { fullName, ME_ID, officeById, placeByName } from "@/lib/data";
import { findLawyer } from "@/lib/applicants";
import { distanceKm, fmtKm } from "@/lib/geo";
import { PRACTICE } from "@/lib/practice";
import { repliesFor } from "@/lib/routing";
import { confirmLawyer } from "@/lib/actions";
import LawyerCard from "@/components/LawyerCard";
import type { Lawyer } from "@/lib/types";
import s from "./matches.module.css";

const PHONE = /^(\+?63|0)9\d{2}[\s-]?\d{3}[\s-]?\d{4}$/;

export default function Matches() {
  const id = useSearchParams().get("id") ?? "";
  const [state] = useDemo();
  const { t, lang } = useT();
  const [choosing, setChoosing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState<{ name?: boolean; phone?: boolean }>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  const brief = state.sent.find((b) => b.id === id);
  if (!brief) {
    return (
      <div className="page-in stack">
        <h1>{t("mt.title")}</h1>
        <p>{t("st.none")}</p>
        <Link className="btn btn-primary" href="/describe/">{t("rv.start")}</Link>
      </div>
    );
  }

  const offers: { lawyer: Lawyer; as?: "paid" | "probono" }[] = brief.route === "pool"
    ? (["offered", "confirmed", "accepted"].includes(state.decisions[brief.id]?.status ?? "") ? [{ lawyer: findLawyer(ME_ID, state)!, as: "probono" as const }] : [])
    : repliesFor(brief, state).filter((r) => r.reply === "offered").map((r) => ({ lawyer: findLawyer(r.lawyerId, state)!, as: r.acceptedAs }));

  const near = placeByName(state.sentNear[brief.id]);
  const kmOf = (l: Lawyer) => { const o = officeById(l.officeId); return near && o ? distanceKm(near, o) : null; };
  const sorted = [...offers].sort((a, b) => {
    const ka = kmOf(a.lawyer), kb = kmOf(b.lawyer);
    if (ka !== null && kb !== null && Math.round(ka) !== Math.round(kb)) return ka - kb;
    return a.lawyer.surname.localeCompare(b.lawyer.surname) || a.lawyer.firstName.localeCompare(b.lawyer.firstName);
  });
  const chosen = state.confirmed[brief.id];

  function submit(lawyerId: string) {
    const e = { name: name.trim().length < 2, phone: !PHONE.test(phone.trim()) };
    setErr(e);
    if (e.name) return nameRef.current?.focus();
    if (e.phone) return phoneRef.current?.focus();
    confirmLawyer(brief!.id, lawyerId, { name: name.trim(), phone: phone.trim() });
    setChoosing(null);
  }

  return (
    <div className={`page-in ${s.wrap}`}>
      <p><Link href="/sent/">← {t("mt.back")}</Link></p>
      <h1>{t("mt.title")}</h1>
      <p className={s.lead}>{t("mt.lead", { area: PRACTICE[brief.category][lang] })}</p>
      {sorted.length > 0 && <p className={s.order}>{near ? t("mt.orderNear", { place: near.name }) : t("mt.orderAz")}</p>}

      {chosen && (
        <p className={`panel ${s.chosen}`} role="status">{t("st.chosen", { name: fullName(findLawyer(chosen, state)!) })}</p>
      )}

      {sorted.length === 0 ? (
        <p className="panel">{t("mt.none")}</p>
      ) : (
        <ul className={s.list}>
          {sorted.map(({ lawyer, as }) => {
            const km = kmOf(lawyer);
            const nm = fullName(lawyer);
            const open = choosing === lawyer.id;
            return (
              <li key={lawyer.id}>
                <LawyerCard lawyer={lawyer} lang={lang} away={km !== null ? fmtKm(km) : undefined} note={as === "probono" ? t("mt.feePb") : t("mt.feePaid")}>
                  {chosen ? null : open ? (
                    <form className={s.form} noValidate onSubmit={(e) => { e.preventDefault(); submit(lawyer.id); }}>
                      <h3 className={s.h3}>{t("mt.contact", { name: nm })}</h3>
                      <p className={s.small}>{t("mt.contactLead")}</p>
                      <label htmlFor={`n-${lawyer.id}`}>{t("mt.name")}</label>
                      <input id={`n-${lawyer.id}`} ref={nameRef} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={err.name || undefined} aria-describedby={err.name ? `ne-${lawyer.id}` : undefined} />
                      {err.name && <p id={`ne-${lawyer.id}`} className={s.err}>{t("mt.nameErr")}</p>}
                      <label htmlFor={`p-${lawyer.id}`}>{t("mt.phone")}</label>
                      <input id={`p-${lawyer.id}`} ref={phoneRef} type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={err.phone || undefined} aria-describedby={err.phone ? `pe-${lawyer.id}` : undefined} />
                      {err.phone && <p id={`pe-${lawyer.id}`} className={s.err}>{t("mt.phoneErr")}</p>}
                      <p className={s.demo}>{t("mt.demoPrivacy")}</p>
                      <button className="btn btn-primary" type="submit">{t("mt.confirm")}</button>
                    </form>
                  ) : (
                    <button className="btn btn-primary" onClick={() => { setChoosing(lawyer.id); setErr({}); }}>{t("mt.choose", { name: nm })}</button>
                  )}
                </LawyerCard>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
