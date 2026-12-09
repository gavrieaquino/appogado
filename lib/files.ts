// Client photos and PDFs for the demo (decision D48). Files stay in this browser, in IndexedDB,
// and are cleared by "Reset demo". Nothing reads them: no OCR, no AI (open item M7). A brief carries
// only an Attachment (id, kind, size); the lawyer sees the files only after the client chooses them.
import type { Attachment } from "./types";

export const FILE_LIMITS = { count: 3, pdfBytes: 5_000_000, photoBytes: 25_000_000, photoEdge: 1200 };

export type FileProblem = "too-many" | "pdf-too-big" | "photo-too-big" | "wrong-type";

/** Check one file against the limits before it is read. Pure, so it is unit-tested. */
export function fileProblem(already: number, f: { type: string; size: number }): FileProblem | null {
  if (already >= FILE_LIMITS.count) return "too-many";
  if (f.type === "application/pdf") return f.size > FILE_LIMITS.pdfBytes ? "pdf-too-big" : null;
  if (f.type.startsWith("image/")) return f.size > FILE_LIMITS.photoBytes ? "photo-too-big" : null;
  return "wrong-type";
}

/** "Photo 1", "PDF 1": labels that never repeat a file name, which could name a person. */
export function attachmentLabels(list: Attachment[]): string[] {
  let p = 0, d = 0;
  return list.map((a) => (a.kind === "photo" ? `Photo ${++p}` : `PDF ${++d}`));
}

/** Longest side at most `edge` px, as JPEG. Also drops the photo's location and camera data. */
export async function shrinkPhoto(file: File, edge = FILE_LIMITS.photoEdge): Promise<Blob> {
  const img = await createImageBitmap(file);
  const k = Math.min(1, edge / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * k);
  canvas.height = Math.round(img.height * k);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("Could not read the photo"))), "image/jpeg", 0.82));
}

const DB = "appogado.files";
const STORE = "files";

function open(): Promise<IDBDatabase> {
  return new Promise((ok, no) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((ok, no) => {
      const req = fn(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => ok(req.result);
      req.onerror = () => no(req.error);
    });
  } finally {
    db.close();
  }
}

export const putFile = (id: string, blob: Blob) => run("readwrite", (s) => s.put(blob, id)).then(() => undefined);
export const getFile = (id: string) => run<Blob | undefined>("readonly", (s) => s.get(id)).catch(() => undefined);
export const dropFile = (id: string) => run("readwrite", (s) => s.delete(id)).then(() => undefined).catch(() => undefined);

/** Called by "Reset demo". Safe when IndexedDB is blocked or absent (prerender, private windows). */
export async function clearFiles() {
  try {
    if (typeof indexedDB === "undefined") return;
    await run("readwrite", (s) => s.clear());
  } catch { /* storage blocked: nothing was kept */ }
}

/** Read, shrink if a photo, and keep one file. Returns its Attachment. */
export async function keepFile(file: File): Promise<Attachment> {
  const pdf = file.type === "application/pdf";
  const blob = pdf ? file : await shrinkPhoto(file);
  const id = `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  await putFile(id, blob);
  return { id, kind: pdf ? "pdf" : "photo", size: blob.size };
}
