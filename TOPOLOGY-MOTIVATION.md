# Human attention is a swarm topology problem

**Alex K. Chen · Motivation · December 30, 2026**

## The main point

> Agent swarms help create branches to make the human understand most efficiently/adaptively (like a panel of advisers to a president).

## Adaptive difficulty (lightly edited for clarity)

> Didn't the original Encyclopedia of Life have adaptive difficulty explanations? It was a kludgy implementation, but now swarms make this way better than before.

## Original motivation (verbatim)

> Isn't one point of a swarm topology to generate the data/feed in a format that the human brain can still absorb or learn from? This is what I'm trying to do with the atlases, trying to maintain data representations in a way to bridge concepts close enough to minimize the WM load for the brain to still perform a precise operation on small spatial variations of their joint or 3 way representation, which is hard for human brains to do unless they're distilled enough (see epistasis explorer)

> you have to vary the explanation enough for the human brain to be able to perform a thoughtful and not maximum entropy operation on it (and log the human interaction with it long enough to happen, multiple agents can find novel ways to vary their shared representation high enough to make the human brain compute well enough on it and a different representation of it - like adaptive gre tests do)

Sara Du, Dec 19, 2026: “[agent swarms will help scale human attention](https://x.com/saradu/status/2134150578230178118)” ([accessible copy](https://teapawt.org/saradu/status/2134150578230178118)). Her [subsequent post](https://x.com/saradu/status/2134478431954051431) emphasizes that attention management is personal. In [The coordination tax](https://www.ando.so/blog/coordination-tax), she describes agents absorbing invisible coordination work rather than imposing another feed on people.

## Design hypothesis — AI-assisted elaboration

There are two interacting topologies: the edges through which explorers exchange findings, and the human-facing representation through which those findings become learnable. Diversity upstream should not mean fragmentation downstream. For a three-variable epistasis operation, align the same response scale and reference background in adjacent slices, with stable axes and access to the underlying evidence. The human can compute a conditional contrast rather than reconstruct its prerequisites from multiple agent conversations.

An adaptive loop: several agents propose inequivalent views of the same evidence (grid, network, verbal explanation, counterexample); a shared representation contract preserves variables, units, conditioning and provenance. Offer a small next variation, wait for a human reasoning attempt, then decide whether to offer a contrasting view, harder operation, or clarification. Log representation version, prompt, human choice/answer (with consent), elapsed time, feedback and later transfer, rather than optimizing engagement or interruptions. Do not treat time spent, clicks or completion as learning. No monitoring is active here.

The [GRE General Test](https://www.ets.org/gre/test-takers/general-test/prepare/test-structure.html) adapts the difficulty of a later section using preceding performance. This is an analogy about pacing and difficulty selection, not a proposal to score people as interchangeable or a claim that GRE testing teaches them.

[Epistasis explorer](https://inquilinekea.github.io/molecular-epistasis-lab-public/#design-motivation) is the concrete example. Compare matched 2×2 slices at C=0 and C=1, where J_AB(c)=y11c−y10c−y01c+y00c. The three-way difference is J_AB(1)−J_AB(0). Use one common response scale and keep all eight corners visible. The main design question is whether a person can reason about the contrast and later reconstruct it without the original scaffold.

**Test:** randomize matched evidence across an unaligned feed, static aligned atlas, and adaptively varied aligned views. Hold the underlying data and presentation time budget constant where possible. Measure answer accuracy, time, confidence calibration, delayed transfer, and interruption burden separately. Preserve exploratory surprise and contradictory evidence rather than optimizing for a single score. No human or model performance claim is made.

## Further motivation — independent presentation axes and human adaptation

> Um the swarm should independently vary HOW it presents its different axis of presenting information to the user and THEN notice which way of presenting information to the user (include estimated cognitive demand by seeing how the user's brain responds most robustly (with highest dynamical adaptation and resilience) ) results in the user most smartly implementing the presentation for their decisions

> That's how to scale human attention

> A lot of what I'm trying to do is PUT EVERYTHING (and their relations) IN MENTAL SPACE TOGETHER IN THE MOST LOSSLESS FASHION POSSIBLE so that AI can finally stitch them together

Alex recalled the last sentence during this discussion; its earlier publication location is not verified.

**Proposed design (AI-assisted):** preserve a versioned evidence graph and all accessible source information; vary the *representation* as an independently controllable vector: spatial alignment, encoding, granularity, scaffolding, sequence/pacing, and challenge. Agents propose diverse renderings on the same evidence; compare one axis at a time initially, then balanced combinations to estimate interactions. Randomize/counterbalance matched tasks, separate agent identity from rendering, control practice and task difficulty. The shared controller evaluates accuracy, novel transfer, recovery after a change, calibration, decision quality and estimated effort separately. Estimate demand from voluntary effort ratings, correctness-conditioned latency, hints, errors, recovery and delayed transfer; these are noisy behavioral proxies, not direct measures of brain dynamics or intelligence. Test whether the human can actually use a comparison in a decision, justify its rationale, revise under counterevidence and evaluate consequences. Do not maximize agreement or engagement; useful challenge and novelty may be necessary. Reserve held-out representations and allow the person to change difficulty or stop. Any records must be opt-in, inspectable, deletable and private by default. No telemetry or adaptive model is deployed. This is a hypothesis, not a validated measure of neurological resilience.

## Correction: mutual information of the presented PCs

> THESE ARE NOT THE RIGHT WORDS, you mean varying the mutual information of the different PCs that the agent presents to the user to see which makes the user respond most intelligently to

The objective is the human–representation coupling, not agent productivity. Vary the mutual information between PCs presented together, including pairwise overlap and joint task-relevant information. A principal-component basis, if actually defined, is uncorrelated on the fitting data but not necessarily independent. Distinguish I(Z_i;Z_j), for overlaps among presentation channels, from I(T;Z_1,Z_2,Z_3), where T is the target distinction. Pairwise MI alone cannot recover higher-order complementary information: for independent fair bits X and Y, T=X XOR Y has I(T;X)=I(T;Y)=0 but I(T;X,Y)=1 bit. This is a synthetic information-theoretic example, not a cognitive result. In the epistasis explorer, compare matched presentations of the same cube (raw slices, shared baseline + residual, marginal and conditional effects). Estimate MI over an explicitly defined ensemble, not a single screenshot. Hold source evidence, task, uncertainty and budget constant, vary selection/projection/grouping and compare actual reasoning, transfer, recovery and decisions. Do not assume high or low MI is universally best. No MI estimates or human monitoring are deployed.

## Addendum: intent drift — when a better output loses the original intent

*Alex's comment, lightly edited for clarity:*

> Another thing I want to understand is how much drift occurs between the human's original intent and what is presented back to them after their input passes through an agent swarm. The human can at least error-correct once the output comes back. But what if the swarm produces something so out-of-distribution (and in some respects so much better than what the human had imagined) that the human approves it even though it has lost something essential about their original intent? The very quality of the output can make that loss harder to notice.

This is not an argument against surprising the human. It is a distinction between expanding an intention and silently replacing it. Approval of the final output is not, by itself, evidence of fidelity to the original intent: the output may already have changed the human's frame of reference.

**Proposed additional test:** Preserve the original input alongside the swarm's evolving interpretation. Make additions, omissions, changed objectives and agent-introduced assumptions visible. Distinguish what the human originally wanted, what was newly discovered, and what the human consciously chose to revise. Evaluate intent drift separately from output quality, decision quality and approval.
