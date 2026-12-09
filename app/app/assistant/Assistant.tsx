"use client";
// Lawyer assistant (decision D34): questions about the lawyer's own ULAS hours, briefs, bookings and
// firm, answered from the same data and rules as the screens. Scripted, not AI. English only (D18).
import { useEffect, useMemo } from "react";
import { update, useDemo } from "@/lib/store";
import { useBookings, useBriefs, useClients, useHours, useMatters, usePool } from "@/lib/useLawyer";
import { demoToday } from "@/lib/demo";
import { lawyerEngine, type LawyerState } from "@/lib/chat/lawyer";
import type { Turn } from "@/lib/chat/types";
import ChatPanel from "@/components/Chat/ChatPanel";
import { toTurns, useChat } from "@/components/Chat/useChat";
import s from "./assistant.module.css";

const fresh = () => toTurns(lawyerEngine.start({ briefs: [], hours: [], bookings: [], today: demoToday() }));

export default function Assistant() {
  const [demo, set] = useDemo();
  const briefs = useBriefs();
  const pool = usePool();
  const matters = useMatters();
  const clients = useClients();
  const hours = useHours();
  const bookings = useBookings();
  const ctx = useMemo(() => ({ briefs, hours, bookings, today: demoToday(), ulasMode: demo.ulasMode, pool, matters, clients }), [briefs, hours, bookings, demo.ulasMode, pool, matters, clients]);
  const saved = demo.chat.lawyer;

  useEffect(() => {
    update((x) => (x.chat.lawyer ? x : { ...x, chat: { ...x.chat, lawyer: { turns: fresh() } } }));
  }, []);

  const save = (turns: Turn[]) => set((x) => ({ ...x, chat: { ...x.chat, lawyer: { turns } } }));
  const { busy, send } = useChat<LawyerState>({
    turns: saved?.turns ?? [],
    state: {},
    run: (state, input) => lawyerEngine.reply(state, input, ctx),
    save: (turns) => save(turns),
  });

  return (
    <div className={`page-in ${s.page}`}>
      <header className={s.head}>
        <p className="eyebrow">Sample lawyer</p>
        <h1 className={s.title}>Assistant</h1>
        <p className={s.lead}>Quick answers from your own APPogado data, with a link to the screen that shows the detail. It follows a script and reads nothing outside this browser.</p>
      </header>
      <ChatPanel
        turns={saved?.turns ?? []}
        busy={busy}
        ready={!!saved}
        onSend={send}
        onRestart={() => save(fresh())}
        lang="en"
        labels={{
          title: "APPogado assistant", scripted: "Scripted, not AI", input: "Your question", placeholder: "Ask about hours, briefs, bookings or your firm",
          send: "Send", restart: "Start over", typing: "The assistant is writing", empty: "Type a question first, or choose one of the options.",
          you: "You", bot: "Assistant",
        }}
      />
    </div>
  );
}
