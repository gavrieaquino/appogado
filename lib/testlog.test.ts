import { beforeEach, describe, expect, it } from "vitest";
import { _resetCache, clearLog, endSession, logRows, logStep, makeEvent, readLog, sanitizeMeta, startSession, testMetrics } from "./testlog";
import { toCsv } from "./csv";

// In-memory stand-in for localStorage.
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), dump: () => [...m.values()].join("") }; };
let st: ReturnType<typeof mem>;
beforeEach(() => { _resetCache(); st = mem(); clearLog(st); });

describe("test log stores no typed text (H17)", () => {
  const story = "Ang amo ko sa Cubao ay hindi nagbayad ng final pay ko, Juan Dela Cruz 09171234567";

  it("drops every string from meta, whatever the key", () => {
    expect(sanitizeMeta({ chars: 120, ok: true, story, text: story, name: "Juan", "bad key": 1, n: NaN })).toEqual({ chars: 120, ok: true });
  });
  it("never writes typed text to storage, even when a caller passes it", () => {
    startSession({ participant: "P01", kind: "client", scenario: "s1" }, st);
    logStep("story-submitted", { chars: story.length, story } as never, undefined, st);
    logStep("view", undefined, `/describe/?q=${story}`, st);
    logStep("view", undefined, "/describe/", st);
    endSession(st);
    const raw = st.dump();
    expect(raw).not.toContain("Cubao");
    expect(raw).not.toContain("0917");
    expect(raw).toContain("/describe/");
    expect(toCsv(logRows(readLog(st).events))).not.toContain("Cubao");
  });
  it("never writes a typed Q&A question or the contact details a client shares (D45, D46)", () => {
    const question = "Can my landlord in Batasan keep the deposit? Text me on 09181112222";
    startSession({ participant: "P03", kind: "client", scenario: "s1" }, st);
    logStep("qa-submitted", { fil: false, question } as never, "/qa/", st);
    logStep("lawyer-confirmed", { mine: true, name: "Maria Santos", phone: "09181112222" } as never, "/matches/", st);
    logStep("qa-moderated", { approved: true, reason: question } as never, undefined, st);
    endSession(st);
    const raw = st.dump();
    for (const bit of ["Batasan", "deposit", "0918", "Maria"]) expect(raw).not.toContain(bit);
    expect(readLog(st).events.map((e) => e.step)).toEqual(expect.arrayContaining(["qa-submitted", "lawyer-confirmed", "qa-moderated"]));
  });
  it("refuses names as participant codes", () => {
    expect(startSession({ participant: "Juan", kind: "client", scenario: "s1" }, st)).toBeNull();
    expect(readLog(st).active).toBeNull();
  });
  it("ignores steps that are not on the list and logs nothing without a session", () => {
    expect(makeEvent({ active: null, events: [] }, "brief-sent", 0)).toBeNull();
    startSession({ participant: "P02", kind: "client", scenario: "s1" }, st);
    expect(makeEvent(readLog(st), "typed: hello", Date.now())).toBeNull();
  });
});

describe("metrics", () => {
  it("counts completion, decidable briefs and the planted conflict once per session", () => {
    startSession({ participant: "P01", kind: "client", scenario: "s1" }, st);
    logStep("brief-sent", {}, undefined, st);
    endSession(st);
    startSession({ participant: "P02", kind: "client", scenario: "s2" }, st);
    endSession(st);
    startSession({ participant: "L01", kind: "lawyer", scenario: "l1" }, st);
    logStep("conflict-answered", { planted: true, conflictNone: true }, undefined, st);
    logStep("conflict-answered", { planted: true, conflictYes: true }, undefined, st);
    logStep("brief-judged", { seconds: 100, couldDecide: true }, undefined, st);
    logStep("brief-judged", { seconds: 200, couldDecide: false }, undefined, st);
    endSession(st);
    const m = testMetrics(readLog(st).events);
    expect(m).toMatchObject({ clientSessions: 2, clientCompletedPct: 50, lawyerSessions: 1, briefsJudged: 2, couldDecidePct: 50, medianDecisionSeconds: 150, plantedConflictCaught: 1, plantedConflictSeen: 1 });
  });
});
