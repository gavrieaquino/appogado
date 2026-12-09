# Intellectual property inventory (grill H16)

For the Conditional IP Assignment Agreement with UP TTBDO. Read the agreement before signing; this
list says what the team can assign and what belongs to others. Not legal advice; ask the TTBDO or a
lawyer to confirm.

## Made by the team

| Item | Where | Notes |
|---|---|---|
| Application code (pages, components, logic, tests, scripts) | `app/`, `components/`, `lib/`, `scripts/` | Written by the team, with AI coding assistance (Claude Code). Commit history in git. |
| Product copy in English and Filipino | `lib/copy.ts`, `lib/chat/say.ts`, `data/faq.json` | Filipino is a draft (M9); FAQ answers unreviewed (M18) |
| Sample data | `data/*.json` | Fictional; no real persons |
| Design tokens and adaptations | `design/` | APPogado purple and gold; built on LAMBAT patterns (below) |
| Documentation, rules, decisions, research notes | `docs/`, `checklists/`, branch `research/competition-features` | Research cites third-party sources; quotes stay theirs |
| Name and mark "APPogado" | Logo mark in `components/Shell.tsx` | No trademark search or filing yet |

## Third-party, open-source

| Item | Licence | Obligation |
|---|---|---|
| Next.js 15, React 19 | MIT | Keep the licence notice in distributions |
| Leaflet 1.9.4 | BSD-2-Clause | Keep the copyright notice |
| Space Grotesk, Public Sans (via Fontsource) | SIL Open Font License 1.1 | Fonts may not be sold on their own; keep the licence |
| ui-ux-pro-max skill (vendored in `.claude/skills/ui-ux-pro-max`) | MIT (Next Level Builder, 2024) | Keep the licence file; used as design guidance, not shipped |
| Dev tools: TypeScript, ESLint, Vitest, Playwright | Apache-2.0 / MIT | Not shipped |

## Third-party, other terms

| Item | Terms | Action |
|---|---|---|
| OpenStreetMap public tiles and data | ODbL for data; the tile usage policy does not cover production traffic | Attribution shown on the map. Replace tiles before the pilot (D23, M15) |
| LAMBAT design patterns (`.claude/skills/gis-ui-kit`) | LAMBAT has no licence file; the kit says "reuse inside the team that owns it" | **Confirm who owns LAMBAT and get written permission, or list LAMBAT's owners as contributors, before signing an IP assignment** |
| SC documents, laws, advisories | Public documents | Cited, not copied as product content |

## Not filed

No patent, utility model, copyright registration or trademark filing has been made. The application
asks for a copy of any IP filing "if any": the answer today is none.
