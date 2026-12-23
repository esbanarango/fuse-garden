import Config

config :garden, Garden.Endpoint,
  adapter: Bandit.PhoenixAdapter,
  pubsub_server: Garden.PubSub,
  live_view: [signing_salt: "flowerpot"],
  render_errors: [formats: [html: Garden.Errors]]
