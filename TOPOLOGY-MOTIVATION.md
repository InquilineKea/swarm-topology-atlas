# Human attention is a swarm topology problem

**Alex K. Chen · Motivation · December 30, 2026**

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
