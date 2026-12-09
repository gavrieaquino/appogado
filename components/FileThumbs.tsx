"use client";
// Photos and PDFs a client attached (D48), read back from this browser's IndexedDB. Shown to the client
// while writing, and to the lawyer only once the client chose them (the matter page).
import { useEffect, useState } from "react";
import type { Attachment } from "@/lib/types";
import { attachmentLabels, getFile } from "@/lib/files";
import s from "./FileThumbs.module.css";

export default function FileThumbs({ list, onRemove, removeLabel = "Remove" }: { list: Attachment[]; onRemove?: (id: string) => void; removeLabel?: string }) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const key = list.map((a) => a.id).join(",");
  useEffect(() => {
    let live = true;
    const made: string[] = [];
    Promise.all(list.map(async (a) => {
      const b = await getFile(a.id);
      if (!b) return [a.id, ""] as const;
      const u = URL.createObjectURL(b); made.push(u);
      return [a.id, u] as const;
    })).then((pairs) => { if (live) setUrls(Object.fromEntries(pairs)); });
    return () => { live = false; made.forEach((u) => URL.revokeObjectURL(u)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const labels = attachmentLabels(list);
  if (!list.length) return null;
  return (
    <ul className={s.list}>
      {list.map((a, i) => (
        <li key={a.id} className={s.item}>
          {a.kind === "photo"
            // eslint-disable-next-line @next/next/no-img-element
            ? (urls[a.id] ? <img className={s.img} src={urls[a.id]} alt={labels[i]} /> : <span className={s.ph} aria-hidden>…</span>)
            : <span className={s.pdf} aria-hidden>PDF</span>}
          <span className={s.cap}>
            {a.kind === "pdf" && urls[a.id] ? <a href={urls[a.id]} target="_blank" rel="noreferrer">{labels[i]}</a> : labels[i]}
            <span className="hint"> · {Math.max(1, Math.round(a.size / 1024))} KB</span>
            {urls[a.id] === "" && <span className="hint"> · not on this device</span>}
          </span>
          {onRemove && <button type="button" className="btn btn-quiet" onClick={() => onRemove(a.id)}>{removeLabel} <span className="sr-only">{labels[i]}</span></button>}
        </li>
      ))}
    </ul>
  );
}
