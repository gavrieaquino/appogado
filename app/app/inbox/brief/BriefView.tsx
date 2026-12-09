"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useBrief, useClients } from "@/lib/useLawyer";
import { decide, openMatter, simulateConfirm, undoDecision } from "@/lib/actions";
import { useDemo } from "@/lib/store";
import { partnerById } from "@/lib/data";
import { translate } from "@/lib/i18n";
import BriefCard from "@/components/BriefCard";
import BottomSheet from "@/components/BottomSheet";
import Term from "@/components/Term";
import { logStep, useTestLog } from "@/lib/testlog";
import { scenarioById } from "@/lib/scenarios";
import BriefTest from "./BriefTest";
import s from "./brief.module.css";

type Conflict = "none" | "yes" | "unsure" | null;
const REASONS = ["Conflict of interest", "Outside my practice areas", "No capacity right now", "Other"];

export default function BriefView() {
  const id = useSearchParams().get("id") ?? "";
  const brief = useBrief(id);
  const [state] = useDemo();
  const clients = useClients();
  const [conflict, setConflict] = useState<Conflict>(null);
  const [second, setSecond] = useState<Conflict>(null);
  const [mode, setMode] = useState<"ask" | "decline" | null>(null);
  const [reason, setReason] = useState(REASONS[1]);
  const [ask, setAsk] = useState("");
  const [askError, setAskError] = useState(false);
  const conflictRef = useRef<HTMLFieldSetElement>(null);
  const secondRef = useRef<HTMLFieldSetElement>(null);
  const planted = scenarioById(useTestLog().active?.scenario ?? "")?.plantedConflict === id;
  // Offer stays locked until the conflict check (rule C10), but remains focusable and
  // explains itself on click instead of being a dead, unfocusable button (D26).
  const tryOffer = (as: "paid" | "probono") => {
    if (conflict !== "none") { conflictRef.current?.querySelector("input")?.focus(); return; }
    decide(brief!, { status: "offered", acceptedAs: as });
  };
  const tryOpen = () => {
    if (second !== "none") { secondRef.current?.querySelector("input")?.focus(); return; }
    openMatter(brief!);
  };

  if (!brief) {
    return (
      <div className="stack">
        <h1>Brief not found</h1>
        <p className="muted">It may have been sent in another browser, or it went to other lawyers. You see only briefs the matching rule sent to you and the pro bono pool.</p>
        <Link className="btn" href="/app/inbox/">Back to inbox</Link>
      </div>
    );
  }

  const pool = brief.route === "pool";
  const who = pool ? (brief.partnerId ? partnerById(brief.partnerId)?.name ?? "the partner" : "the client") : "the client";
  const as = brief.acceptedAs === "probono" ? "pro bono" : "a paid matter";
  const clientName = state.contacts[brief.id]?.name ?? clients.find((c) => c.id === brief.clientId)?.name;
  const status =
    brief.status === "accepted" ? `Matter open, ${as}.` :
    brief.status === "confirmed" ? `${pool && brief.partnerId ? "The partner" : "The client"} chose you. Check the client's name, then open the matter.` :
    brief.status === "offered" ? `You offered to take this as ${as}. Waiting for ${who} to confirm.` :
    brief.status === "taken" ? "The client chose another lawyer." :
    brief.status === "declined" ? `You passed on this brief${brief.declineReason ? `: ${brief.declineReason.toLowerCase()}` : ""}.` :
    brief.status === "more-info" ? "You asked the client for more information." :
    pool ? "Pro bono pool: offer to take this matter, or leave it for another lawyer." :
    "Decide on this brief: offer to take it, ask for more, or pass.";

  const undo = <button className="btn btn-quiet" onClick={() => undoDecision(brief.id)}>Undo (demo)</button>;

  const conflictSet = (ref: React.RefObject<HTMLFieldSetElement | null>, name: string, value: Conflict, set: (v: Conflict) => void, legend: React.ReactNode, body: React.ReactNode, onPick?: (v: Exclude<Conflict, null>) => void) => (
    <fieldset className={s.conflict} ref={ref}>
      <legend className="label">{legend}</legend>
      <p className="small">{body}</p>
      {([["none", "No conflict"], ["yes", "Yes, there is a conflict"], ["unsure", "Not sure yet"]] as const).map(([v, l]) => (
        <label key={v} className={s.radio}>
          <input type="radio" name={name} checked={value === v} onChange={() => { set(v); onPick?.(v); }} />
          {l}
        </label>
      ))}
    </fieldset>
  );
  const conflictLegend = <>Check for a <Term def={translate("en", "t.conflict")}>conflict of interest</Term></>;

  let panel: React.ReactNode;
  if (brief.status === "accepted") {
    panel = (
      <div className="stack">
        <p className="small">{brief.acceptedAs === "probono"
          ? "An appointment is waiting to be scheduled. Hours you log when you close each appointment go into your ULAS log. Keep proof that the client qualifies for legal aid; the ULAS Board decides which hours count."
          : "An appointment is waiting to be scheduled. You agree the fee with the client, and they pay you directly. APPogado takes no share."}</p>
        <div className="btn-row">
          <Link className="btn btn-primary" href={`/app/matters/m/?id=${brief.id}`}>Open the matter</Link>
          <Link className="btn" href="/app/bookings/">Appointments</Link>
          {undo}
        </div>
      </div>
    );
  } else if (brief.status === "confirmed") {
    panel = (
      <div className="stack">
        {conflictSet(secondRef, "conflict2", second, setSecond, <>Second check: the client&rsquo;s name</>,
          <>The client is <strong>{clientName ?? "named in the contact details"}</strong>. Do you or your office act for anyone against this person, or have a personal link to them?</>)}
        {second !== "none" && <p className={s.lock} role="status" id="open-lock">{second === "yes" ? "You cannot open a matter with a conflict. Withdraw below; the client can choose another lawyer who offered." : "Open the matter once you confirm there is no conflict."}</p>}
        <button className="btn btn-primary" aria-disabled={second !== "none" || undefined} aria-describedby={second !== "none" ? "open-lock" : undefined} onClick={tryOpen}>Open the matter</button>
        <div className="btn-row">
          {second === "yes" && <button className="btn btn-danger" onClick={() => decide(brief, { status: "declined", declineReason: REASONS[0] })}>Withdraw my offer</button>}
          {undo}
        </div>
      </div>
    );
  } else if (brief.status === "offered") {
    panel = (
      <div className="stack">
        <p className="small">{pool && brief.partnerId
          ? `${who} confirms who takes the matter, then shares the client's contact details with you.`
          : "The client sees your card next to the cards of any other lawyer who offered, and chooses one. Only the lawyer they choose gets their contact details."}</p>
        <div className="btn-row">
          <button className="btn" onClick={() => simulateConfirm(brief)}>Simulate {pool && brief.partnerId ? "the partner's" : "the client's"} confirmation (demo)</button>
          {undo}
        </div>
      </div>
    );
  } else if (brief.status === "taken" || brief.status === "declined" || brief.status === "more-info") {
    panel = (
      <div className="stack">
        {brief.status === "taken" && <p className="small">Their contact details were not shared with you, and the brief stays redacted.</p>}
        <div className="btn-row">{undo}</div>
      </div>
    );
  } else {
    panel = (
      <div className="stack">
        {conflictSet(conflictRef, "conflict", conflict, setConflict, conflictLegend,
          <>Other side named in this brief: <strong>{brief.otherParty}</strong>. Do you or your office act for this person, or have a personal link to them?</>,
          (v) => { logStep("conflict-answered", { planted, conflictYes: v === "yes", conflictNone: v === "none", conflictUnsure: v === "unsure" }); if (v === "yes") { setMode("decline"); setReason(REASONS[0]); } })}

        {conflict !== "none" && <p className={s.lock} role="status" id="offer-lock">{conflict === "yes" ? "You cannot offer on a matter with a conflict. Pass below; the brief goes to other lawyers." : "Offering unlocks once you confirm there is no conflict."}</p>}

        <div className={s.accept}>
          {!pool && <button className="btn btn-primary" aria-disabled={conflict !== "none" || undefined} aria-describedby={conflict !== "none" ? "offer-lock" : undefined} onClick={() => tryOffer("paid")}>Offer to take it as a paid matter</button>}
          <button className="btn btn-primary" aria-disabled={conflict !== "none" || undefined} aria-describedby={conflict !== "none" ? "offer-lock" : undefined} onClick={() => tryOffer("probono")}>Offer to take it pro bono</button>
          <p className="hint">{pool && brief.partnerId ? "The partner confirms who takes it." : "The client chooses among the lawyers who offer."} Pro bono hours go into your ULAS log; they may qualify if the client is a <Term def="Under the ULAS Rules, a person who meets the legal aid eligibility test (indigency or another listed ground). APPogado does not check this; the lawyer does, and keeps the proof. The exact test is not yet confirmed here.">qualified beneficiary</Term>.{!pool && " For paid matters the client pays you directly."}</p>
        </div>

        <div className="btn-row">
          <button className="btn" aria-expanded={mode === "ask"} onClick={() => setMode(mode === "ask" ? null : "ask")}>Ask for more information</button>
          <button className="btn" aria-expanded={mode === "decline"} onClick={() => setMode(mode === "decline" ? null : "decline")}>Pass</button>
        </div>

        {mode === "ask" && (
          <form className="stack" noValidate onSubmit={(e) => { e.preventDefault(); if (ask.trim().length < 3) { setAskError(true); document.getElementById("ask")?.focus(); return; } decide(brief, { status: "more-info" }); }}>
            <div className="field">
              <label htmlFor="ask">What do you need from the client?</label>
              <p className="hint" id="ask-hint">For example: a photo of the notice, and the date the client received it.</p>
              <textarea id="ask" className="textarea" style={{ minHeight: 100 }} value={ask} aria-invalid={askError || undefined} aria-describedby={askError ? "ask-hint ask-error" : "ask-hint"}
                onChange={(e) => { setAsk(e.target.value); if (askError) setAskError(false); }} />
              {askError && <p className="error" role="alert" id="ask-error">Write what you need from the client.</p>}
            </div>
            <button className="btn" type="submit">Send question</button>
          </form>
        )}
        {mode === "decline" && (
          <form className="stack" onSubmit={(e) => { e.preventDefault(); decide(brief, { status: "declined", declineReason: reason }); }}>
            <div className="field">
              <label htmlFor="reason">Reason (the client sees only that you passed, not this reason)</label>
              <select id="reason" className="select" value={reason} onChange={(e) => setReason(e.target.value)}>
                {REASONS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <button className="btn btn-danger" type="submit">Pass on this brief</button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className={`page-in ${s.grid}`}>
      <div>
        <p className="no-print"><Link href={brief.route === "pool" && brief.status === "new" ? "/app/pool/" : "/app/inbox/"}>← {brief.route === "pool" && brief.status === "new" ? "Pro bono pool" : "Inbox"}</Link></p>
        <BriefCard brief={brief} showReceived />
        <div className="btn-row no-print" style={{ marginTop: "var(--s-3)" }}>
          <button className="btn" onClick={() => window.print()}>Print brief</button>
        </div>
        <BriefTest briefId={brief.id} />
      </div>
      <div className={`${s.side} no-print`}>
        <BottomSheet peek={<p className={s.peek} aria-live="polite">{status}</p>} openLabel="Show decision" closeLabel="Hide decision">
          {panel}
        </BottomSheet>
      </div>
    </div>
  );
}
