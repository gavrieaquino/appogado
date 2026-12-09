// General legal information for the client assistant: keyword match over data/faq.json.
// Rule C5: questions asking what to do in the person's own case get no answer, only a route to a lawyer.
import faqJson from "@/data/faq.json";
import type { Lang, PracticeArea } from "../types";

export type Faq = {
  id: string;
  area: PracticeArea | null;
  keys: string[];
  q: Record<Lang, string>;
  a: Record<Lang, string>;
  help: Record<Lang, string>;
  reviewed: boolean;
};

export const FAQ = faqJson.items as Faq[];
export const faqById = (id: string) => FAQ.find((f) => f.id === id);

/** "Should I…", "will I win", "what do I do": asks for advice on a specific case. */
const ADVICE = /(?:^|[.?!]\s*)(?:should|shall) i\b|\b(should i (?:sue|file|sign|accept|pay|leave|report|go)|do i have a case|will i win|can i win|what (should|do|can) i do|what are my chances|is it worth|dapat ba( akong)?|ano ang dapat kong|ano'?ng gagawin ko|mananalo ba|may laban ba|kakasuhan ko ba|idedemanda ko ba)\b/i;
export const asksForAdvice = (text: string) => ADVICE.test(text);

/** Best matching entry, or null. Longer keywords count more, so "final pay" beats "pay". */
export function matchFaq(text: string): Faq | null {
  const t = ` ${text.toLowerCase()} `;
  let best: Faq | null = null;
  let bestScore = 0;
  for (const f of FAQ) {
    const score = f.keys.reduce((s, k) => s + (t.includes(k) ? k.split(" ").length + 1 : 0), 0);
    if (score > bestScore) { best = f; bestScore = score; }
  }
  return best;
}

/** Common questions offered as chips when the person enters question mode. */
export const STARTERS = ["final-pay", "eviction", "online-lending", "free-legal-aid"];
