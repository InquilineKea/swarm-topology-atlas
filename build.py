"""Build or verify all seven standalone HTML workbenches.

Sources are authoritative. The generated files should be committed alongside them.
Use --check for a read-only preflight and --manifest for the exact dependency list.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BUNDLES = (
    ("index.html", "swarm-topology-atlas.html", ("topology-core.js", "data.js", "app.js"), ()),
    ("lab.html", "swarm-topology-lab.html", ("topology-core.js", "lab.js"), ("lab.css",)),
    ("como.html", "swarm-como-lab.html", ("como-core.js", "como.js"), ("lab.css", "como.css")),
    ("orchestration.html", "swarm-orchestration-lab.html", ("topology-core.js", "orchestration-core.js", "orchestration.js"), ("lab.css", "orchestration.css")),
    ("control.html", "swarm-control-lab.html", ("topology-core.js", "orchestration-core.js", "control-core.js", "control.js"), ("lab.css", "orchestration.css", "control.css")),
    ("faults.html", "swarm-fault-atlas.html", ("topology-core.js", "orchestration-core.js", "fault-core.js", "faults.js"), ("lab.css", "faults.css")),
    ("harness.html", "swarm-visual-harness.html", ("harness-core.js", "harness.js"), ("harness.css",)),
)
# Match the original build's link transformation order; anchor/query suffixes stay intact.
NAVIGATION = ("lab.html", "index.html", "como.html", "orchestration.html", "control.html", "faults.html", "harness.html")
OUTPUTS = {src: out for src, out, _, _ in BUNDLES}


def read(name: str) -> str:
    return (ROOT / name).read_text(encoding="utf-8")


def replace_once(h: str, tag: str, payload: str, source: str) -> str:
    count = h.count(tag)
    if count != 1:
        raise ValueError(f"{source}: expected exactly one {tag!r}, found {count}")
    return h.replace(tag, payload, 1)


def render(src: str, scripts: tuple[str, ...], css: tuple[str, ...]) -> bytes:
    h = read(src)
    for f in css:
        h = replace_once(h, f'<link rel="stylesheet" href="{f}">', "<style>\n" + read(f) + "\n</style>", src)
    for f in scripts:
        payload = read(f).replace("</script", "<\\/script")
        h = replace_once(h, f'<script src="{f}"></script>', "<script>\n" + payload + "\n</script>", src)
    for link in NAVIGATION:
        h = h.replace(f'href="{link}', f'href="{OUTPUTS[link]}')
    return h.encode("utf-8")


def fingerprint(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()[:12]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--check", action="store_true", help="Fail if an output is missing or stale; write nothing.")
    group.add_argument("--manifest", action="store_true", help="Print the source/output dependencies as JSON; write nothing.")
    args = parser.parse_args()

    if args.manifest:
        print(json.dumps([{"source": src, "output": out, "scripts": scripts, "css": css}
                          for src, out, scripts, css in BUNDLES], indent=2))
        return 0

    # Render everything before writing anything, so a missing include cannot leave a
    # partially rebuilt release. Fail explicitly rather than silently omitting assets.
    try:
        rendered = [(src, out, scripts, css, render(src, scripts, css)) for src, out, scripts, css in BUNDLES]
    except (OSError, UnicodeError, ValueError) as err:
        print(f"Bundle preflight failed: {err}", file=sys.stderr)
        return 2

    stale = []
    for src, out, scripts, css, expected in rendered:
        path = ROOT / out
        current = path.read_bytes() if path.is_file() else None
        if current == expected:
            print(f"OK       {out} ({fingerprint(expected)})")
            continue
        old = fingerprint(current) if current is not None else "missing"
        if args.check:
            stale.append(out)
            print(f"STALE    {out}: {old} -> {fingerprint(expected)}; inputs: {', '.join((src, *scripts, *css))}", file=sys.stderr)
        else:
            path.write_bytes(expected)
            print(f"REBUILT  {out} ({old} -> {fingerprint(expected)})")

    if stale:
        print("Run python3 build.py and commit the changed generated HTML alongside its sources, then rerun python3 build.py --check.", file=sys.stderr)
        return 1
    print(f"All {len(BUNDLES)} offline bundles are consistent.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
