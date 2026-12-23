# Chinese Checkers

Race your pegs across the star. 2–6 players pass-and-play in the browser —
jump chains, undo, stats, installable offline PWA. No server, no accounts.

Play: https://718labs.github.io/chinese-checkers/

## Develop
Zero-build static site. Serve the folder (`python3 -m http.server`) and open it.
`npm test` runs engine + PWA tests. See `SPEC.md`.

## Deploy
GitHub Pages, branch `main`, root. Bump the `?v=` asset version in
`index.html` and the CACHE name in `sw.js` together on CSS/JS changes.
