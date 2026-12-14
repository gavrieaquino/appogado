import { describe, expect, it } from "vitest";
import { buildBrief, thirdPerson, titleFrom } from "./brief";

const base = { otherParty: "", deadline: null, files: [], city: "Quezon City", proBono: false };

describe("template brief voice and title", () => {
  it("turns English facts and wants into the third person", () => {
    const b = buildBrief({ ...base, language: "en", story: "I resigned from my job at a bakery. My employer has not paid me.", wants: "Get my final pay." });
    expect(b.facts).toEqual(["Client resigned from the client's job at a bakery.", "The client's employer has not paid the client."]);
    expect(b.wants).toBe("Get the client's final pay.");
  });
  it("leaves Filipino text as the client wrote it", () => {
    const b = buildBrief({ ...base, language: "fil", story: "Hindi binigay ng amo ko ang final pay ko.", wants: "Gusto kong makuha ang final pay ko." });
    expect(b.facts).toEqual(["Hindi binigay ng amo ko ang final pay ko."]);
    expect(b.title).toBe("Makuha ang final pay ko");
  });
  it("names the matter from what the client wants", () => {
    expect(titleFrom("I want to get my final pay and certificate of employment.", "labor")).toBe("Get final pay and certificate of employment");
    expect(titleFrom("More time", "land")).toBe("More time");
  });
  it("falls back to the matter type when nothing is wanted", () => {
    expect(titleFrom("", "labor")).toBe("Work and employment matter");
    expect(titleFrom("Not stated.", "labor")).toBe("Work and employment matter");
  });
  it("keeps long titles to nine words", () => {
    expect(titleFrom("Stop the collectors from calling my relatives and my employer every single day", "consumer")).toBe("Stop the collectors from calling relatives and employer every…");
  });
  it("does not touch words that only contain I, me or my", () => {
    expect(thirdPerson("Item, meeting, myth, iMessage")).toBe("Item, meeting, myth, iMessage");
  });
});
