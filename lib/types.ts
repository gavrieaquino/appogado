// Data shapes for the prototype. These become the pilot's types.
export type Lang = "en" | "fil";
export type LanguageCode = "en" | "fil" | "ceb" | "ilo";
export type PracticeArea = "family" | "labor" | "land" | "criminal" | "consumer" | "estate" | "business";
export type Availability = "open" | "limited" | "closed";

/** Public lawyer facts only. There is deliberately no plan or tier field (rule C2, C8). */
export type Lawyer = {
  id: string;
  firstName: string;
  surname: string;
  practiceAreas: PracticeArea[];
  languages: LanguageCode[];
  barangay: string;
  city: string;
  yearsOfPractice: number;
  rollNo: string;
  rollStatus: "Active";
  verifiedOn: string; // ISO date
  availability: Availability;
  takesProBono: boolean;
  /** Opted in to receive matched briefs (D42). Open to every verified lawyer, paying or not (C2). */
  acceptsMatched: boolean;
  officeId: string;
};

/** An office on the map. Public business address only; no plan or tier field (rule C2). */
export type Office = {
  id: string;
  name: string;
  kind: "solo" | "firm";
  barangay: string;
  city: string;
  lat: number;
  lng: number;
};

export type LatLng = { lat: number; lng: number };
export type Place = LatLng & { name: string };

/** A place where people get free legal help in person (D43). Shown on /find; no lawyers on that map. */
export type Partner = {
  id: string;
  name: string;
  kind: "clinic" | "barangay" | "PAO" | "IBP";
  barangay: string;
  city: string;
  lat: number;
  lng: number;
  hours: string;
  helpsWith: string;
  refers: boolean; // refers matters into the pro bono pool (D44)
};

export type Urgency = "urgent" | "soon" | "routine";
/**
 * The signed-in lawyer's side of a brief (D42):
 * new → offered (after the conflict check) → confirmed (the client or partner chose you; check the
 * client's name) → accepted (matter open). Also more-info, declined (passed), taken (the client chose
 * another lawyer).
 */
export type BriefStatus = "new" | "offered" | "confirmed" | "accepted" | "declined" | "more-info" | "taken";
export type Qualification = "partner-confirmed" | "to-check";

export type Brief = {
  id: string;
  receivedAt: string; // ISO date-time
  language: Lang;
  category: PracticeArea;
  urgency: Urgency;
  urgencyReason: string;
  title: string;
  facts: string[];
  wants: string;
  otherParty: string;
  documents: string[];
  /** Photos or PDFs the client attached (D48). Only counts reach a lawyer until the client chooses them. */
  attachments?: Attachment[];
  city: string;
  proBonoRequested: boolean;
  /** "matched": sent to up to 3 matching lawyers. "pool": the pro bono pool (D44). */
  route: "matched" | "pool";
  /** Lawyers the matching rule sent it to (route "matched"). Never chosen by payment (C2, C9). */
  routedTo?: string[];
  source: "client" | "partner";
  partnerId?: string; // the clinic, barangay or legal aid office that referred it, with the client's consent
  /** Pool items: whether the referring partner confirmed the client qualifies for legal aid. */
  qualification?: Qualification;
  status: BriefStatus;
  acceptedAs?: "paid" | "probono";
  declineReason?: string;
  clientId?: string; // set once the client has confirmed a lawyer and shared contact details
  demo?: boolean; // created in this browser during the demo
};

/** A person the signed-in lawyer acts for. Exists only after the client confirmed that lawyer (C4). */
export type Client = {
  id: string;
  name: string;
  phone: string;
  language: Lang;
  sharedOn: string; // ISO date the client shared contact details
  demo?: boolean;
};

/** Past or extra matters not built from a brief in this demo (data/matters.json). */
export type SampleMatter = {
  id: string;
  title: string;
  category: PracticeArea;
  kind: "paid" | "probono";
  status: "open" | "closed";
  clientId: string;
  openedOn: string;
  closedOn?: string;
  partnerId?: string;
};

export type HourEntry = {
  id: string;
  date: string; // ISO date
  matter: string;
  briefId?: string;
  matterId?: string; // for sample matters without a brief
  hours: number;
  kind: "service";
  /** What to keep as proof for the ULAS Board (D44). */
  evidence?: Qualification | "attendance";
  demo?: boolean;
};

export type Booking = {
  id: string;
  briefId: string;
  matter: string;
  date: string | null; // null = to schedule
  time: string | null;
  mode: "In person" | "Video call";
  place: string;
  tag: "paid" | "probono";
  status: "to-schedule" | "upcoming" | "done";
  hoursLogged?: number;
  demo?: boolean;
};

export type FirmMember = {
  name: string;
  serviceHours: number;
  exempt?: string; // reason, if exempt
};

/** A photo or PDF a client attached (D48). The file stays in this browser (IndexedDB); the brief carries only this. */
export type Attachment = { id: string; kind: "photo" | "pdf"; size: number };

/**
 * A lawyer's sign-up, waiting for the manual SC Law List check (D47). Lawyer-facing facts only:
 * there is no plan, tier or price field, so approval cannot depend on payment (C2). The IBP ID photo
 * itself is never stored; only its file name and size are kept, to show the reviewer it was given.
 */
export type Applicant = {
  id: string;
  firstName: string;
  surname: string;
  rollNo: string;
  ibpChapter: string;
  yearAdmitted: number;
  practiceAreas: PracticeArea[];
  languages: LanguageCode[];
  barangay: string;
  city: string;
  takesProBono: boolean;
  acceptsMatched: boolean;
  idFile: { name: string; size: number };
  submittedOn: string; // ISO date
};
