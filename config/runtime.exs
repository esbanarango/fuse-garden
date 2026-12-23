import Config

secret =
  if config_env() == :prod,
    do: System.fetch_env!("SECRET_KEY_BASE"),
    else: Base.encode64(:crypto.strong_rand_bytes(64))

port = String.to_integer(System.get_env("PORT", "3000"))

config :garden, Garden.Endpoint,
  secret_key_base: secret,
  http: [ip: {0, 0, 0, 0}, port: port],
  url: [host: "localhost", port: port],
  check_origin:
    (case System.get_env("CODEX_PREVIEW_HOST") do
       nil -> :conn
       host -> ["https://#{host}", "http://localhost:#{port}", "http://127.0.0.1:#{port}"]
     end)
