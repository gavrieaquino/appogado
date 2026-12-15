// Design bans (D37, g2k-design-stack section 5). Fails on gradients, glass, uppercase labels,
// motion tokens that D37 removed, and em dashes in UI copy or sample data.
// Run: npm run check:design
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const STYLE_ROOTS = ["app", "components", "design"];
const COPY_ROOTS = ["app", "components", "lib", "data"];
const STYLE_BANS = [
  [/gradient\(/i, "no gradients"],
  [/backdrop-filter|backdropFilter/i, "no glass"],
  [/text-transform:\s*uppercase|textTransform:\s*["']uppercase|font-variant(?:-caps)?:\s*all-caps|fontVariant(?:Caps)?:\s*["']all-caps/i, "no uppercase labels"],
  // A shadow may only be neutral: black, white, or the ink ring used as a border on markers.
  [/(?:box-shadow|boxShadow)[^;]*rgba\((?!\s*0,\s*0,\s*0\b|\s*255,\s*255,\s*255\b|\s*20,\s*26,\s*46\b)/i, "no tinted shadows or glows"],
  [/--(glass|spring-spatial-fast|spring-spatial-slow|ease-effects|ease-exit|effects-ms|dur-fast)\b|var\(--spring\)/, "motion or glass token removed by D37"],
];

const walk = (d, re, out = []) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p, re, out);
    else if (re.test(f) && !/\.test\.ts$/.test(f)) out.push(p);
  }
  return out;
};

// The character itself, the HTML entity, or the JS escape.
const EM_DASH = /\u2014|&mdash;|\\u2014/;
const problems = [];
for (const f of STYLE_ROOTS.flatMap((d) => walk(d, /\.(css|tsx?)$/))) {
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    for (const [re, why] of STYLE_BANS) if (re.test(line)) problems.push(`${f}:${i + 1}  ${why}: ${line.trim().slice(0, 100)}`);
  });
}
for (const f of COPY_ROOTS.flatMap((d) => walk(d, /\.(tsx?|json)$/))) {
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    if (EM_DASH.test(line)) problems.push(`${f}:${i + 1}  no em dashes: ${line.trim().slice(0, 100)}`);
  });
}

if (problems.length) {
  console.error(`Design check failed (${problems.length}):\n${problems.join("\n")}`);
  process.exit(1);
}
console.log("Design check passed: no gradients, glass, uppercase labels, removed motion tokens or em dashes.");
