"use client";
import { useEffect } from "react";

// Magnetic primary buttons (motion pattern 3). One delegated listener for every .btn-primary:
// the button leans up to 6 px toward the pointer and settles back on leave. Fine pointers only,
// never under prefers-reduced-motion. Transform only, so layout never moves.
export default function Magnetic() {
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!mq.matches) return;
    let cur: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(".btn-primary");
      if (cur && cur !== el) { cur.style.removeProperty("--mx"); cur.style.removeProperty("--my"); cur = null; }
      if (!el) return;
      cur = el;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      el.style.setProperty("--mx", `${(dx * 6).toFixed(1)}px`);
      el.style.setProperty("--my", `${(dy * 4).toFixed(1)}px`);
    };
    const leave = () => { if (cur) { cur.style.removeProperty("--mx"); cur.style.removeProperty("--my"); cur = null; } };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => { document.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); };
  }, []);
  return null;
}
