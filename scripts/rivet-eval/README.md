# Rivet signup evaluation harness

Checks that the Rivet inline signup widget in the footer still matches the
original footer form after styling changes or a Rivet script update.

- Loads the site with the real `inline_signup.js`, with Rivet's API mocked by
  `fixtures.mjs`. The "default" config uses Rivet's dashboard defaults. The
  "loud" config is a stress test: rounded corners, neon colors, labels, title,
  artwork and an SMS checkbox.
- Scores layout, type, color, spacing and states (focus, hover, error, menu,
  loading, verification, success) against `baseline/baseline.json`, the spec
  captured from the original SubscribeForm before it was replaced. It also
  pixel-diffs the field grid against `baseline/*.png`.
- `--live` skips the mocks and uses the real Rivet API.

```
cd scripts/rivet-eval
npm install && npx playwright install chromium   # once
# with `npm run dev` running in the project root:
BASE=http://localhost:3000 npm run eval
```

Screenshots, diffs and `results.json` are written to `out/`.
