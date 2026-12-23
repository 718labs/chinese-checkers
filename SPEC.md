# Chinese Checkers — SPEC

718labs game. Client-only, zero-build vanilla HTML/CSS/ES modules, GitHub Pages
from `main` root. Mobile-first responsive (star board fits phone width, no
horizontal scroll), modern clean gamey style matching Five Dice/Sudoku/Reversi
tokens. Desktop mouse/trackpad and mobile/tablet touch both work via unified
Pointer Events; hover states gated behind `@media (hover:hover)`.

## Game
- Star board, 121 holes, axial coordinates; pure engine in `src/engine.js`.
- 2/3/4/6 players pass-and-play, 10 pegs each; 2-player option 15 pegs.
- Editable names, player colors, legal destination highlights.
- Step or jump; jump chains with End Turn button; no revisiting holes in a
  chain; no step+jump in one turn; no captures.
- Win = all pegs in opposite triangle; remaining players continue for places.
- Undo (full turn), move count, per-player home progress, save/resume
  localStorage, finished-games stats, Web Audio sounds with mute,
  dark/light/felt themes, rules dialog with Install section.

## PWA
Manifest standalone, 192/512/maskable icons, service worker precache + offline,
install button / iOS Add to Home Screen hint. Asset version
`?v=20261223-cc00001`; bump asset version and `sw.js` CACHE name together on
any CSS/JS change.

## Tests
`npm test` — board geometry, setups, steps, jump chains, win/places, undo,
PWA wiring, pointer/hover rules.
