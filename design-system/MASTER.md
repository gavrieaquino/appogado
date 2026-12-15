# APPogado design system: master

Source of the design rules for this prototype (g2k-design-stack, decision D37). Values live only in
`design/tokens.css`; this file names them and says why. Page overrides: `design-system/pages/<page>.md`.
Check the page file first, then this one. Project rules (CLAUDE.md, `docs/compliance-rules.md`) win over both.

## References

Pasted by the owner on 14 Dec 2026, plus the earlier LAMBAT reference (D27). Patterns are derived, never copied.

| Reference | Grid and margins | Type | Spacing | Colours | Radius | Shadow | Density | Motion |
|---|---|---|---|---|---|---|---|---|
| Origin, landing (via Mobbin) | One centred column over a full-bleed photo; nav in a thin top bar | Serif display about 72 px with one italic word; small sans body about 13 px | Large gaps between headline, body, action and input | Photo plus white and black only | Small on buttons (about 4 px), full pill on the question field | None visible | Sparse | Not visible in stills |
| Origin, sign-up (via Mobbin) | Two equal panels: form left, proof right | One huge serif number ("$1") over a quiet one-line unit; small grey captions | Tight stack inside the form, generous outside | White panel, dark photo panel, black primary button | About 4 to 8 px on fields and buttons; about 10 px on panels | Hairline borders, no shadows | Medium | Not visible |
| Notion, "Meet the night shift" | Centred headline, product screenshot directly under it, near full width | Heavy sans headline about 56 px, tight tracking; one support line | Headline, support line, two buttons, then the product | Dark navy page, one blue accent, white text | About 6 px on buttons, about 8 px on the screenshot frame | Soft, neutral | Sparse hero, dense product shot | Not visible |
| LAMBAT (D27, `docs/screens/ref-lambat-home.png`) | Rail plus content; map pages full-bleed with a 380 px card column | Space Grotesk display, Public Sans text | 8 px scale | One brand hue, one "act here" gold, grey page, white cards | 16 px cards, pill buttons | One soft shadow | Dense tool | Springs on the island and sheets |

What APPogado takes:
- **Origin, sign-up:** one dominant number per card with a quiet unit line beside or under it. This already matches the answer cards and bento tiles; keep one big number per tile.
- **Origin, sign-up:** legal fine print sits directly under the action it governs, with underlined links. Keep the info-not-advice notice next to the action on brief and chat surfaces.
- **Origin, landing:** the hero's main control is one question field with one action. Candidate for Home: a "What happened?" field that carries into `/describe`. Not built; needs a sketch and a yes (g2k-design-stack step 3).
- **Notion:** real product proof right under the headline. Candidate for `/for-lawyers`: the Today bento shown under the headline. Not built; same condition.
- **Notion, applied (D38):** Home shows the real sample brief card beside the headline (under it on phones).
- **Both:** hairline borders and very soft shadows; small radius on controls.

What APPogado does not take, and why:
- Award laurels (Origin) and the logo strip (Notion): CPRA Canon II, rules C2 and C3 (no badges or unverifiable praise).
- Uppercase nav and button labels (Origin): banned by D37.
- Text over photos and the translucent field over a photo: the glass ban, and photo weight on prepaid mobile data.
- A serif display face: Space Grotesk and Public Sans stay (D28); a third family has no job here.
- Everything centred: an AI-look tell; APPogado pages stay left-aligned with the answer first.

## Tokens (names in `design/tokens.css`)

| Group | Tokens | Rule |
|---|---|---|
| Type | `--font-display` (Space Grotesk: headings, every number), `--font-text` (Public Sans); `--fs-xs` 12, `--fs-sm` 14, `--fs-md` 16, `--fs-lg` 24, `--fs-xl` 32 to 48 | Body 16 px on phones, line height 1.5. Display text tracks slightly negative. |
| Spacing | `--s-1` 4 to `--s-7` 64 (8 px scale) | No one-off spacing values. |
| Colour | Neutrals `--ink`, `--muted`, `--line`, `--bg`, `--surface`; brand `--brand` purple (structure); `--act` soft gold (act here, solid only); status `--info-*`, `--warn-*`, `--ok-*` | No raw hex in components except the map island's dark fill and marker rings. Text 4.5:1. Brand hex awaits the owner (M10). |
| Radius | `--radius-xs` 4, `--radius-sm` 8 (inputs, chips, tags, status labels), `--radius-md` 12, `--radius` 12 (cards, sheets), `--radius-pill` (buttons, map status island, chat input, meter bars only) | D38. Nested corners are concentric: outer = inner + padding (the language toggle: 8 = 6 + 2; the Home preview clips its brief card instead of nesting a second radius). |
| Shadow | `--shadow-soft`, `--shadow`, `--shadow-lift` | Neutral black, layered, low opacity. Never tinted. Marker outline rings are borders, not shadows. |
| Motion | `--ease`, `--dur` 200 ms, `--dur-slow` 600 ms; `--spring-spatial` + `--spring-spatial-ms` | One ease for every state change. The spring only for gesture-driven phone sheets and the map controls that ride on them. All zero under reduced motion. |

## Hard bans (enforced by `npm run check:design`)

No gradients, no glows or tinted shadows, no uppercase or tracked-out labels, no em dashes in UI copy or
sample data, no glass, neumorphism or mesh backgrounds, no emoji as icons.

## AI-look tells to count before calling a screen done

Template page shape; everything centred; equal sections; everything in a card; default palette without a
reference; one large radius everywhere; decorative icons; pills with no function; generic illustration;
spacing off the scale; mixed icon weights; weak hierarchy; optical misalignment; missing states; a headline
that fits any product; filler; placeholder content; looks generated next to the references (counts 2).
Target 2 or lower, scored by a fresh reviewer.
