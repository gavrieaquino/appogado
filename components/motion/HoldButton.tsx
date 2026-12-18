"use client";
import { useRef, useState, type ReactNode } from "react";
import s from "./motion.module.css";

// Hold to confirm (motion pattern 2): press and hold for `ms`; a fill sweeps across, then onConfirm runs.
// Keyboard: hold Space or Enter the same way. Releasing early cancels. Reduced motion: the fill still
// shows progress (it is information), but without easing.
export default function HoldButton({ onConfirm, children, ms = 900, className = "", label }: { onConfirm: () => void; children: ReactNode; ms?: number; className?: string; label: string }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | null>(null);
  const start = () => {
    if (timer.current) return;
    setHolding(true);
    timer.current = window.setTimeout(() => { timer.current = null; setHolding(false); onConfirm(); }, ms);
  };
  const stop = () => { if (timer.current) { clearTimeout(timer.current); timer.current = null; } setHolding(false); };
  return (
    <button type="button" className={`${s.hold} ${className}`} data-holding={holding || undefined} style={{ "--hold-ms": `${ms}ms` } as React.CSSProperties}
      aria-label={label} title={label}
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }}
      onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(); }}>
      <span className={s.fill} aria-hidden />
      {children}
    </button>
  );
}
