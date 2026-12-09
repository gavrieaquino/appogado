"use client";
// Runs a ChatEngine for a page: appends the person's turn, waits a short beat (none under reduced
// motion), appends the reply, and hands any actions to the page. Transcripts live in the demo store.
import { useCallback, useRef, useState } from "react";
import type { ChatAction, ChatInput, Reply, Turn } from "@/lib/chat/types";

let n = 0;
export const turnId = () => `t${Date.now().toString(36)}${(n++).toString(36)}`;
export const toTurns = <S,>(r: Reply<S>): Turn[] => r.messages.map((m) => ({ ...m, id: turnId(), role: "bot" as const }));

export function useChat<S>(opts: {
  turns: Turn[];
  state: S;
  run: (state: S, input: ChatInput) => Promise<Reply<S>>;
  save: (turns: Turn[], state: S) => void;
  onAction?: (a: ChatAction) => void;
}) {
  const [busy, setBusy] = useState(false);
  const o = useRef(opts);
  o.current = opts;

  const send = useCallback(async (input: ChatInput) => {
    const { turns, state, run, save } = o.current;
    const mine: Turn = { id: turnId(), role: "user", text: input.label ?? input.text ?? "" };
    const withMine = [...turns, mine];
    save(withMine, state);
    setBusy(true);
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [r] = await Promise.all([run(state, input), new Promise((res) => setTimeout(res, reduce ? 0 : 450))]);
    save([...withMine, ...toTurns(r)], r.state);
    setBusy(false);
    r.actions?.forEach((a) => o.current.onAction?.(a));
  }, []);

  return { busy, send };
}
