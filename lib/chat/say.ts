// What the scripted client assistant says, in English and Filipino. Filipino is a DRAFT
// translation (open item M9). Words follow docs/words.md: "brief", "lawyer", "pro bono".
import type { Lang, PracticeArea } from "../types";

type E = { en: string; fil: string };
const S = {
  hello: { en: "Hi. I am the APPogado assistant. I can help you tell your problem so it becomes a one-page brief for a lawyer, or answer a general question about the law.", fil: "Kumusta. Ako ang APPogado assistant. Matutulungan kitang ikuwento ang problema mo para maging isang pahinang buod para sa abogado, o sagutin ang pangkalahatang tanong tungkol sa batas." },
  helloNote: { en: "I follow a script and give general information only. I am not a lawyer and I cannot tell you what to do in your case.", fil: "Sumusunod ako sa script at pangkalahatang impormasyon lang ang ibinibigay ko. Hindi ako abogado at hindi ko masasabi kung ano ang dapat mong gawin sa kaso mo." },
  chipTell: { en: "Tell my problem", fil: "Ikuwento ang problema ko" },
  chipAsk: { en: "Ask a question", fil: "Magtanong" },
  chipAskAnother: { en: "Ask another question", fil: "Magtanong ulit" },
  chipSkip: { en: "Skip", fil: "Laktawan" },
  chipYes: { en: "Yes", fil: "Oo" },
  chipNo: { en: "No", fil: "Hindi" },
  chipNoDate: { en: "No date", fil: "Walang petsa" },
  chipExample: { en: "Use an example story", fil: "Gumamit ng halimbawang kuwento" },
  chipMake: { en: "Make my brief", fil: "Gawin ang buod ko" },
  chipForm: { en: "Edit in the form", fil: "Baguhin sa form" },
  chipRestart: { en: "Start again", fil: "Magsimula ulit" },
  chipMore: { en: "Ask for free help (pro bono)", fil: "Humingi ng libreng tulong (pro bono)" },

  consentIntro: { en: "First, three questions about your information. You choose each one. Everything in this prototype stays in this browser.", fil: "Una, tatlong tanong tungkol sa impormasyon mo. Ikaw ang pipili sa bawat isa. Nasa browser na ito lang ang lahat sa prototype na ito." },
  consentNo: { en: "Understood. A brief can only be made and sent with a yes to all three, so I will stop here. You can still ask general questions.", fil: "Naiintindihan ko. Makakagawa at makakapagpadala lang ng buod kung oo sa tatlo, kaya hihinto ako rito. Puwede ka pa ring magtanong ng pangkalahatang tanong." },
  consentDone: { en: "Thank you.", fil: "Salamat." },

  askStory: { en: "What happened? Write it the way you would tell a friend, and include dates if you know them.", fil: "Ano ang nangyari? Isulat na parang ikinukuwento mo sa kaibigan, at isama ang mga petsa kung alam mo." },
  storyShort: { en: "Please write at least one full sentence about what happened.", fil: "Sumulat ng kahit isang buong pangungusap tungkol sa nangyari." },
  heard: { en: "Thank you. This sounds like a {area} matter.", fil: "Salamat. Mukhang usaping {area} ito." },
  askWants: { en: "What do you want to happen?", fil: "Ano ang gusto mong mangyari?" },
  askOther: { en: "Who is on the other side? Only the lawyer you choose sees this, so they can check they do not already act for that person.", fil: "Sino ang nasa kabilang panig? Ang abogadong pipiliin mo lang ang makakakita nito, para masuri nilang hindi nila kinakatawan ang taong iyon." },
  askDeadline: { en: "Is there a date something must happen by, like a hearing or a notice to leave? Type the date, or choose No date.", fil: "May petsa ba na dapat may mangyari, gaya ng hearing o notice na umalis? I-type ang petsa, o piliin ang Walang petsa." },
  askCity: { en: "Where are you? Choose your city.", fil: "Nasaan ka? Piliin ang lungsod mo." },
  cityOutside: { en: "The pilot covers Quezon City only, but your brief can still be made and checked.", fil: "Quezon City lang ang sakop ng pilot, pero magagawa at masusuri pa rin ang buod mo." },
  summary: { en: "Here is what I have. Names, phone numbers, addresses and case numbers will be hidden before the brief is made.", fil: "Ito ang nakuha ko. Itatago ang mga pangalan, numero ng telepono, address at numero ng kaso bago gawin ang buod." },
  summaryNext: { en: "Make your brief now? You will see exactly what a lawyer sees, and you can change anything before you send it.", fil: "Gawin na ang buod mo? Makikita mo mismo ang makikita ng abogado, at puwede mong baguhin ang kahit ano bago ipadala." },
  rowArea: { en: "Kind of matter", fil: "Uri ng usapin" },
  rowUrgency: { en: "How soon", fil: "Gaano kabilis" },
  rowWants: { en: "What you want", fil: "Gusto mo" },
  rowOther: { en: "Other side", fil: "Kabilang panig" },
  rowCity: { en: "City", fil: "Lungsod" },
  notGiven: { en: "Not given", fil: "Hindi binanggit" },
  urgent: { en: "Urgent", fil: "Madalian" },
  soon: { en: "Soon", fil: "Malapit na" },
  routine: { en: "No date given", fil: "Walang petsang binanggit" },
  making: { en: "Making your brief. Opening it for you to check.", fil: "Ginagawa ang buod mo. Bubuksan ito para masuri mo." },
  toForm: { en: "Opening the form with your answers filled in.", fil: "Binubuksan ang form na may laman na ang mga sagot mo." },
  restart: { en: "Starting again. What would you like to do?", fil: "Magsisimula ulit. Ano ang gusto mong gawin?" },

  askQuestion: { en: "What would you like to know? Ask in your own words, or choose a common question.", fil: "Ano ang gusto mong malaman? Magtanong sa sarili mong salita, o pumili ng karaniwang tanong." },
  helpLine: { en: "Where to get help: {help}", fil: "Saan hihingi ng tulong: {help}" },
  draftNote: { en: "General information, not yet checked by a lawyer. It may not fit your situation.", fil: "Pangkalahatang impormasyon, hindi pa nasusuri ng abogado. Maaaring hindi ito angkop sa sitwasyon mo." },
  afterAnswer: { en: "For your own situation, a lawyer needs the details. I can help you tell your problem so it becomes a brief.", fil: "Para sa sitwasyon mo mismo, kailangan ng abogado ang mga detalye. Matutulungan kitang ikuwento ang problema mo para maging buod." },
  advice: { en: "I cannot say what you should do in your own case. Only a lawyer who knows the details can. I can help you tell your problem so a lawyer gets a one-page brief.", fil: "Hindi ko masasabi kung ano ang dapat mong gawin sa kaso mo. Abogadong nakakaalam ng detalye lang ang makapagsasabi. Matutulungan kitang ikuwento ang problema mo para makatanggap ang abogado ng isang pahinang buod." },
  adviceTopic: { en: "General information: {q}", fil: "Pangkalahatang impormasyon: {q}" },
  noMatch: { en: "I do not have general information on that yet. You can tell your problem so lawyers who handle that kind of matter get a brief, or read general questions that volunteer lawyers answered.", fil: "Wala pa akong pangkalahatang impormasyon tungkol diyan. Puwede mong ikuwento ang problema mo para makatanggap ng buod ang mga abogadong humahawak ng ganitong usapin, o basahin ang mga pangkalahatang tanong na sinagot ng boluntaryong abogado." },
  danger: { en: "If you or someone else is in danger right now, call 911, the national emergency hotline. You can come back to this later.", fil: "Kung ikaw o ibang tao ay nasa panganib ngayon, tumawag sa 911, ang pambansang emergency hotline. Puwede kang bumalik dito mamaya." },
  linkNear: { en: "Free legal help near you", fil: "Libreng tulong legal na malapit sa iyo" },
  linkQa: { en: "General questions answered by volunteer lawyers", fil: "Mga pangkalahatang tanong na sinagot ng boluntaryong abogado" },
  notUnderstood: { en: "Please choose one of the options, or type your answer.", fil: "Pumili sa mga opsyon, o i-type ang sagot mo." },
} satisfies Record<string, E>;

export type SayKey = keyof typeof S;
export function say(lang: Lang, key: SayKey, vars?: Record<string, string>): string {
  let s: string = S[key][lang];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

/** One follow-up question per kind of matter, so the brief has what a lawyer asks first. */
export const FOLLOW_UP: Record<PracticeArea, E> = {
  labor: { en: "When did you stop working there, and what is still unpaid or not given?", fil: "Kailan ka huminto sa trabahong iyon, at ano pa ang hindi naibibigay o nababayaran?" },
  family: { en: "Are there children involved? If so, how old are they?", fil: "May mga anak bang sangkot? Kung mayroon, ilang taon na sila?" },
  land: { en: "Did you get a written notice or demand? What date is on it?", fil: "May natanggap ka bang nakasulat na notice o demand? Anong petsa ang nakalagay?" },
  consumer: { en: "Who is asking for payment, how much, and how are they contacting you?", fil: "Sino ang naniningil, magkano, at paano ka nila kinokontak?" },
  criminal: { en: "Has anyone filed a complaint with the police or the prosecutor? Do you have a date to appear?", fil: "May nagsampa na ba ng reklamo sa pulis o sa piskal? May petsa ka bang haharap?" },
  estate: { en: "When did the person die, and did they leave a will?", fil: "Kailan namatay ang tao, at may iniwan ba silang testamento?" },
  business: { en: "Is there a written contract, and how much money is involved?", fil: "May nakasulat bang kontrata, at magkano ang halagang sangkot?" },
};

/** Words that suggest someone is in danger now. Shown before anything else (both modes). */
export const DANGER = /\b(sinasaktan|sinaktan|binubugbog|binugbog|papatayin|patayin|magpakamatay|suicide|kill (me|myself)|hurt(ing)? me|beat(ing|s)? me|hitting me|in danger)\b/i;

export const CITIES = ["Quezon City", "Manila", "Pasig", "Marikina", "Caloocan", "Other"];
