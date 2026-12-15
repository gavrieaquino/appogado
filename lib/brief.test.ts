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

describe("template brief voice edge cases", () => {
  it("keeps quoted speech with its speaker", () => {
    expect(thirdPerson('My boss said "I will fire you" and sent me home.')).toBe('The client\'s boss said "I will fire you" and sent the client home.');
    expect(thirdPerson("He wrote \u201cI own this house\u201d to me.")).toBe("He wrote \u201cI own this house\u201d to the client.");
  });
  it("handles contractions with straight and curly apostrophes", () => {
    expect(thirdPerson("I'm late, I've paid, I'll go, I'd go.")).toBe("Client is late, Client has paid, Client will go, Client would go.");
    expect(thirdPerson("I\u2019m late and I\u2019d paid twice.")).toBe("Client is late and Client had paid twice.");
  });
  it("leaves capitals-only text, redaction tokens and Filipino words alone", () => {
    expect(thirdPerson("MY LANDLORD")).toBe("MY LANDLORD");
    expect(thirdPerson("[NAME] took my [PHONE]")).toBe("[NAME] took the client's [PHONE]");
    expect(thirdPerson("Item iMessage Mimi myth")).toBe("Item iMessage Mimi myth");
  });
  it("falls back for wants that carry no content", () => {
    for (const w of ["I", "my", "...", "!!!", "I want to", "To", "I want to my"]) expect(titleFrom(w, "labor")).toBe("Work and employment matter");
  });
  it("caps very long titles by characters as well as words", () => {
    const t = titleFrom("x".repeat(3000), "labor");
    expect(t.length).toBe(71);
    expect(t.endsWith("…")).toBe(true);
    const u = titleFrom("Recover the deposit, the advance rent, the overpaid utilities and the damaged appliances", "land");
    expect(u.length).toBeLessThanOrEqual(71);
    expect(u.endsWith("…")).toBe(true);
  });
});
