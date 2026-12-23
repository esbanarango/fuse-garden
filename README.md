# Fuse Garden

A single-player browser arcade game. Defeat every enemy, blast the brick hiding the exit and step through the open gate before time runs out. Six scrolling plots, three bonus rounds, three starting lives and three minutes per main plot.

## Play

| Input | Action |
| --- | --- |
| Enter or Start | Start, resume or replay |
| Arrows or WASD | Tap to nudge or hold to run |
| Space | Plant a bomb with a 2.4-second fuse, or a remote bomb after collecting the teal radio |
| X or Fire | Detonate the oldest remote bomb |
| P | Pause or resume |
| M | Toggle sound |
| R | Return to title and clear the run |

Touch devices have direction, Bomb and Fire buttons. Switching windows pauses play. Each plot has one hidden exit. You can find it before or after defeating the enemies. A red bar means the exit is still locked. When it sparkles, step on it to advance.

The blast that uncovers the gate is safe for the gate. Hit the exposed gate with another blast and an alarm sounds. Six reinforcements emerge when the flames clear. Defeat them and any surviving enemies to reopen the gate. The first garden calls red beetles. Subsequent gardens call hunters, runners and finally moths.

Stone stops blasts. A brick breaks and stops that arm of the explosion. Fire can set off other bombs. Fire starts at one tile in each open direction and lasts 0.46 seconds. Coral seed pods roam and choose turns at junctions, red beetles turn at alternating junctions, purple beetles light up their horns when hunting within five tiles, gold runners sprint, and moths chase you across breakable bricks. Trap them in a blast. Walk over a red plus for extra range or a blue plus for another simultaneous bomb. Lightning increases movement speed. A shield absorbs one hit and gives you 1.5 seconds to escape. Remote bombs wait for your signal or a chain reaction. Upgrades carry between plots and survive a lost life. Contact, fire or timeout costs one life and resets the plot. Earn 10 per brick, 50 per upgrade, 100 per enemy and five per remaining second at the gate.

Each garden spans 29 columns and 13 rows. The first garden starts with six coral pods. The next three gardens each keep six enemies and introduce beetles, hunters and runners in turn. Moths join the seven enemies in garden five, and garden six starts with eight. Bonus rounds only use species already introduced in the main roster. The map strip marks your position in white, enemies in red and the discovered gate in gold. The shaded band tracks the 16 visible columns. The first plot hides only a range upgrade. Break through the staggered brick barrier to explore the eastern side. The teal radio first appears in plot two under the brick at column four, row three, counting from the first walkable square.

After plots 1, 3 and 5, the blue bonus gardens give you 20 invincible seconds to blast eight enemies at 300 points each. Clearing the swarm early awards a life. When time runs out, play continues to the next plot without penalty.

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

Run `TEST_ALARM=1 npm run browser` to replay the opening and deliberately hit the exposed gate. The browser test needs the server running on port 3000. With system Chromium, skip installation and use `CHROMIUM=/usr/bin/chromium npm run browser`. The browser test plays from the public UI with no privileged game access. GitHub Actions repeats these checks on pushes and pull requests.

## Design and provenance

See [STACK.md](STACK.md) for architecture, dependency pins and ECC. The [NES instruction manual transcription](https://www.world-of-nintendo.com/manuals/nes/bomberman.shtml) and [Classic NES Series manual](https://www.videogamemanual.com/gba/Classic%20NES%20Series%20-%20Bomberman%20%28USA%29.pdf#page=10) informed the general arcade conventions of limited simultaneous bombs and directional fire. The garden objective, map generator, sprites, title lettering and synthesized sounds were created for this project. No game ROM, third-party game art or recorded music is included. Independent project with no publisher affiliation.

## GitHub Pages

Run `npm run pages` after installing dependencies. Phoenix renders the same game shell at build time without session data. The output in `_site/fuse-garden/` runs independently of the Phoenix server. To test the project URL locally, run `python3 -m http.server 4173 --bind 127.0.0.1 --directory _site`, then run `STATIC_SITE=1 GAME_URL=http://127.0.0.1:4173/fuse-garden/ npm run browser` in another terminal.

The deployment branch is `gh-pages`. Select **Settings → Pages → Deploy from a branch → gh-pages → / (root)** and save. For updates, copy only index.html, garden.css, game.js and .nojekyll from the tested export to the root of a gh-pages worktree, commit and push. CI checks both versions without writing to the deployment branch.

## Picture and sound

The night garden title, tile patterns, pixel lettering, character frames and blast animation are drawn from code. The music starts with play. Listen for a faster melody after the last enemy falls, even if the gate is still hidden. M or the sound button mutes both music and effects.

Reference research included [NESdev's APU basics](https://www.nesdev.org/wiki/APU_basics), [the 1985 soundtrack cue listing](https://www.youtube.com/watch?v=yUkdlD4E5Hk) and [the NES gameplay description](https://www.gamesdatabase.org/game/nintendo-nes/bomberman.aspx). Fuse Garden uses original compositions and synthesized cues, with no imported recordings or sprite sheets.

Gameplay screenshots in [AIPT](https://aiptcomics.com/2020/02/25/retro-review-bomberman-nes/) and [The Game Hoard](https://thegamehoard.com/2021/02/26/bomberman-nes/) informed the flat green field, grayscale masonry and in-frame bitmap counters. The game uses an 8:7 display with a 36-pixel status area above the board. The P counter shows the plot number. The timer turns gold for the last ten seconds.

## Motion and audio study

I compared sampled frames from [archived NES gameplay](https://archive.org/details/bomberman-nes) with a keyboard run in Chromium. The first straight walk in the attract demo (around 37–39 seconds) showed how fast the garden's old 140 ms step looked. The gardener now crosses a tile in 280 ms or 200 ms with boots. Release to stop between tiles. Hold a perpendicular direction to turn into a nearby opening. Releasing the second direction returns control to the first. Reverse mid-step to back out of a lane. A bomb lands on the tile under your feet and blocks a reversal onto that tile. Enemies choose a path at tile centers and check for new bombs at the crossing. Contact uses drawn positions.

The demo was silent. I compared the level and frequency balance of the first 12 seconds of the losing-lives clip with the synthesized loop. The clip includes effects and pauses, so these measurements only guided the mix. The new score leaves more space between bass notes and drops in level for explosions and enemy hits. No footage or sampled audio ships with the game.

## Cast and music

The gardener wears a sunflower hat, a scarf and a seed pack. Each direction has a resting pose and four walking poses, with a crouch for planting bombs at rest. Watch for the red patrol's spotted shell, the hunter's purple horn, the runner's gold ears and the moth's folding cyan wings.

The original main theme, Sprout March, pairs two pulse voices with triangle bass and noise percussion. The 128 BPM arrangement has a 15-second loop, lighter bass, short lead phrases and a rest every two bars. Noise accents mark the alternating footsteps and bomb placement. A rising chirp signals remote placement. A descending trill means a shield broke. The start fanfare plays once per new game.
