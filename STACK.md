# Stack and boundaries

## Runtime

- Erlang/OTP 27.3.4 runs Elixir 1.18.4. Mix manages builds, the application supervisor and ExUnit. Hex supplies packages, Rebar3 builds Erlang dependencies. Cloud checks used Hex 2.8.0 and Rebar3 3.22.0.
- Phoenix 1.8.19 provides the endpoint, router, CSRF protection, secure response headers and signed session plumbing in lib/garden.ex. Bandit 1.16.0 serves HTTP and WebSockets. Jason 1.4.5 encodes JSON.
- Phoenix LiveView 1.2.18 renders the shell and owns the hook lifecycle. Phoenix HTML 4.4.0 supplies safe HTML rendering. The two browser modules are bundled directly from the matching Mix dependencies. LiveView adds a socket and requires connectivity on mount. It leaves the game subtree to the hook after rendering.
- assets/game.js simulates 50 steps per second with deterministic level seeds. assets/arcade.js samples keyboard and pointer input, schedules frames, updates HUD text and controls Web Audio playback. assets/art.js renders original 384 × 348 (displayed at 8:7) Canvas 2D pixel graphics. assets/cast.js supplies the gardener poses, enemy frames and palette. The camera tracks the player across a 29 × 13 tile map and draws a position strip along the bottom edge. Browser-local simulation keeps input independent of server latency. A refresh loses all progress and scores are untrusted. No database, accounts, analytics, remote fonts, React or game engine.
- Production configuration requires SECRET_KEY_BASE. Development and tests use fresh random keys on startup. Signing salts are public identifiers. Never commit keys. Origin checks cover local connections and, when configured, the specified preview host. This private development build has no public deployment, ingress rate limiter or persistent store.

## Tooling

- Node 24.22.3 and npm run development tools only. esbuild 0.28.2 bundles and minifies plain JavaScript into priv/static/game.js. CSS is served directly. No watcher or separate asset server. JavaScript keeps the build simple and relies on tests instead of static types.
- Node's test runner measures game logic coverage. ExUnit verifies the HTTP response. Playwright 1.66.1 drives Chromium for desktop and narrow touch input. CI uses Ubuntu 24.04, actions/checkout v4, erlef/setup-beam v1 and actions/setup-node v4 with read-only repository access. Mix and npm lockfiles pin transitive libraries. Phoenix's transitive telemetry package dispatches local events. No exporter is installed.
- Prettier 3.6.2 was used once from a separate scratch directory for formatting. It is not a build dependency.

## ECC

Reviewed [ECC at 88e768f](https://github.com/affaan-m/ecc/tree/88e768f5966094ce7ee163d205ce61c0a566ae31) including .codex/AGENTS.md, .codex/config.toml, the MIT license and selected common rules. The repository's AGENTS.md is the Codex integration. It adapts the planning, red/green testing, review and security checklists to this small game. See [plan](docs/ecc/PLAN.md) and [upstream notice](docs/ecc/LICENSE). No installer, user config, agent runtime, MCP server, executable hook or telemetry service from ECC is used. To refresh, review the upstream diff, update the pin and notice, then rerun all checks.

The first simulation and route tests preceded their implementations. A later reachability test exposed a beetle in a hedge on plot three. Moving it to a neighboring corridor fixed the regression. Pre-commit review covers generated files, untrusted text, secret handling, input bounds, socket origin, event cleanup and locked dependency audits. The 80% coverage target applies to the simulation. Presentation is checked through the browser.

## Free static hosting

The Pages build uses Mix to render the Phoenix templates without a request, CSRF token or signed session. esbuild bundles assets/pages.js, which starts the shared assets/arcade.js directly. The LiveView entry in assets/app.js mounts the same module through its hook. No web server runtime is needed on Pages. Python 3's standard HTTP server is used only in the static browser test. The test also checks for failed resources and unexpected WebSocket connections.

## Sound

assets/music.js synthesizes a 24 kHz mono score with two pulse parts, a stepped triangle bass and 15-bit shift-register noise percussion. Oscillator tuning uses integer timer periods. Pulse envelopes step at 60 Hz. The game caches short effects and three looping buffers in Web Audio after user interaction. No audio library or external files are required. This is a stylized synthesizer, not hardware emulation. The browser test measures signal at the master output and checks loop changes, mute and pause. The Node tests also check sample bounds.
