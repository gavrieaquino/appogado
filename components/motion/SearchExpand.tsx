"use client";
import { useRef, useState } from "react";
import s from "./motion.module.css";

// Search expand (motion pattern 8): a 44 px search button grows into a field. Escape or an empty
// blur closes it. The input is always in the DOM with a label, so it is a real search field.
export default function SearchExpand({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const [open, setOpen] = useState(!!value);
  const inp = useRef<HTMLInputElement>(null);
  return (
    <div className={s.search} data-open={open || undefined} role="search">
      <button type="button" className={s.searchBtn} aria-label={label} aria-expanded={open} onClick={() => { setOpen(true); requestAnimationFrame(() => inp.current?.focus()); }}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
      </button>
      <input ref={inp} className={s.searchIn} type="search" aria-label={label} placeholder={label} value={value} tabIndex={open ? 0 : -1}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Escape") { onChange(""); setOpen(false); } }}
        onBlur={() => { if (!value) setOpen(false); }} />
    </div>
  );
}
