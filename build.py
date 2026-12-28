"""Build both offline HTML editions from their respective source files."""
from pathlib import Path
d=Path(__file__).parent
def bundle(src,out,scripts,css=()):
    h=(d/src).read_text()
    for f in css:
        h=h.replace(f'<link rel="stylesheet" href="{f}">',"<style>\n"+(d/f).read_text()+"\n</style>")
    for f in scripts:
        tag=f'<script src="{f}"></script>'
        assert tag in h, f
        h=h.replace(tag,"<script>\n"+(d/f).read_text().replace("</script","<\\/script")+"\n</script>")
    h=h.replace('href="lab.html','href="swarm-topology-lab.html').replace('href="index.html','href="swarm-topology-atlas.html').replace('href="como.html','href="swarm-como-lab.html').replace('href="orchestration.html','href="swarm-orchestration-lab.html').replace('href="control.html','href="swarm-control-lab.html').replace('href="faults.html','href="swarm-fault-atlas.html').replace('href="harness.html','href="swarm-visual-harness.html')
    (d/out).write_text(h)
bundle("index.html","swarm-topology-atlas.html",["topology-core.js","data.js","app.js"])
bundle("lab.html","swarm-topology-lab.html",["topology-core.js","lab.js"],["lab.css"])

bundle("como.html","swarm-como-lab.html",["como-core.js","como.js"],["lab.css","como.css"])

bundle("orchestration.html","swarm-orchestration-lab.html",["topology-core.js","orchestration-core.js","orchestration.js"],["lab.css","orchestration.css"])

bundle("control.html","swarm-control-lab.html",["topology-core.js","orchestration-core.js","control-core.js","control.js"],["lab.css","orchestration.css","control.css"])

bundle("faults.html","swarm-fault-atlas.html",["topology-core.js","orchestration-core.js","fault-core.js","faults.js"],["lab.css","faults.css"])

bundle("harness.html","swarm-visual-harness.html",["harness-core.js","harness.js"],["harness.css"])
