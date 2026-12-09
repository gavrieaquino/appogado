"use client";
// Client assistant (decision D34): tell the problem as a chat, or ask a general question. Intake
// ends in the same brief review as the form (/describe/review/), so it leads to a brief in a
// lawyer's inbox (problem constraint 2). Scripted: keyword rules in the browser, nothing is sent.
import { logStep } from "@/lib/testlog";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { update, useDemo, readLang } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { buildBrief } from "@/lib/brief";
import { clientEngine, START } from "@/lib/chat/client";
import type { ChatAction, Turn } from "@/lib/chat/types";
import type { ClientState } from "@/lib/chat/client";
import ChatPanel from "@/components/Chat/ChatPanel";
import { toTurns, useChat } from "@/components/Chat/useChat";
import Notice from "@/components/Notice";
import Icon from "@/components/Icon";
import s from "./ask.module.css";

const fresh = () => toTurns(clientEngine.start({ lang: readLang(), consentGiven: false }));

export default function Ask() {
  const router = useRouter();
  const [demo, set] = useDemo();
  const { t, lang } = useT();
  const saved = demo.chat.client;

  // Start a conversation once the stored state is known (reads the store, not the first render).
  useEffect(() => {
    update((x) => (x.chat.client ? x : { ...x, chat: { ...x.chat, client: { turns: fresh(), state: START } } }));
  }, []);

  const save = (turns: Turn[], state: ClientState) => set((x) => ({ ...x, chat: { ...x.chat, client: { turns, state } } }));

  const onAction = (a: ChatAction) => {
    if (a.type === "consent") { set((x) => ({ ...x, consent: a.consent })); logStep("consent-given", { viaChat: true }); }
    if (a.type === "handoff") {
      set((x) => ({ ...x, intake: a.intake, draft: buildBrief(a.intake) }));
      logStep("chat-handoff", { fil: lang === "fil" });
      logStep("brief-made", { viaChat: true });
      router.push("/describe/review/");
    }
    if (a.type === "to-form") {
      set((x) => ({ ...x, intake: a.intake }));
      router.push("/describe/");
    }
  };

  const { busy, send } = useChat<ClientState>({
    turns: saved?.turns ?? [],
    state: saved?.state ?? START,
    run: (state, input) => clientEngine.reply(state, input, { lang, consentGiven: !!demo.consent }),
    save,
    onAction,
  });

  return (
    <div className={`page-in ${s.page}`}>
      <header className={s.head}>
        <p className="eyebrow">{t("ask.kicker")}</p>
        <h1 className={s.title}>{t("ask.title")}</h1>
        <p className={s.lead}>{t("ask.lead")}</p>
      </header>
      <ChatPanel
        turns={saved?.turns ?? []}
        busy={busy}
        ready={!!saved}
        onSend={send}
        onRestart={() => save(fresh(), START)}
        lang={lang === "fil" ? "fil" : "en"}
        labels={{
          title: t("ask.panel"), scripted: t("ask.scripted"), input: t("ask.input"), placeholder: t("ask.placeholder"),
          send: t("ask.send"), restart: t("ask.restart"), typing: t("ask.typing"), empty: t("ask.empty"),
          you: t("ask.you"), bot: t("ask.bot"), noticeShort: t("ask.noticeShort"),
        }}
      />
      <p className={s.alt}><Link href="/describe/">{t("ask.form")}<Icon name="arrow" size={16} className="arrow" /></Link></p>
      <p className={s.alt}><Link href="/qa/">{t("ask.qa")}<Icon name="arrow" size={16} className="arrow" /></Link></p>
      <Notice />
    </div>
  );
}
