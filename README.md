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

## Interactive topology laboratory

- [Live atlas](https://inquilinekea.github.io/swarm-topology-atlas/)
- [Interactive laboratory](https://inquilinekea.github.io/swarm-topology-atlas/lab.html)
- Open either bundled HTML offline (keep both next to each other for navigation).

Compare 18 architectures, including OpenAI Swarm handoffs, OpenAI Agents SDK manager-as-tool and Hugging Face smolagents managed agents. Inspect directed reachability, failures, graph Laplacian eigenmodes, Hodge decomposition with explicit filled triangles, broadcast and mass-conserving diffusion, and seeded retrieval diversity. Protocol traces are explanatory examples rather than captured API transcripts. The agent count denotes primary agents; manager or artifact nodes are additional. Hodge analysis is bounded to 420 edges and 80 vertices, with higher-density graphs still available for topology analysis. Simulated retrieval is illustrative, not a benchmark of model quality or independent evidence.

Run `node --test tests/*.cjs` and `python3 build.py` to test and regenerate both offline editions.

## CoMO communication-training workbench
[Open the CoMO workbench](https://inquilinekea.github.io/swarm-topology-atlas/como.html), or serve the repository and open `como.html`. Offline: `swarm-como-lab.html` (standalone; keep the other bundled pages beside it for cross-navigation).

Based on Xuefei Julie Wang and Yisong Yue, [How to Train Your Swarm: Counterfactual Credit for Scalable Communication](https://arxiv.org/abs/2612.10834), arXiv v1 (7 Dec 2026); [authors' project](https://recursive-knowledge.github.io/como/). The page separates:
- a deterministic shard-counting message scenario with exact message withholding,
- editable 4×4 sample rewards computing Algorithm 1 task, leave-one-out peer CMR, optional board-gain, final-answer, message and shared reward advantages,
- a seeded, independently implemented scalar-policy teaching game with message externalities; exact gradient enumeration checks raw action-independent baselines, separate from normalization/clipping,
- the authors' numerical ablations (Table 2), evidence coverage (Table 8), and distinct reported scaling and orchestrator comparisons.

The toy trains a Bernoulli logit, not an LLM, and its scores do not reproduce the paper's environments or predict actual model performance. The leave-one-out CMR estimator estimates a policy-gradient term in expectation under conditional independence; a realized score is not equivalent to an isolated causal replay. Run `node --test tests/*.cjs` and `python3 build.py` (three offline editions).
