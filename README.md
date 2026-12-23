# Fuse Garden

A single-player browser arcade game. Defeat every enemy, blast the brick hiding the exit and step through the open gate before time runs out. Six plots, three lives, two minutes per attempt.

## Play

| Input | Action |
| --- | --- |
| Enter or Start | Start, resume or replay |
| Arrows or WASD | Move one tile or hold to run |
| Space | Plant a two-second bomb |
| P | Pause or resume |
| M | Toggle sound |
| R | Return to title and clear the run |

Touch devices have direction and bomb buttons. Switching windows pauses play. Each plot has one hidden exit. You can find it before or after defeating the enemies. A red bar means the exit is still locked. When it sparkles, step on it to advance.

Stone stops blasts. A brick breaks and stops that arm of the explosion. Fire can set off other bombs. Red beetles patrol, purple ones seek you out. Trap them in a blast. Walk over a red plus for extra range or a blue plus for another simultaneous bomb. Upgrades carry between plots. Contact, fire or timeout costs one life and resets the plot. Earn 10 per brick, 50 per upgrade, 100 per beetle and five per remaining second at the gate.

## Run in a Cloud checkout

Install the versions in .tool-versions and use Mix with Hex and Rebar available. Run from this directory.

```sh
mix deps.get --check-locked
npm ci --ignore-scripts
npm run build
mix phx.server
```

Open the preview for port 3000 at /. Set CODEX_PREVIEW_HOST to the exact hosted preview hostname when using an HTTPS proxy. The server binds all interfaces for Cloud. Use a private development environment. Rebuild after JS edits and reload the page. Restart after Elixir edits.

## Check

```sh
mix compile --warnings-as-errors
mix test
npm test
npx playwright install --with-deps chromium
npm run browser
```

The last command needs the server running on port 3000. With system Chromium, skip installation and use `CHROMIUM=/usr/bin/chromium npm run browser`. The browser test plays from the public UI with no privileged game access. GitHub Actions repeats these checks on pushes and pull requests.

## Design and provenance

See [STACK.md](STACK.md) for architecture, dependency pins and ECC. The [NES instruction manual transcription](https://www.world-of-nintendo.com/manuals/nes/bomberman.shtml) and [Classic NES Series manual](https://www.videogamemanual.com/gba/Classic%20NES%20Series%20-%20Bomberman%20%28USA%29.pdf#page=10) informed the general arcade conventions of limited simultaneous bombs and directional fire. The garden objective, map generator, sprites, title lettering and synthesized sounds were created for this project. No game ROM, third-party game art or recorded music is included. Independent project with no publisher affiliation.

## GitHub Pages

Run `npm run pages` after installing dependencies. Phoenix renders the same game shell at build time without session data. The output in `_site/fuse-garden/` runs independently of the Phoenix server. To test the project URL locally, run `python3 -m http.server 4173 --bind 127.0.0.1 --directory _site`, then run `STATIC_SITE=1 GAME_URL=http://127.0.0.1:4173/fuse-garden/ npm run browser` in another terminal.

The deployment branch is `gh-pages`. Select **Settings → Pages → Deploy from a branch → gh-pages → / (root)** and save. For updates, copy only index.html, garden.css, game.js and .nojekyll from the tested export to the root of a gh-pages worktree, commit and push. CI checks both versions without writing to the deployment branch.

## Picture and sound

The night garden title, tile patterns, pixel lettering, character frames and blast animation are drawn from code. The music starts with play. Listen for a faster variation when the exit opens. M or the sound button mutes both music and effects.

Reference research included [NESdev's APU basics](https://www.nesdev.org/wiki/APU_basics), [the 1985 soundtrack cue listing](https://www.youtube.com/watch?v=yUkdlD4E5Hk) and [the NES gameplay description](https://www.gamesdatabase.org/game/nintendo-nes/bomberman.aspx). Fuse Garden uses original compositions and synthesized cues, with no imported recordings or sprite sheets.
