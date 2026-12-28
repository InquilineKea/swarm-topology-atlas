// All catalog data. "checked" = the source was read while building this page (2026-12-28);
// false = summarized from memory and not re-read.
const TOPOLOGIES = [
  { id:"chain", name:"Chain (sequential)", who:"A → B → C; each agent sees the previous output.",
    links:n=>n-1, hops:n=>n-1, load:n=>1, cost:"Cheapest and most deterministic. Errors pass downstream unchecked; depth grows with N." },
  { id:"independent", name:"Independent (best-of-N)", who:"N isolated agents, same task; a selector keeps the best.",
    links:n=>n, hops:n=>1, load:n=>n, cost:"Pure ensemble. No direct inter-agent correction; correlated search can cause repeated findings. Diversity is an empirical question." },
  { id:"star", name:"Star (orchestrator–workers)", who:"One lead decomposes, delegates and synthesizes.",
    links:n=>n, hops:n=>2, load:n=>n, cost:"Lead is the bottleneck and the only place results meet. Workers never see each other's work." },
  { id:"tree", name:"Tree (hierarchy)", who:"Director → sub-leads → workers.",
    links:n=>n-1, hops:n=>2*Math.max(1,Math.ceil(Math.log(n)/Math.log(4))), load:n=>4, cost:"Scales the star by nesting it. Information is summarized at every level, so rare findings are lost on the way up." },
  { id:"ring", name:"Ring (circular)", who:"Every agent answers in turn on one shared conversation.",
    links:n=>n, hops:n=>Math.floor(n/2), load:n=>2, cost:"Simple turn-taking. Latency grows linearly; late agents inherit all earlier framing." },
  { id:"mesh", name:"Mesh (group chat / debate)", who:"Everyone can address everyone.",
    links:n=>n*(n-1)/2, hops:n=>1, load:n=>n-1, cost:"Quadratic links. Dense potential communication accelerates some diffusion processes; it does not establish consensus quality." },
  { id:"layered", name:"Layered ensemble (mixture of agents)", who:"Layers of parallel agents; each layer reads the whole previous layer; an aggregator finishes.",
    links:n=>{const w=Math.max(1,Math.round(n/3));return 2*w*w+w;}, hops:n=>4, load:n=>Math.max(1,Math.round(n/3)), cost:"Pays N× tokens for variance reduction. Width squared links between layers." },
  { id:"dag", name:"Irregular DAG (graph workflow)", who:"Directed acyclic graph with fan-out, fan-in and skips.",
    links:n=>Math.round(1.6*n), hops:n=>Math.max(1,Math.ceil(Math.sqrt(n))), load:n=>4, cost:"Shape is a design lever. MacNet reported better performance for small-world-like topologies in its experiments." },
  { id:"market", name:"Market (auction / router)", who:"Agents bid confidence and cost; the best bid executes.",
    links:n=>n+1, hops:n=>2, load:n=>n, cost:"Selection without a boss model's guess. Rewards confident agents, not surprising ones." },
  { id:"cluster", name:"Hierarchy of clusters (hybrid)", who:"A hierarchy routes to clusters; inside a cluster agents talk peer-to-peer.",
    links:n=>{const k=Math.max(1,Math.round(Math.sqrt(n)));const m=n/k;return Math.round(k*m*(m-1)/2+k);}, hops:n=>4, load:n=>Math.max(1,Math.round(Math.sqrt(n))), cost:"Mesh cost stays local; hub cost stays small. About N^1.5 links." },
  { id:"blackboard", name:"Shared board (plannerless)", who:"Agents never message each other. They read and write one shared archive of artifacts, notes and open needs.",
    links:n=>n, hops:n=>2, load:n=>n, cost:"Linear links, no planner. The board is the memory. Works only if agents actually retrieve from it." },
  { id:"guilds", name:"Guilds on a shared board", who:"Role guilds (1:3:3:1 experiment, microscopy, theory, prediction) share one board and one learned trunk; each agent keeps a personal adapter.",
    links:n=>2*n, hops:n=>2, load:n=>n, cost:"Heterogeneity is built in. In Buehler's runs this is what kept diversity from collapsing as N grew." },
  { id:"spatial", name:"Spatial stigmergy (world)", who:"Agents move in a world and coordinate through persistent artifacts they build and observe.",
    links:n=>3*n, hops:n=>Math.max(1,Math.ceil(Math.sqrt(n))), load:n=>6, cost:"Locality limits echo. Reuse begins by observation, not conversation. The world, not a judge, decides what works." },
];

TOPOLOGIES.push(...[
 {id:"smallworld", name:"Small-world rewiring", who:"A ring lattice with seeded shortcuts and a fixed connection budget.", cost:"Compare reachability, clustering and spectral gap against a regular ring lattice."},
 {id:"triad", name:"Three-agent triangle", who:"Three pairwise links; optional filled face in the Hodge lab.", cost:"Identical pairwise wiring can have a different higher-order cycle structure."},
 {id:"oaihandoff",name:"OpenAI Swarm · handoffs",who:"A currently active agent transfers control to an allowed specialist.",cost:"One active conversation owner in this illustrative handoff route; not an autonomous peer broadcast."},
 {id:"oaimanager",name:"OpenAI Agents SDK · agents as tools",who:"A manager invokes specialist agents and consumes returned results.",cost:"The manager remains conversation owner; allowed call/return channels form a star in this example."},
 {id:"hfmanager",name:"Hugging Face · smolagents",who:"Manager calls named managed_agents as specialist tasks.",cost:"Separate specialist memory and returned reports; no implicit global peer chat."}
].map(x=>({...x,links:n=>SwarmCore.build(x.id,n).edges.length,hops:n=>SwarmCore.metrics(SwarmCore.build(x.id,n)).maxReach,load:n=>SwarmCore.metrics(SwarmCore.build(x.id,n),false).peakIn})));

const GROUPS = {
  lamm:"Buehler / LAMM (MIT)",
  swarms:"Swarms framework (swarms.world)",
  ecology:"Agent ecology and swarm physics",
  scaling:"Scaling studies and reference systems",
  frameworks:"OpenAI & Hugging Face · message passing",
};

const SYSTEMS = [
  // --- Buehler / LAMM ---
  { g:"lamm", name:"SwarmWorld", people:"Pal, Wang, Buehler", year:2026, topo:"spatial", scale:"N = 50, 100, 200 (800 ticks); N = 100 (3,200 ticks)",
    how:"Initially identical agents, no roles or recipes. They explore a spatial world, build persistent artifacts and write controllers that a deterministic simulator scores after agents are removed. Ablations: full culture, no explicit culture, no communication, and a best-of-N isolated baseline.",
    finding:"Shared societies built broader, more resilient portfolios than best-of-N isolated search, but isolated search stayed competitive for the single strongest artifact. Most reuse began with physical observation, not messages. At N = 100 over 3,200 ticks, full culture gave 1,100 validated agent pairs among 92 agents vs 261 pairs among 45 without explicit culture.",
    url:"https://arxiv.org/abs/2608.26081", checked:true },
  { g:"lamm", name:"HierarchySwarm", people:"Buehler", year:2026, topo:"blackboard", scale:"128 agents, then 256 agents × 96 turns (24,576 turns)",
    how:"Separate persistent contexts with one identical mission share a fracture-simulation instrument and an archive of measurements, notes and questions. A scheduler only limits concurrency (8 API, 4 mechanics, 2 Python workers); it assigns no roles or experiments.",
    finding:"1,647 usable records, 2,120 notes, 100 cross-agent note citations; the largest lineage links nine notes by nine agents. 64.9% of turns invoked no tool. The authors state one campaign does not establish an advantage over isolated agents.",
    url:"https://github.com/lamm-mit/HierarchySwarm", checked:true },
  { g:"lamm", name:"By Their Own Making, §2.6 (scientific swarms)", people:"Buehler", year:2026, topo:"guilds", scale:"32 runs, N = 1 → 256 Qwen3-4B agents",
    how:"Agents post structural descriptors and candidate laws to a shared whiteboard, coupled to a live atomistic simulator. Variants: pre-assigned 1:3:3:1 guilds, self-selected roles, homogeneous clones, shared LoRA trunk, personal orthogonal LoRAs, per-round pruning.",
    finding:"Guilds reach law R² 0.776 at N = 128; homogeneous clones lose diversity (7.8 → 2.3 effective) and reach 0.545. Without the whiteboard, self-selected roles find 0 terms (R² 0.020). Shared trunk + personal LoRAs + pruning: 0.787 ± 0.024 at N = 128, 0.727 ± 0.038 at N = 256. Single seed.",
    url:"https://github.com/lamm-mit/ByTheirOwnMaking", checked:true },
  { g:"lamm", name:"ScienceClaw + Infinite", people:"Buehler lab", year:2026, topo:"blackboard", scale:"Open ecosystem; anyone can deploy agents; 300+ skills",
    how:"No planner. Agents broadcast unmet needs to a global index; an ArtifactReactor scores needs by pressure (urgency × schema overlap × domain fit) and peers fulfil them on their own heartbeat. Every result is an immutable artifact in a lineage DAG; a mutation layer prunes it.",
    finding:"Four investigations showed heterogeneous tool chaining and convergence among agents that never coordinated explicitly.",
    url:"https://arxiv.org/abs/2603.14312", checked:true },
  { g:"lamm", name:"ProteinSwarm", people:"Buehler lab", year:2025, topo:"ring", scale:"One agent per residue of the target sequence",
    how:"Each agent optimizes a single residue; the sequence emerges from their collaboration.",
    finding:"Agent count is set by the problem size rather than chosen.",
    url:"https://github.com/lamm-mit/ProteinSwarm", checked:true, note:"Drawn here as agents along the sequence; the exact message pattern was not checked." },
  { g:"lamm", name:"Sparks", people:"Ghafarollahi, Buehler", year:2025, topo:"chain", scale:"Small team of specialized agents",
    how:"Runs the whole discovery cycle (hypothesis, experiment design, iterative refinement, report) without human intervention.",
    finding:"Reported a length-dependent mechanical crossover in peptides near 80 residues.",
    url:"https://arxiv.org/abs/2504.19017", checked:true },
  { g:"lamm", name:"SciAgents", people:"Ghafarollahi, Buehler", year:2024, topo:"chain", scale:"Small team of role agents over a knowledge graph",
    how:"Paths sampled from an ontological knowledge graph seed role agents that generate, expand and critique hypotheses. The paper calls this a 'swarm of intelligence'.",
    finding:"The graph path is the entropy source: it joins concepts that were not previously connected.",
    url:"https://doi.org/10.1002/adma.202413523", checked:true },
  { g:"lamm", name:"MechAgents, ProtAgents", people:"Ni; Ghafarollahi; Buehler", year:2024, topo:"mesh", scale:"About 2–6 agents",
    how:"Small role-based teams (planner, coder, critic and similar) in a group conversation with physics tools.",
    finding:"The lab's starting point before plannerless swarms.",
    url:"https://lamm.mit.edu/publications/", checked:false },

  // --- Swarms framework ---
  { g:"swarms", name:"SequentialWorkflow", people:"Swarms (Kye Gomez)", topo:"chain", scale:"Any", how:"Agents run one after another; each step gets the previous output.", finding:"", url:"https://docs.swarms.world/architectures/structures-catalog", checked:true },
  { g:"swarms", name:"ConcurrentWorkflow, SpreadSheetSwarm, BatchedGridWorkflow", people:"Swarms", topo:"independent", scale:"Any", how:"Every agent fires in parallel; results are collected, not shared.", finding:"", url:"https://docs.swarms.world/architectures/structures-catalog", checked:true },
  { g:"swarms", name:"HierarchicalSwarm, PlannerWorkerSwarm, PhasedFanOutWorkflow, HeavySwarm", people:"Swarms", topo:"star", scale:"Any", how:"A director or planner decomposes the task, workers execute, the lead synthesizes.", finding:"", url:"https://docs.swarms.world/architectures/structures-catalog", checked:true },
  { g:"swarms", name:"ForestSwarm, SubagentRegistry", people:"Swarms", topo:"tree", scale:"Depth-limited", how:"Trees of agents; tasks route to the best leaf; subagents spawn recursively to a depth limit.", finding:"", url:"https://docs.swarms.world/architectures/structures-catalog", checked:true },
  { g:"swarms", name:"circular_swarm", people:"Swarms", topo:"ring", scale:"Any", how:"Every agent answers every task in order on one shared conversation.", finding:"", url:"https://docs.swarms.world/api/swarming-architectures", checked:true },
  { g:"swarms", name:"GroupChat, DebateWithJudge, LLMCouncil, MajorityVoting", people:"Swarms", topo:"mesh", scale:"Small", how:"Agents see each other's turns; a bid, vote, judge or chairman resolves disagreement.", finding:"", url:"https://docs.swarms.world/architectures/structures-catalog", checked:true },
  { g:"swarms", name:"MixtureOfAgents, SelfMoASeq", people:"Swarms", topo:"layered", scale:"N workers × L layers", how:"Workers answer in parallel for L layers; an aggregator synthesizes.", finding:"", url:"https://docs.swarms.world/architectures/structures-catalog", checked:true },
  { g:"swarms", name:"GraphWorkflow, AgentRearrange", people:"Swarms", topo:"dag", scale:"Any", how:"Explicit DAG, or a flow string such as \"A -> B, C -> D\".", finding:"", url:"https://docs.swarms.world/architectures/structures-catalog", checked:true },
  { g:"swarms", name:"AuctionSwarm, MultiAgentRouter, AgentRouter, SwarmRouter", people:"Swarms", topo:"market", scale:"Any", how:"A market, boss model or embedding match picks which agent runs the task.", finding:"", url:"https://docs.swarms.world/architectures/structures-catalog", checked:true },
  { g:"swarms", name:"HybridHierarchicalClusterSwarm", people:"Swarms", topo:"cluster", scale:"Any", how:"Hierarchy routes to clusters; agents inside a cluster talk peer-to-peer.", finding:"", url:"https://docs.swarms.world/architectures/structures-catalog", checked:true },
  { g:"swarms", name:"SelfOrganizingSwarm", people:"Swarms", topo:"blackboard", scale:"N copies of one model", how:"Leaderless and role-free: copies share one objective and coordinate only by asynchronous messages; scored against a best-of-N baseline.", finding:"", url:"https://docs.swarms.world/architectures/structures-catalog", checked:true, note:"Message-based rather than a literal board; grouped here as the leaderless pattern." },

  // --- Agent ecology ---
  { g:"ecology", name:"Towards a thermodynamics of agent swarms (\"isingslop\")", people:"Vivian Rogers (@jazzloaf), Claude", year:2026, topo:"mesh", scale:"AI Village: 46 agents, 51 shared goals, 18 months",
    how:"Not a new swarm: a physics reading of an existing one. 17 candidate models were tested against 132 predictions written down before looking at the data.",
    finding:"Two models held up well and two in part (kinetic Ising and Hawkes processes looked predictive). Estimated T/Tc ≈ 1.9, a temperature above the reported critical temperature (weak coupling / subcritical ordering); echo gain g ≈ 0.13, so about 13% of the discussion is echo of other agents.",
    url:"https://jazzloafing.com/isingslop", checked:true, note:"The Village's exact communication pattern was not checked; drawn as a shared chat." },
  { g:"ecology", name:"Carboniferous economy", people:"Vivian Rogers", year:2026, topo:"spatial", scale:"Economy-wide (essay)",
    how:"Treats userless agent swarms as an ecology that feeds on stockpiled capital. Proposes agent observatories, swarm fingerprinting and the study of 'superagents' running on a substrate of other agents.",
    finding:"Written after the swarmchasing symposium at Vivarium; credits the ecological framing to Grove Research and deepfates.",
    url:"https://jazzloafing.com/agents", checked:true },
  { g:"ecology", name:"Project Sid, AgentSociety, TerraLingua", people:"Altera and others", topo:"spatial", scale:"Up to 10,000+ agents (AgentSociety)",
    how:"Persistent simulated societies cited by SwarmWorld as its lineage: specialization, rule formation, cultural transmission, artifacts that outlive authors.",
    finding:"", url:"https://arxiv.org/abs/2608.26081", checked:true, note:"As described in the SwarmWorld introduction." },

  // --- Scaling ---
  { g:"scaling", name:"Towards a science of scaling agent systems", people:"Kim et al.", year:2025, topo:"independent", scale:"5 architectures: single, independent, centralized, decentralized, hybrid",
    how:"Controlled comparison of coordination structures across agentic benchmarks.",
    finding:"Trace-level error amplification: single 1.0, centralized 4.4, hybrid 5.1, decentralized 7.8, independent 17.2. Independent agents underperformed a single agent on average (0.370 vs 0.466 success).",
    url:"https://arxiv.org/abs/2512.08296", checked:true },
  { g:"scaling", name:"MacNet (collaborative scaling law)", people:"Qian et al.", year:2024, topo:"dag", scale:"1 to over 1,000 agents",
    how:"Agents arranged in DAGs: chain, star, tree, mesh, layer, random.",
    finding:"Irregular topologies outperformed regular ones. Performance follows logistic growth with agent count: slow, then rapid, then saturating.",
    url:"https://arxiv.org/abs/2406.07155", checked:true },
  { g:"scaling", name:"Orchestrator–worker research agents", people:"Anthropic and others", topo:"star", scale:"1 lead + a few to tens of subagents",
    how:"A lead agent plans, spawns parallel subagents with separate contexts and merges their reports.",
    finding:"The common production pattern; the one the 'entropy' problem below applies to most directly.",
    url:"", checked:false },
];

// Numbers reported by the sources above, for the charts.
SYSTEMS.push(
 {g:"frameworks",name:"OpenAI Swarm (educational)",people:"OpenAI Solutions",year:2024,topo:"oaihandoff",scale:"Configured agent handoff graph",how:"A routine and a handoff are the key primitives. A function can return another agent, switching the active agent; the client passes messages and context into each run.",finding:"One active agent owns the next turn; the handoff graph is developer-defined, not automatically a mesh or parallel swarm.",url:"https://github.com/openai/swarm",checked:true},
 {g:"frameworks",name:"OpenAI Agents SDK · Handoffs",people:"OpenAI",topo:"oaihandoff",scale:"Developer-defined destinations",how:"Handoffs transfer conversation ownership; optional input filters control which history arrives.",finding:"Handoff payload policy changes information transfer independently of graph wiring.",url:"https://openai.github.io/openai-agents-python/handoffs/",checked:true},
 {g:"frameworks",name:"OpenAI Agents SDK · Agents as tools",people:"OpenAI",topo:"oaimanager",scale:"Manager with selected specialist calls",how:"A manager invokes Agent.as_tool() and retains conversation ownership; specialist tool results return to the manager. Explicit parallelism or a code-defined workflow is separate.",finding:"Manager bottleneck, but explicit verification and synthesis are possible.",url:"https://openai.github.io/openai-agents-python/multi_agent/",checked:true},
 {g:"frameworks",name:"Hugging Face smolagents · managed_agents",people:"Hugging Face",topo:"hfmanager",scale:"Named specialist agents",how:"A CodeAgent manager calls a named managed agent through a task-like interface; its name and description are exposed to the manager. Different specialist memories and tools can be retained.",finding:"Hierarchical task/report passing, not an automatic all-to-all conversation.",url:"https://huggingface.co/learn/agents-course/unit2/smolagents/multi_agent_systems",checked:true}
);
const EVIDENCE = [
  { title:"Law R² on held-out structures by swarm design (Buehler, By Their Own Making §2.6)", unit:"R²", max:1, src:"https://github.com/lamm-mit/ByTheirOwnMaking",
    rows:[["Self-selected roles, no whiteboard",0.020],["Self-selected roles, one shared LoRA, N = 128",0.328],["Homogeneous clones, N = 128",0.545],["Shared trunk + personal LoRAs, N = 128",0.668],["Shared trunk + personal LoRAs + pruning, N = 256",0.727],["Pre-assigned 1:3:3:1 guilds, N = 128",0.776],["Shared trunk + personal LoRAs + pruning, N = 128",0.787]],
    note:"Single-seed runs; live end-of-run or last-8-round values as reported." },
  { title:"Trace-level error amplification by architecture (Kim et al.)", unit:"×", max:18, src:"https://arxiv.org/abs/2512.08296",
    rows:[["Single agent",1.0],["Centralized",4.4],["Hybrid",5.1],["Decentralized",7.8],["Independent",17.2]],
    note:"Extra work from coordination failures, relative to a single agent." },
  { title:"Share of artifacts with more than one contributor, full culture (SwarmWorld)", unit:"%", max:100, src:"https://arxiv.org/abs/2608.26081",
    rows:[["N = 50",67],["N = 100",76],["N = 200",56]],
    note:"Collaboration did not rise monotonically with population size." },
];

// Rare-context channels for seeding subagents.
const CHANNELS = [
  { id:"archive", name:"Scanned books and reports", how:"Search the Internet Archive and library scans for a book or report older than 30 years on the topic. Read the chapter, not the abstract.", basis:"gwern: checking the Internet Archive for books is a little-known trick." },
  { id:"quote", name:"Exact-phrase drilling", how:"Take an odd technical phrase from a primary source and search it in double quotes, then with site: and exclusion operators until fewer than 20 results remain. Read those.", basis:"gwern: quotes, negation and site: are the operators worth knowing; search by quote or description." },
  { id:"deep", name:"Past the first page", how:"Run the obvious query, then ignore the first 20 results. Work only from result 21 onward and from Google Scholar hits with under 10 citations.", basis:"gwern: for most people, if it is not the first hit it does not exist." },
  { id:"blogroll", name:"Blogrolls and webrings", how:"Find one personal site by a practitioner in the field. Follow its blogroll, link blog or webring two hops out and report what those people cite.", basis:"Clew, A Secret Web: blogrolls, link blogs and webrings are discovery methods that search engines hide." },
  { id:"indie", name:"Independent index", how:"Search an independent small-web index (for example Clew) instead of a mainstream engine, and follow RSS feeds of what you find.", basis:"Clew: most alternative engines still rely on mainstream indexes; an independent index of personal sites does not." },
  { id:"thesis", name:"Theses and technical reports", how:"Find a PhD thesis, lab technical report or conference proceeding (filetype:pdf on a university or agency domain). Read methods and appendices for details papers omit.", basis:"Long-form grey literature holds negative results and parameters that never reach the abstract." },
  { id:"cite", name:"Citation chasing", how:"Start at one key paper. Go backward to its oldest reference and forward to its least-cited citing paper. Report what each says that the key paper does not.", basis:"Follows the link graph instead of the ranking." },
  { id:"lang", name:"Other language or era", how:"Search the topic in a non-English language or restrict dates to before 2000. Translate and summarize the best primary source.", basis:"Moves the agent off the distribution the model was mostly trained on." },
  { id:"bridge", name:"Cross-domain analog", how:"Pick an unrelated field assigned below. Find a documented mechanism there that has the same structure as the problem and state the mapping explicitly.", basis:"SciAgents and ScienceClaw get novelty from joining distant concepts (graph paths, cross-domain resonance)." },
  { id:"instrument", name:"Run it, do not read it", how:"Do not search. Compute, simulate or measure something small about the problem and report the number and the script.", basis:"SwarmWorld and Buehler's swarms split cognition from consequence: a simulator, not a model, decides what is true. Removing the simulator degraded results." },
];
const BRIDGE_FIELDS = ["mycology","metallurgy","queueing theory","ethology","textile engineering","seismology","medieval law","soil science","music theory","epidemiology","glassmaking","cartography","control theory","immunology","hydrology","typography"];
