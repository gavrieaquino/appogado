// Chat assistant contract (decision D34). The prototype engine is scripted (keyword rules in the
// browser, nothing is sent anywhere). A Claude-backed engine can replace it later by implementing
// the same ChatEngine interface on a server, once open item M7 is resolved. See docs/chat.md.
import type { IntakeInput } from "../brief";
import type { Segment } from "../redact";
import type { Lang } from "../types";

export type Chip = { id: string; label: string };
export type ChatLink = { href: string; label: string };

/** Extra content under a bot message. */
export type Card =
  | { kind: "rows"; rows: [string, string][] }
  | { kind: "redaction"; segments: Segment[]; found: number }
  | { kind: "draft"; note: string };

export type BotMessage = { text: string; chips?: Chip[]; links?: ChatLink[]; card?: Card; tone?: "danger" };

/** What the page must do after a reply. */
export type ChatAction =
  | { type: "consent"; consent: { store: true; read: true; share: true } }
  | { type: "handoff"; intake: IntakeInput }
  | { type: "to-form"; intake: IntakeInput };

export type Turn = BotMessage & { id: string; role: "user" | "bot" };
export type ChatInput = { text?: string; chip?: string; label?: string };
export type Reply<S> = { state: S; messages: BotMessage[]; actions?: ChatAction[] };

export interface ChatEngine<S, C> {
  start(ctx: C): Reply<S>;
  reply(state: S, input: ChatInput, ctx: C): Promise<Reply<S>>;
}

export type ClientCtx = { lang: Lang; consentGiven: boolean };
