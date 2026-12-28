# Swarm topology atlas

Interactive catalog of agent-swarm orchestration topologies: how each is wired, how its link count scales with the number of agents, and which systems use it (Markus Buehler's LAMM lab at MIT, the Swarms framework, agent-ecology work such as isingslop, and scaling studies such as MacNet).

It also includes a seed-pack generator that gives every subagent a different rare-context channel (scanned books, exact-phrase drilling, blogrolls, grey literature, cross-domain analogs, run-it-don't-read-it), so a swarm does not return the same first-page answer N times.

## Use

Open `swarm-topology-atlas.html` (single self-contained file), or serve the folder and open `index.html`.

- `data.js`: topologies, systems, evidence, channels. Edit this to add entries.
- `app.js`: layouts, charts, generator.
- `python3 build.py`: rebuilds the single-file version.

## Limits

Topology assignments are a reading of each system's own description; several systems combine patterns. Entries tagged "not re-checked" were not verified against the source. Link and hop counts describe the idealized wiring, not measurements. Buehler's swarm-scaling numbers are single-seed runs.
