defmodule Garden.HomeTest do
  use ExUnit.Case
  import Phoenix.ConnTest
  @endpoint Garden.Endpoint
  test "serves game and signed LiveView connection" do
    conn = get(build_conn(), "/")
    html = html_response(conn, 200)
    assert html =~ "Fuse Garden"
    assert html =~ "phx-hook=\"Arcade\""
    assert html =~ "csrf-token"
    assert html =~ "data-phx-session"
    assert Plug.Conn.get_resp_header(conn, "x-content-type-options") == ["nosniff"]
  end
end

defmodule Garden.ExportTest do
  use ExUnit.Case

  test "static shell works on a project subpath without session data" do
    html = Garden.Page.static_html()
    assert html =~ ~s(id="garden")
    assert html =~ ~s(src="./game.js")
    assert html =~ ~s(href="./garden.css")
    refute html =~ "csrf-token"
    refute html =~ "data-phx-session"
  end
end
