"use client";
// Brief-decision test (grill H11, experiment E2). Shown only during a lawyer test session. Times how
// long the lawyer takes and asks whether the one-page brief was enough. Checkboxes only: reasons are
// said aloud and noted by the facilitator outside the app, so no typed text is logged (H17).
import { useEffect, useRef, useState } from "react";
import { logStep, useTestLog } from "@/lib/testlog";
import { scenarioById } from "@/lib/scenarios";
import s from "./brief.module.css";

export const MISSING = [
  ["dates", "Dates and deadlines"],
  ["amounts", "Amounts of money"],
  ["documents", "Documents or photos"],
  ["otherSide", "Details about the other side"],
  ["goal", "What the client wants"],
  ["history", "What the client already did"],
] as const;

export default function BriefTest({ briefId }: { briefId: string }) {
  const { active } = useTestLog();
  const opened = useRef(Date.now());
  const [could, setCould] = useState<boolean | null>(null);
  const [miss, setMiss] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);
  const [tried, setTried] = useState(false);
  const lawyerSession = active?.kind === "lawyer";
  const planted = scenarioById(active?.scenario ?? "")?.plantedConflict === briefId;

  useEffect(() => {
    opened.current = Date.now();
    setCould(null); setMiss({}); setSaved(false); setTried(false);
    if (lawyerSession) logStep("brief-opened", { planted });
  }, [briefId, lawyerSession]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!lawyerSession) return null;
  const save = () => {
    if (could === null) { setTried(true); document.getElementById("bt-yes")?.focus(); return; }
    const flags = Object.fromEntries(MISSING.map(([k]) => [`miss${k[0].toUpperCase()}${k.slice(1)}`, !!miss[k]]));
    logStep("brief-judged", { seconds: (Date.now() - opened.current) / 1000, couldDecide: could, planted, missingCount: Object.values(miss).filter(Boolean).length, ...flags });
    setSaved(true);
  };
  return (
    <section className={s.test} aria-labelledby="bt-h">
      <h2 id="bt-h" className={s.testH}>Test question</h2>
      <fieldset className={s.testSet}>
        <legend>Could you decide on this matter from this page alone?</legend>
        <label className={s.radio}><input id="bt-yes" type="radio" name="bt-could" checked={could === true} onChange={() => setCould(true)} aria-describedby={tried && could === null ? "bt-err" : undefined} /> Yes</label>
        <label className={s.radio}><input type="radio" name="bt-could" checked={could === false} onChange={() => setCould(false)} /> No, I would need to call the client first</label>
      </fieldset>
      <fieldset className={s.testSet}>
        <legend>What is missing? Tick all that apply.</legend>
        {MISSING.map(([k, label]) => (
          <label key={k} className={s.radio}><input type="checkbox" checked={!!miss[k]} onChange={(e) => setMiss({ ...miss, [k]: e.target.checked })} /> {label}</label>
        ))}
      </fieldset>
      {tried && could === null && <p className="error" role="alert" id="bt-err">Choose yes or no first.</p>}
      <p className="hint">Say your reasons aloud; the facilitator notes them outside the app. The test records your answers and the time, not text.</p>
      <button className="btn" onClick={save}>{saved ? "Saved. Save again" : "Save test answer"}</button>
      {saved && <p className="small" role="status">Answer saved for this session.</p>}
    </section>
  );
}
