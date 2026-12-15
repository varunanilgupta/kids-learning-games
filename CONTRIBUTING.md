# Contributing

Thanks for helping! Bug reports, corrections to questions, and new games are all welcome. For anything large, please open an issue first.

## Changing a game
1. Read the game's `README.md` and `ARCHITECTURE.md`.
2. Keep it free of dependencies and build steps.
3. Run its checks. For Brain Racers Plus, that is `tools/validate.sh` on macOS, or `index.html?debug=1` in a browser.
4. Look at the affected screen at laptop (1280×720) and phone (390×844) sizes.
5. Open a pull request that says what changed, with a screenshot for visual changes.

## Adding a game
- Create one kebab-case folder, `games/<game-name>/`, that runs on its own from its `index.html`.
- Use relative paths only, because the site is served from a subfolder.
- Prefix every `localStorage` key with the game's name. All the games share one web address, so keys could clash.
- Add a `README.md`, a screenshot in `docs/screenshots/`, a card in the root `index.html` and a row in the root `README.md`.
- If it has automated checks, add them to `.github/workflows/`.
- Keep games separate until two of them really need the same code.

## Content for children
- Facts must be correct, and wrong answers must be clearly wrong.
- Keep text short, cheerful and encouraging. Never shame a mistake.
- No ads, tracking, external links inside games, or real-money purchases.
- Only use artwork, audio and fonts that you made or that have a compatible licence. Don't use characters or brands owned by others.
