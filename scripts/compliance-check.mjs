// Pre-merge compliance check (checklists/compliance.md). Fails on banned wording and on
// AI/brief surfaces that do not render the info-not-advice notice.
// Run: npm run check:compliance
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOTS = ["app", "components", "lib", "data"];
const BANNED = [
  [/\bfeatured\b/i, "C2 paid prominence"],
  [/\bsponsored\b/i, "C2 paid prominence"],
  [/\bboost(ed)?\b/i, "C2 paid prominence"],
  [/\bpremium\b/i, "C2 paid prominence"],
  [/\btop[- ](rated|ranked|lawyers?)\b/i, "C3 self-laudatory"],
  [/\bbest (lawyers?|attorneys?)\b/i, "C3 self-laudatory"],
  [/#1\b/, "C3 self-laudatory"],
  [/\bour (lawyers?|attorneys?)\b/i, "C6 lawyers are not employees"],
  [/\bpocket lawyer\b/i, "C6 implies the app practices law"],
  [/\b(stars?|rating)\b.*\blawyer/i, "C3 ratings framed as superiority"],
  // ULAS Advisory 7 (2026): no representations that hours are accredited. "Logged"; the Board decides (D36).
  [/\b(hours?|ULAS)\b[^"`]*\bcredited\b|\bcredited (toward|hours)\b/i, "C12 ULAS: say logged, not credited"],
  [/\bcounts? toward (your )?ULAS\b/i, "C12 ULAS: hours may qualify; the ULAS Board decides"],
  [/\bULAS[- ]compliant\b/i, "C12 ULAS: the product cannot make a lawyer compliant"],
  // The Law List proves admission only (D38).
  [/\bVerified (on )?\{/, "C13 say what was checked: roll number checked on {date}"],
  [/\bstays? within the CPRA\b|\bCPRA[- ]compliant\b/i, "C14 legal conclusion before lawyer review (gate a)"],
];
// Surfaces that show AI output, a brief preview, or forum-like content must render <Notice />.
const NEEDS_NOTICE = ["app/(client)/Home.tsx", "app/(client)/describe/Describe.tsx", "app/(client)/describe/review/Review.tsx", "app/(client)/ask/Ask.tsx", "app/(client)/qa/Qa.tsx"];

const files = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|json|css)$/.test(f) && !/\.test\.ts$/.test(f)) files.push(p);
  }
};
ROOTS.forEach(walk);

const problems = [];
for (const f of files) {
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    if (line.includes("compliance-allow")) return;
    for (const [re, why] of BANNED) if (re.test(line)) problems.push(`${f}:${i + 1}  ${why}: ${line.trim().slice(0, 120)}`);
  });
}
for (const f of NEEDS_NOTICE) {
  const src = readFileSync(f, "utf8");
  if (!/<Notice\s*\/>/.test(src)) problems.push(`${f}  C5 missing <Notice />`);
}
// Lawyer data carries public facts and the opt-in only (C2, C8): no plan, tier, rating or anything new
// that a card or the routing rule could vary on without this list being changed on purpose.
const LAWYER_FIELDS = new Set(["id", "firstName", "surname", "rollNo", "rollStatus", "verifiedOn", "practiceAreas", "languages", "officeId", "barangay", "city", "yearsOfPractice", "availability", "takesProBono", "acceptsMatched"]);
const lawyers = JSON.parse(readFileSync("data/lawyers.json", "utf8")).items;
for (const l of lawyers) {
  const extra = Object.keys(l).filter((k) => !LAWYER_FIELDS.has(k));
  if (extra.length) problems.push(`data/lawyers.json  C2/C8 lawyer ${l.id} has fields outside the allowed set: ${extra.join(", ")}`);
}
// Routing must never depend on payment (C2, C9, D42): the rule and its imports cannot name plan or price.
for (const f of ["lib/match.ts", "lib/geo.ts"]) {
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    if (/^\s*\/\//.test(line)) return; // comments may explain the rule
    if (/\b(plan|tier|account|price|subscri\w*|paid|peso)\b/i.test(line)) problems.push(`${f}:${i + 1}  C9 routing reads payment: ${line.trim().slice(0, 120)}`);
  });
  const imports = [...readFileSync(f, "utf8").matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
  for (const m of imports) if (!["./types", "./geo"].includes(m)) problems.push(`${f}  C9 routing imports ${m}; only ./types and ./geo are allowed`);
}

if (problems.length) {
  console.error(`Compliance check failed (${problems.length}):\n` + problems.map((p) => `  ${p}`).join("\n"));
  process.exit(1);
}
console.log(`Compliance check passed: ${files.length} files, ${BANNED.length} rules, ${NEEDS_NOTICE.length} notice surfaces.`);
