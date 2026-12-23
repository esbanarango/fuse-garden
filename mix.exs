defmodule Garden.MixProject do
  use Mix.Project

  def project do
    [
      app: :garden,
      version: "0.1.0",
      elixir: "~> 1.18",
      deps: [
        {:phoenix, "1.8.19"},
        {:phoenix_live_view, "1.2.18"},
        {:phoenix_html, "4.4.0"},
        {:bandit, "1.16.0"},
        {:jason, "1.4.5"}
      ]
    ]
  end

  def application, do: [mod: {Garden, []}, extra_applications: [:logger, :crypto]]
end
