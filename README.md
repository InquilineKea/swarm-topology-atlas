# Swarm topology atlas

> **The main point:** Agent swarms do their best to make separate (sometimes competing) branches to present evidence that the executive human’s attention can understand/take in (like a panel of advisers to a president) so that the "president" can make their decision.
>
> Alex K. Chen

**[Try the branches: making agents scale to human attention](https://inquilinekea.github.io/swarm-topology-atlas/agents-scale-to-human-attention.html)**

**[Rotation test: turn the view, keep the evidence](https://inquilinekea.github.io/swarm-topology-atlas/rotation-memory-test.html)**

**[Until it clicks: one complicated rule, told six ways](https://inquilinekea.github.io/swarm-topology-atlas/until-it-clicks.html)**

**[Topology motivation: human attention and learnable joint representations](https://inquilinekea.github.io/swarm-topology-atlas/human-attention-topology.html)** · [Original quote and motivation document](TOPOLOGY-MOTIVATION.md).

[Biomedical Bets: hypothesis generation versus independent verification](https://inquilinekea.github.io/swarm-topology-atlas/human-attention-topology.html#biomedical-bets) — 327 preliminary hypotheses, data auditing and human-attention routing.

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

## Coordination dynamics laboratory

Open [orchestration.html](orchestration.html) or the standalone offline bundle
`swarm-orchestration-lab.html`. A seeded discrete-time orchestration engine
runs a four-branch research artifact workflow: scatter, read version, CPU work,
routed commit, final integrity check. Six directed graph architectures have
equal node counts and one reserved coordinator; homes can be central or sharded.
Finite per-node message service, hop latency, jobs, work, time quantum, switching
penalty, and temporary hub/worker outages are adjustable. Inspect exact event
logs, live routes, artifact bits, CPU occupancy and queues. Snapshot overwrite,
optimistic CAS, idempotent merge and a serialized lease are different actual
commit implementations, not labels on fixed traces. Set union is valid only
for this modeled immutable evidence set, not general conflicting content.

The 288-case benchmark uses 12 matched seeds for all 24 graph/policy pairs.
Paired outage trials preserve task durations; temporary failure pauses rather
than destroys memory. Connected cumulants are descriptive small-sample
statistics. Measured signed traffic is decomposed using the graph Hodge engine.
Four matched shock runs calculate a second finite difference, not a fitted
Volterra kernel. With a separately declared linear model A=dI+cP, the exact
singular gains of matrix powers and finite-horizon controllability Gramian
are computed; these are model quantities, not measured LLM dynamics.
No external requests, real agent invocation, secrets, or private notebook
contents are included. Tests check race/lease semantics, matched workloads,
resource conservation, deadlock, Hodge and numerical operator identities.

## Control and resilience atlas

`control.html` (offline `swarm-control-lab.html`) adds actual admission control
and three nonpreemptive schedulers to the discrete orchestration engine. FIFO,
shortest-job-first (known synthetic job lengths), verifier-first, and round
robin are tested on identical seeds. Compare a 288-mission arrival × quantum
sweep and 160-mission admission cap × scheduler sweep; Pareto nondominance
uses verified coverage, CPU ticks and finite-deadline penalized latency.
No unadmitted job is dropped from the denominator. Node-by-node outages are
paired against an unperturbed baseline. The response matrix is discrete
one-sided sensitivity per unit change, not a differential Hessian. A separate
finite Fourier transform of the assumed linear propagation operator's impulse
history depicts forcing-frequency response without claiming physical resonance.
All summaries are downloadable as JSON.


## Paired fault interaction atlas

[Open the fault atlas](https://inquilinekea.github.io/swarm-topology-atlas/faults.html), or open the standalone offline bundle `swarm-fault-atlas.html`. A fixed communication graph is used on every seed; only the seeded task workload changes between repetitions. The baseline, all single-node faults and all unordered simultaneous two-node faults use the same per-seed workload. For six nodes and eight workloads this is 176 simulations. The diagonal is single-node adverse change; the off-diagonal is the four-corner interaction J = L(A,B) − L(A) − L(B) + L(∅), separately calculated for each seed. Positive values mean extra harm, not all pair failures being terrible; negative interactions may reflect floors/ceilings, shared bottlenecks or actual buffering. Compare joint harm and directed reachability separately. Eight seeded repeats are descriptive, not confidence intervals. Selected pairs replay actual joint and matched single-fault histories, including queue counts and verified publications. Export all corners, signed contrasts and selected traces locally. No real agent calls.

## Visual swarm harness

[Open the live visual swarm harness](https://inquilinekea.github.io/swarm-topology-atlas/harness.html) or the offline `swarm-visual-harness.html`. The persistent coordinator allocates up to 40 concurrent temporary workers across five departments; each result must pass a bounded verification queue. Replay real deterministic events, compare short-lived vs pooled executors on matched draws, adjust failures and dependency constraints, inspect individual bundle histories, export a JSON trace, and approve a simulated release locally. No model calls, no credentials, and no real code migration. Inspired by Minsang Choi's swarm animation and Sara Du's distinction between identity and execution processes.


## Release checklist (generated offline HTML)

The seven `swarm-*.html` offline editions are generated from the matching web pages and their JS/CSS dependencies. Edit the source files, not the generated editions. Before committing a change:

```bash
python3 build.py
python3 build.py --check
node --test tests/*.cjs
git diff --stat
```

`--check` is read-only and names every missing/stale output and its input dependencies. `python3 build.py --manifest` lists every source and output in machine-readable form. Commit changed generated editions together with their source changes.

CI keeps the mathematical tests separate from offline-bundle verification. The bundle regression tests deliberately exercise a stale harness, a missing output, and a missing required stylesheet include in isolated temporary fixtures. The regular build renders all seven editions before writing any output; it refuses missing or duplicate required include tags rather than silently publishing an incomplete set. Browser-only smoke tests remain under `tests/browser/` and are not accidentally run in headless Node CI.

## Scientific audit swarms (Casey Handmer case study)

[Open the audit swarm](https://inquilinekea.github.io/swarm-topology-atlas/science-audit.html). Source-linked reported astrophysics and Alzheimer’s screening measurements, independent verification architecture, citation-copying example and an interactive hypothetical confusion-matrix / review-capacity model. This page is a self-contained HTML lesson (except optional related-project footer); keep it beside the offline atlas for navigation. It does not adjudicate named cases or estimate research fraud prevalence.

## Research swarm catalog

28 newly source-linked examples as of December 29, 2026: 8 formal and natural-language math systems, 16 scientific research systems, and 4 adjacent agentic methods labeled separately. [Mathematics](https://inquilinekea.github.io/swarm-topology-atlas/?group=math#systems-catalog) · [Science](https://inquilinekea.github.io/swarm-topology-atlas/?group=science#systems-catalog) · [Compare role workflows](https://inquilinekea.github.io/swarm-topology-atlas/#research-compare). The role sequence and idealized graph are explanatory abstractions, not raw message traces. Evaluation outcomes cannot be compared as universal scores.

## Research workflow diagrams

[Open Research Workflow Atlas](https://inquilinekea.github.io/swarm-topology-atlas/research-workflows.html). Six source-derived, illustrative directed role/artefact diagrams: Station mathematics, OpenProver, Cogentic, Co-Scientist, Robin and Handmer ScienceAudit. Select roles to inspect incoming/outgoing evidence, disable multiple roles, compare ordinary reachability with explicit AND/OR prerequisite availability, and calculate single-role cuts. Diagrams are editorial abstractions, not recorded execution traces. The page is self-contained except optional related-project footer; role dependency counts are not measured system resilience.
