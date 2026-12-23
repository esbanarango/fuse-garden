defmodule Garden do
  use Application

  def start(_, _) do
    Supervisor.start_link([{Phoenix.PubSub, name: Garden.PubSub}, Garden.Endpoint],
      strategy: :one_for_one
    )
  end
end

defmodule Garden.Errors do
  def render(template, _), do: Phoenix.Controller.status_message_from_template(template)
end

defmodule Garden.Page do
  use Phoenix.Component

  def static_html do
    root(%{static: true, inner_content: Garden.Arcade.render(%{})})
    |> Phoenix.HTML.Safe.to_iodata()
    |> IO.iodata_to_binary()
  end

  def root(assigns) do
    assigns = Map.put_new(assigns, :static, false)

    ~H"""
    <!doctype html>
    <html lang="en">
    <head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width,initial-scale=1"/>
    <meta :if={!@static} name="csrf-token" content={Plug.CSRFProtection.get_csrf_token()}/>
    <title>Fuse Garden</title>
    <link rel="icon" href="data:,"/>
    <link rel="stylesheet" href="./garden.css"/>
    <script defer src="./game.js"></script>
    </head>
    <body>{@inner_content}</body>
    </html>
    """
  end
end

defmodule Garden.Arcade do
  use Phoenix.LiveView

  def render(assigns) do
    ~H"""
    <main id="garden" phx-hook="Arcade" phx-update="ignore">
    <header><strong><i>✿</i> Fuse Garden</strong><button id="sound">♫ Sound on</button></header>
    <section>
    <div class="hud"><span>Plot <b id="level"></b></span><span>Score <b id="score"></b></span><span>Time <b id="time"></b></span><span id="lives"></span></div>
    <article>
    <canvas width="360" height="264" aria-label="Garden game board"></canvas>
    <button id="start">▶ Start game</button>
    </article>
    <footer><span id="goal" aria-live="polite">Defeat all enemies. Blast bricks to find the exit.</span><span id="tools"></span></footer>
    </section>
    <nav><span><kbd>↑ ← ↓ →</kbd> Move</span><span><kbd>Space</kbd> Bomb</span><button id="fire" disabled><kbd>X</kbd> Fire</button><button id="pause"><kbd>P</kbd> Pause</button><button id="reset"><kbd>R</kbd> Reset</button></nav>
    <aside><button data-d="ArrowLeft" aria-label="Left">←</button><button data-d="ArrowUp" aria-label="Up">↑</button><button data-d="ArrowDown" aria-label="Down">↓</button><button data-d="ArrowRight" aria-label="Right">→</button><button id="bomb">Bomb</button></aside>
    <details><summary>Field guide</summary>
    <p>Blast bricks to uncover the exit and upgrades. Defeat every enemy, then enter the sparkling gate. The strip marks you in white, enemies in red and the revealed exit in gold.</p>
    <p>Red + extends blasts. Blue + adds a bomb. Lightning speeds you up. A shield absorbs one hit. Pick up the teal remote and new bombs wait for X or Fire. Trigger the oldest first.</p>
    <p>Red beetles patrol, purple beetles hunt, gold runners sprint and moths fly over bricks. In blue bonus gardens you are invincible for 20 seconds. Clear the swarm for an extra life.</p>
    </details>
    </main>
    """
  end
end

defmodule Garden.Router do
  use Phoenix.Router
  import Phoenix.LiveView.Router
  import Phoenix.Controller

  pipeline :browser do
    plug(:accepts, ["html"])
    plug(:fetch_session)
    plug(:protect_from_forgery)
    plug(:put_secure_browser_headers)
    plug(:put_root_layout, html: {Garden.Page, :root})
  end

  scope "/" do
    pipe_through(:browser)
    live("/", Garden.Arcade)
  end
end

defmodule Garden.Endpoint do
  use Phoenix.Endpoint, otp_app: :garden
  @session [store: :cookie, key: "_garden", signing_salt: "seedling", same_site: "Lax"]
  socket("/live", Phoenix.LiveView.Socket, websocket: [connect_info: [session: @session]])
  plug(Plug.Static, at: "/", from: :garden, only: ~w(game.js garden.css))
  plug(Plug.Session, @session)
  plug(Garden.Router)
end
