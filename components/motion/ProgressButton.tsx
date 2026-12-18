"use client";
import { useState, type ReactNode } from "react";
import s from "./motion.module.css";

// Button to progress (motion pattern 6): on click the label gives way to a bar that fills, then a
// tick, then `onDone` runs. The button keeps its size, so nothing around it moves. The live region
// says what is happening for screen readers. Reduced motion: the same steps, without easing.
export default function ProgressButton({ onDone, children, busy, done, ms = 900, className = "btn btn-primary", ...rest }:
  { onDone: () => void; children: ReactNode; busy: string; done: string; ms?: number; className?: string } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children">) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const go = () => {
    if (state !== "idle") return;
    setState("busy");
    window.setTimeout(() => { setState("done"); window.setTimeout(onDone, 320); }, ms);
  };
  return (
    <button type="button" {...rest} className={`${className} ${s.prog}`} data-state={state} style={{ "--prog-ms": `${ms}ms` } as React.CSSProperties} onClick={go} aria-busy={state === "busy" || undefined}>
      <span className={s.label}>{children}</span>
      <span className={s.track} aria-hidden><span className={s.bar} /></span>
      <span className={s.tick} aria-hidden>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </span>
      <span className="sr-only" aria-live="polite">{state === "busy" ? busy : state === "done" ? done : ""}</span>
    </button>
  );
}
