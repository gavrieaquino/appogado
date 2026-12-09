# Learning Card (fill in after the test)

| Field | Entry |
|---|---|
| Learning Card ID | L_ |
| Experiment ID | E_ |
| Date | |
| We believed that | |
| We observed | (n, the number, pass or fail against the Test Card) |
| From that we learned | |
| Therefore we will | (decision; log it in `docs/decisions.md` if it changes the product) |
| Confidence | low / medium / high, and why |

Then add the card to `learningCards` in `data/experiments.json`, set the experiment's `result` and
`status`, and update `counts`. `/evidence` updates on the next build.
