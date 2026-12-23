dir = "_site/fuse-garden"
File.mkdir_p!(dir)
File.write!(Path.join(dir, "index.html"), Garden.Page.static_html())
File.cp!("priv/static/garden.css", Path.join(dir, "garden.css"))
File.touch!(Path.join(dir, ".nojekyll"))
