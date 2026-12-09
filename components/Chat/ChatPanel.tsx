"use client";
// Chat panel shared by the client assistant (/ask) and the lawyer assistant (/app/assistant).
// The transcript is a live log; chips are real buttons and only the latest set is active; the
// textarea sends on Enter (Shift+Enter for a new line). Scroll follows new messages unless the
// person has scrolled up to read. Hero motion: each new message springs in (D31).
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { LABEL } from "@/lib/redact";
import type { ChatInput, Turn } from "@/lib/chat/types";
import Icon from "@/components/Icon";
import s from "./chat.module.css";

export type ChatLabels = { title: string; scripted: string; input: string; placeholder: string; send: string; restart: string; typing: string; empty: string; you: string; bot: string; noticeShort?: string };

type Props = { turns: Turn[]; busy: boolean; ready: boolean; onSend: (input: ChatInput) => void; onRestart: () => void; labels: ChatLabels; lang?: string };

export default function ChatPanel({ turns, busy, ready, onSend, onRestart, labels, lang }: Props) {
  const [text, setText] = useState("");
  const [empty, setEmpty] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const pinned = useRef(true);

  // Follow new messages when the reader is at the bottom; leave them alone when they scrolled up.
  useLayoutEffect(() => {
    const el = log.current;
    if (el && pinned.current) el.scrollTop = el.scrollHeight;
  }, [turns.length, busy]);

  const onScroll = () => {
    const el = log.current;
    if (el) pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
  };

  const send = (input: ChatInput) => {
    if (busy) return;
    pinned.current = true;
    onSend(input);
    // Typed answers keep focus in the box; a tapped chip disappears, so focus goes to the conversation
    // (on phones this also keeps the keyboard closed).
    if (input.chip) log.current?.focus({ preventScroll: true }); else box.current?.focus();
  };

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const v = text.trim();
    if (busy) return; // keep the text; it can be sent once the reply is in
    if (!v) { setEmpty(true); box.current?.focus(); return; }
    setEmpty(false);
    setText("");
    send({ text: v });
  };

  const last = turns[turns.length - 1];

  return (
    <section className={s.panel} aria-label={labels.title}>
      <header className={s.bar}>
        <span className={s.who}><span className={s.avatar} aria-hidden><Icon name="chat" size={18} /></span>{labels.title}</span>
        <span className={s.scripted}>{labels.scripted}</span>
        <button type="button" className={`btn btn-sm ${s.restart}`} onClick={onRestart}><Icon name="reset" size={16} /><span className={s.restartText}>{labels.restart}</span></button>
      </header>

      <div ref={log} className={s.log} role="log" aria-live="polite" aria-relevant="additions" aria-busy={!ready} onScroll={onScroll} tabIndex={0} aria-label={labels.title} lang={lang}>
        {!ready && <div className={s.skel} aria-hidden><span className="skel" /><span className="skel" /></div>}
        <ol className={s.list}>
          {turns.map((m) => (
            <li key={m.id} className={`${s.row} ${m.role === "user" ? s.mine : ""} ${s.enter}`}>
              <span className="sr-only">{m.role === "user" ? labels.you : labels.bot}: </span>
              <div className={`${s.bubble} ${m.role === "user" ? s.user : s.bot} ${m.tone === "danger" ? s.danger : ""}`}>
                {m.text.split("\n").map((line, k) => <p key={k}>{line}</p>)}
                {m.card?.kind === "rows" && (
                  <dl className={s.rows}>{m.card.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                )}
                {m.card?.kind === "redaction" && (
                  <p className={s.redact}>{m.card.segments.map((x, k) => x.kind
                    ? <mark key={k} className={s.mark}><s className={s.orig}>{x.text}</s> <span className={s.lbl}>{LABEL[x.kind]}</span></mark>
                    : <span key={k}>{x.text}</span>)}</p>
                )}
                {m.card?.kind === "draft" && <p className={s.draft}>{m.card.note}</p>}
                {m.links?.length ? (
                  <ul className={s.links}>{m.links.map((l) => <li key={l.href}><Link href={l.href}>{l.label}<Icon name="arrow" size={16} className="arrow" /></Link></li>)}</ul>
                ) : null}
              </div>
              {m.role === "bot" && m === last && m.chips?.length && !busy ? (
                <div className={s.chips} role="group" aria-label="Suggested replies">
                  {m.chips.map((c) => <button key={c.id} type="button" className={`${s.chip} press`} onClick={() => send({ chip: c.id, label: c.label })}>{c.label}</button>)}
                </div>
              ) : null}
            </li>
          ))}
        </ol>
        {busy && <p className={s.typing}><span className={s.dots} aria-hidden><i /><i /><i /></span><span className="sr-only">{labels.typing}</span></p>}
      </div>

      <form className={s.form} onSubmit={submit} noValidate>
        {labels.noticeShort && <p className={s.noticeShort}>{labels.noticeShort}</p>}
        <label htmlFor="chat-input" className="sr-only">{labels.input}</label>
        <div className={s.field}>
          <textarea
            ref={box} id="chat-input" className={s.input} rows={1} value={text} placeholder={labels.placeholder}
            aria-invalid={empty || undefined} aria-describedby={empty ? "chat-empty" : undefined}
            onChange={(e) => { setText(e.target.value); if (empty) setEmpty(false); }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
          />
          <button type="submit" className={`btn btn-primary ${s.send}`} aria-disabled={busy || undefined}>
            <Icon name="send" size={18} /><span className={s.sendText}>{labels.send}</span>
          </button>
        </div>
        {empty && <p className="error" id="chat-empty" role="alert">{labels.empty}</p>}
      </form>
    </section>
  );
}
