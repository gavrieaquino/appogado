# Page override: lawyer workspace (`/app/*`)

Wins over MASTER.md on these pages.

- `data-density="dense"`: `--gap` and `--card-pad` drop to 16 px, `--fs-lg` to 22 px (D30).
- Every screen opens with an answer line (`<Answer>` in `components/Honest.tsx`) as its `<h1>`, including the brief decision page.
- Today is a bento: tile titles are sentence-case links in the text face at 16 px; one big number per tile. Tiles do not animate in (seen every day, D37).
- Phone tab bar: 5 items (D36). Account is rail-only.
