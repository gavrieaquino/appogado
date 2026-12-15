// Template brief builder. Prototype only: keyword rules, not AI (decision D15). The UI says so.
import type { Brief, Lang, PracticeArea, Urgency } from "./types";
import { redact } from "./redact";
import { PRACTICE } from "./practice";

const KEYWORDS: Record<PracticeArea, string[]> = {
  labor: ["trabaho", "employer", "amo", "sweldo", "sahod", "salary", "wage", "tinanggal", "fired", "dismiss", "resign", "final pay", "13th month", "overtime"],
  family: ["asawa", "spouse", "husband", "wife", "anak", "child", "custody", "sustento", "support", "annul", "kasal", "married", "separat"],
  land: ["lupa", "land", "title", "upa", "rent", "landlord", "tenant", "evict", "palayas", "vacate", "bahay", "house", "lease"],
  consumer: ["utang", "loan", "debt", "lending", "collection", "collector", "credit card", "interest", "harass", "online lending"],
  criminal: ["nakaw", "theft", "stole", "estafa", "pulis", "police", "arrest", "kinasuhan", "complaint", "assault", "threat", "banta"],
  estate: ["mana", "inherit", "will", "testament", "namatay", "died", "deceased", "estate", "heir"],
  business: ["negosyo", "business", "contract", "kontrata", "supplier", "partnership", "dti", "sec registration", "client won't pay"],
};

const URGENT = ["bukas", "tomorrow", "today", "ngayon", "deadline", "hearing", "subpoena", "summons", "vacate", "palayas", "evict", "arrest", "banta", "threat", "within 5", "within 3", "in 5 days", "in 3 days"];
const SOON = ["next week", "susunod na linggo", "this month", "ngayong buwan", "soon", "agad"];

export function classify(text: string): PracticeArea {
  const t = text.toLowerCase();
  let best: PracticeArea = "family";
  let bestScore = -1;
  for (const [area, words] of Object.entries(KEYWORDS) as [PracticeArea, string[]][]) {
    const score = words.reduce((s, w) => s + (t.includes(w) ? 1 : 0), 0);
    if (score > bestScore) { best = area; bestScore = score; }
  }
  return best;
}

export function urgencyOf(text: string, deadline: string | null): { urgency: Urgency; reason: string } {
  const t = text.toLowerCase();
  if (deadline) return { urgency: "urgent", reason: `Client gave a date: ${deadline}.` };
  const hit = URGENT.find((w) => t.includes(w));
  if (hit) return { urgency: "urgent", reason: `Client mentions "${hit}".` };
  const soon = SOON.find((w) => t.includes(w));
  if (soon) return { urgency: "soon", reason: `Client mentions "${soon}".` };
  return { urgency: "routine", reason: "No date or deadline mentioned." };
}

export function sentences(text: string, max = 5): string[] {
  return text
    // Do not split after titles and abbreviations such as Mr., Atty., No., St.
    .split(/(?<!\b(?:Mr|Mrs|Ms|Dr|Atty|Gng|G|No|St|Sr|Jr|Brgy)\.)(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3)
    .slice(0, max)
    .map((s) => (/[.!?]$/.test(s) ? s : `${s}.`));
}

// Lawyers read briefs in the third person ("Client resigned..."), like the sample briefs.
// English only: Filipino stays as the client wrote it, and the card says "Written in Filipino".
export function thirdPerson(text: string): string {
  // A sentence with any quote mark stays exactly as written: quotes can be nested or unbalanced, and
  // putting someone else's words ("I will fire you") in the client's mouth is worse than mixed voice.
  // A sentence that starts inside an open quotation (multi-sentence or unclosed) is left alone too.
  let open = false;
  return text.split(/(?<=[.!?]|[.!?]["”])(\s+)/).map((part) => {
    const keep = open || /["“”]/.test(part);
    for (const ch of part) open = ch === "“" ? true : ch === "”" ? false : ch === '"' ? !open : open;
    return keep ? part : voiceOf(part);
  }).join("");
}

const A = "['’]"; // straight or curly apostrophe
// "I'd" + past participle means "I had"; otherwise "I would". Regular -ed plus the common irregulars.
const PARTICIPLE = "\\w+ed|been|paid|gone|done|seen|told|said|left|sent|made|had|got|gotten|given|taken|known|bought|brought|lost|spent|kept|found|heard|thought|met|lent|borrowed|won|written|signed";
// Present-tense verbs that follow "I" in intake stories; "Client" needs the -s form.
const PRESENT: Record<string, string> = { want: "wants", need: "needs", live: "lives", work: "works", owe: "owes", know: "knows", think: "thinks", feel: "feels", hope: "hopes", believe: "believes", rent: "rents", own: "owns", pay: "pays", stay: "stays", plan: "plans", wish: "wishes", worry: "worries", do: "does", go: "goes", get: "gets", earn: "earns", receive: "receives", "don't": "doesn't", "don’t": "doesn’t" };
// "I" that is a numeral or an initial, not the narrator: "Part I", "Section I", "I.D.".
const NOT_NARRATOR = "(?<!\\b(?:Part|Section|Article|Chapter|Title|Book|Annex|Exhibit|Rule|Volume|Phase|Grade|Class|Level|Schedule)\\s)";
function voiceOf(text: string): string {
  const I = `${NOT_NARRATOR}\\bI`;
  return text
    .replace(/\bAm I\b/g, "Is the client")
    .replace(/\b(Do|Did|Can|Could|Should|Will|Would|Must|May|Might|Have) I\b/g, (_, v: string) => `${v === "Do" ? "Does" : v === "Have" ? "Has" : v} the client`)
    .replace(new RegExp(`${I}(?:${A}m| am)\\b`, "g"), "Client is")
    .replace(new RegExp(`${I}(?:${A}ve| have)\\b`, "g"), "Client has")
    .replace(new RegExp(`${I}${A}ll\\b`, "g"), "Client will")
    .replace(new RegExp(`${I}${A}d (${PARTICIPLE})\\b`, "g"), "Client had $1")
    .replace(new RegExp(`${I}${A}d\\b`, "g"), "Client would")
    .replace(new RegExp(`${I} (${Object.keys(PRESENT).join("|")})\\b`, "g"), (_, v: string) => `Client ${PRESENT[v]}`)
    .replace(new RegExp(`${I}\\b(?!\\.\\w)`, "g"), "Client")
    .replace(/\bMy\b/g, "The client's")
    .replace(/\bmy\b/g, "the client's")
    .replace(/\bMe\b/g, "The client")
    .replace(/\bme\b/g, "the client");
}

// Title from what the client wants, so it names this matter rather than repeating the category.
export function titleFrom(wants: string, category: PracticeArea): string {
  const core = wants.trim()
    .replace(/^(?:I (?:want|need|would like)(?: to)?|Gusto kong|Kailangan kong|To)\s+/i, "")
    .replace(/\b(?:my|the client's)\s+/gi, "")
    .replace(/[.!?]+$/, "");
  if (core.length < 4 || core === "Not stated") return `${PRACTICE[category].en} matter`;
  const words = core.split(/\s+/);
  let short = words.length > 9 ? words.slice(0, 9).join(" ") : core;
  if (short.length > 69) { const cut = short.lastIndexOf(" ", 69); short = short.slice(0, cut > 20 ? cut : 69); } // 70 with the ellipsis
  if (short !== core) short += "…";
  return short[0].toUpperCase() + short.slice(1);
}

export type IntakeInput = { story: string; wants: string; otherParty: string; deadline: string | null; files: string[]; city: string; language: Lang; proBono: boolean };

export function buildBrief(i: IntakeInput): Brief {
  const category = classify(`${i.story} ${i.wants}`);
  const { urgency, reason } = urgencyOf(i.story, i.deadline);
  const voice = i.language === "en" ? thirdPerson : (t: string) => t;
  const clean = voice(redact(i.story));
  const wants = voice(redact(i.wants.trim()));
  return {
    id: `d${Date.now().toString(36)}`,
    receivedAt: new Date().toISOString(),
    language: i.language,
    category,
    urgency,
    urgencyReason: reason,
    title: titleFrom(redact(i.wants), category),
    facts: sentences(clean),
    wants: wants || "Not stated.",
    otherParty: i.otherParty.trim() || "Not given",
    documents: i.files,
    city: i.city,
    proBonoRequested: i.proBono,
    source: "client",
    status: "new",
    demo: true,
  };
}
