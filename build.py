"""Bundle index.html + data.js + app.js into one self-contained file."""
import pathlib
d = pathlib.Path(__file__).parent
h = (d / "index.html").read_text()
for f in ("data.js", "app.js"):
    h = h.replace(f'<script src="{f}"></script>', "<script>\n" + (d / f).read_text() + "</script>")
(d / "swarm-topology-atlas.html").write_text(h)
