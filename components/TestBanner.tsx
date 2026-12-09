"use client";
// Shown on every page while a test session runs (grill H9). The participant can reread their
// fictional scenario card; the facilitator can end the session. Page views are logged here.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { endSession, logStep, useTestLog } from "@/lib/testlog";
import { scenarioById } from "@/lib/scenarios";
import { resetDemo, useLang } from "@/lib/store";
import s from "./TestBanner.module.css";

export default function TestBanner({ edge = false }: { edge?: boolean }) {
  const { active } = useTestLog();
  const path = usePathname() || "/";
  const lang = useLang();
  useEffect(() => { if (active) logStep("view", undefined, path); }, [active?.id, path]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!active) return null;
  const sc = scenarioById(active.scenario);
  const l = active.kind === "lawyer" ? "en" : lang;
  return (
    <div className={`${s.bar} no-print`} data-edge={edge || undefined} role="region" aria-label="Test session">
      <p className={s.line}>
        <strong>Test session {active.participant}</strong>
        <span>{sc?.title[l]}</span>
      </p>
      <details className={s.card}>
        <summary>{l === "fil" ? "Basahin ang kard" : "Read the card"}</summary>
        <p>{sc?.card[l]}</p>
        <p className={s.small}>{l === "fil"
          ? "Kathang-isip ang kuwentong ito. Itinatala lang ng test kung aling hakbang ang naabot mo at kailan, hindi ang tina-type mo."
          : "This story is fictional. The test records only which steps you reached and when, never what you type."}</p>
      </details>
      <Link className={s.end} href="/admin/test/" onClick={() => { endSession(); resetDemo(); }}>End session</Link>
    </div>
  );
}
