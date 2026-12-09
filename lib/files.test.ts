import { describe, expect, it } from "vitest";
import { attachmentLabels, fileProblem, FILE_LIMITS } from "./files";

describe("client files (D48)", () => {
  it("accepts photos and small PDFs up to the count limit", () => {
    expect(fileProblem(0, { type: "image/jpeg", size: 4_000_000 })).toBeNull();
    expect(fileProblem(2, { type: "application/pdf", size: 1_000_000 })).toBeNull();
    expect(fileProblem(FILE_LIMITS.count, { type: "image/png", size: 10 })).toBe("too-many");
  });
  it("explains what is refused", () => {
    expect(fileProblem(0, { type: "application/pdf", size: FILE_LIMITS.pdfBytes + 1 })).toBe("pdf-too-big");
    expect(fileProblem(0, { type: "image/heic", size: FILE_LIMITS.photoBytes + 1 })).toBe("photo-too-big");
    expect(fileProblem(0, { type: "application/zip", size: 10 })).toBe("wrong-type");
  });
  it("labels never repeat a file name", () => {
    expect(attachmentLabels([{ id: "1", kind: "photo", size: 1 }, { id: "2", kind: "pdf", size: 1 }, { id: "3", kind: "photo", size: 1 }]))
      .toEqual(["Photo 1", "PDF 1", "Photo 2"]);
  });
});
