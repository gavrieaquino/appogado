// Typed access to the sample data. Everything here is fictional (see data/*.json _meta).
import type { Booking, Brief, Client, FirmMember, HourEntry, Lawyer, Office, Partner, Place, PracticeArea, SampleMatter } from "./types";
import lawyersJson from "@/data/lawyers.json";
import briefsJson from "@/data/briefs.json";
import logsJson from "@/data/ulas-logs.json";
import bookingsJson from "@/data/bookings.json";
import firmJson from "@/data/firm.json";
import verificationJson from "@/data/verification.json";
import accountJson from "@/data/account.json";
import officesJson from "@/data/offices.json";
import placesJson from "@/data/places.json";
import partnersJson from "@/data/partners.json";
import clientsJson from "@/data/clients.json";
import mattersJson from "@/data/matters.json";
import loadJson from "@/data/routing-load.json";
import qaJson from "@/data/qa.json";

export const lawyers = lawyersJson.items as Lawyer[];
export const sampleBriefs = briefsJson.items as Brief[];
export const sampleHours = logsJson.items as HourEntry[];
export const sampleBookings = bookingsJson.items as Booking[];
export const firm = firmJson.items[0] as { name: string; members: FirmMember[] };
export const verificationQueue = verificationJson.items as { id: string; name: string; rollNo: string; ibpId: string; submittedOn: string; practiceAreas: PracticeArea[] }[];
export const account = accountJson.items[0];
export const offices = officesJson.items as Office[];
export const places = placesJson.items as Place[];
/** Quezon City pilot area (decision D20). A bounding box, not the city boundary. */
export const pilotArea = placesJson.pilotArea as { name: string; bounds: [[number, number], [number, number]]; note: string };
export const officeById = (id: string) => offices.find((o) => o.id === id);
export const partners = partnersJson.items as Partner[];
export const partnerById = (id?: string) => partners.find((p) => p.id === id);
export const sampleClients = clientsJson.items as Client[];
export const sampleMatters = mattersJson.items as SampleMatter[];
/** Matched briefs each lawyer received in the last 7 days (sample). Input to the matching rule. */
export type SampleQa = { id: string; area: PracticeArea; askedOn: string; q: { en: string; fil: string }; a: { en: string; fil: string } };
export const sampleQa = qaJson.items as SampleQa[];
export const routingLoad = loadJson.items as Record<string, number>;
export const placeByName = (name?: string | null) => places.find((p) => p.name === name);

/** The lawyer the lawyer-side demo is signed in as. */
export const ME_ID = account.lawyer;
export const lawyerById = (id: string) => lawyers.find((l) => l.id === id);
export const me = lawyerById(ME_ID)!;
export const fullName = (l: Pick<Lawyer, "firstName" | "surname">) => `Atty. ${l.firstName} ${l.surname}`;
