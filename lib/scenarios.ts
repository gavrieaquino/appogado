import json from "@/data/scenarios.json";
import type { Lang } from "./types";

export type Scenario = { id: string; title: Record<Lang, string>; card: Record<Lang, string>; plantedConflict?: string };
export const clientScenarios = json.client as Scenario[];
export const lawyerScenarios = json.lawyer as Scenario[];
export const scenarioById = (id: string) => [...clientScenarios, ...lawyerScenarios].find((s) => s.id === id);
