# Human attention is a swarm topology problem

**Alex K. Chen · Motivation · December 30, 2026 · updated January 1, 2027**

Alex's own words are the block quotes. Everything else is AI-assisted elaboration.

[Web version](https://inquilinekea.github.io/swarm-topology-atlas/human-attention-topology.html) · Branch you can try: [Making agents scale to human attention](https://inquilinekea.github.io/swarm-topology-atlas/agents-scale-to-human-attention.html) · Rotation test: [Turn the view, keep the evidence](https://inquilinekea.github.io/swarm-topology-atlas/rotation-memory-test.html) · Six tellings of one rule: [Until it clicks](https://inquilinekea.github.io/swarm-topology-atlas/until-it-clicks.html)

## The main point

> Agent swarms do their best to make separate (sometimes competing) branches to present evidence that the executive human’s attention can understand/take in (like a panel of advisers to a president) so that the "president" can make their decision.

## Adaptive difficulty (lightly edited for clarity)

> Didn't the original Encyclopedia of Life have adaptive difficulty explanations? It was a kludgy implementation, but now swarms make it way easier than before.

## Original motivation (verbatim)

> Isn't one point of a swarm topology to generate the data/feed in a format that the human brain can still absorb or learn from? This is what I'm trying to do with the atlases, trying to maintain data representations in a way to bridge concepts close enough to minimize the WM load for the brain to still perform a precise operation on small spatial variations of their joint or 3 way representation, which is hard for human brains to do unless they're distilled enough (see epistasis explorer)

> you have to vary the explanation enough for the human brain to be able to perform a thoughtful and not maximum entropy operation on it (and log the human interaction with it long enough to happen, multiple agents can find novel ways to vary their shared representation high enough to make the human brain compute well enough on it and a different representation of it - like adaptive gre tests do)

Sara Du, Dec 19, 2026: “[agent swarms will help scale human attention](https://x.com/saradu/status/2134150578230178118)” ([accessible copy](https://teapawt.org/saradu/status/2134150578230178118)). Her [subsequent post](https://x.com/saradu/status/2134478431954051431) emphasizes that attention management is personal. [The coordination tax](https://www.ando.so/blog/coordination-tax), by the Ando team, argues for giving teams back the attention that coordination takes, without creating another stream to manage.

## Design hypothesis — AI-assisted elaboration

There are two interacting topologies: the edges through which explorers exchange findings, and the human-facing representation through which those findings become learnable. Diversity upstream should not mean fragmentation downstream. For a three-variable epistasis operation, align the same response scale and reference background in adjacent slices, with stable axes and access to the underlying evidence. The human can compute a conditional contrast rather than reconstruct its prerequisites from multiple agent conversations.

An adaptive loop: several agents propose inequivalent views of the same evidence (grid, network, verbal explanation, counterexample); a shared representation contract preserves variables, units, conditioning and provenance. Offer a small next variation, wait for a human reasoning attempt, then decide whether to offer a contrasting view, harder operation, or clarification. Log representation version, prompt, human choice/answer (with consent), elapsed time, feedback and later transfer, rather than optimizing engagement or interruptions. Do not treat time spent, clicks or completion as learning. No monitoring is active here.

The [GRE General Test](https://www.ets.org/gre/test-takers/general-test/prepare/test-structure.html) adapts the difficulty of a later section using preceding performance. This is an analogy about pacing and difficulty selection, not a proposal to score people as interchangeable or a claim that GRE testing teaches them.

[Epistasis explorer](https://inquilinekea.github.io/molecular-epistasis-lab-public/#design-motivation) is the concrete example. Compare matched 2×2 slices at C=0 and C=1, where J_AB(c)=y11c−y10c−y01c+y00c. The three-way difference is J_AB(1)−J_AB(0). Use one common response scale and keep all eight corners visible.

An invented example, as B's step (what switching B on adds) at A=0 and A=1:

| | A = 0 | A = 1 | The step |
| --- | --- | --- | --- |
| C = 0 | +0.8 | +0.4 | shrinks by 0.4 |
| C = 1 | +1.0 | +1.2 | grows by 0.2 |

The flip depends on the scale. After a square root, or log(1 + y), the step shrinks in both rows and the flip is gone, so any claim about a flip has to say which scale it's on. It's also delicate: calling the +0.2 at two standard errors needs each cell's standard error down at 0.05.
 The main design question is whether a person can reason about the contrast and later reconstruct it without the original scaffold.

The test is set out in [How to test it](#how-to-test-it) below.

## Further motivation — independent presentation axes and human adaptation

> Um the swarm should independently vary HOW it presents its different axis of presenting information to the user and THEN notice which way of presenting information to the user (include estimated cognitive demand by seeing how the user's brain responds most robustly (with highest dynamical adaptation and resilience) ) results in the user most smartly implementing the presentation for their decisions

> That's how to scale human attention

> A lot of what I'm trying to do is PUT EVERYTHING (and their relations) IN MENTAL SPACE TOGETHER IN THE MOST LOSSLESS FASHION POSSIBLE so that AI can finally stitch them together

Alex recalled the last sentence during this discussion; its earlier publication location is not verified.

**Proposed design (AI-assisted):** preserve a versioned evidence graph and all accessible source information; vary the *representation* as an independently controllable vector: spatial alignment, encoding, granularity, scaffolding, sequence/pacing, and challenge. Agents propose diverse renderings on the same evidence; compare one axis at a time initially, then balanced combinations to estimate interactions. Randomize/counterbalance matched tasks, separate agent identity from rendering, control practice and task difficulty. The shared controller evaluates accuracy, novel transfer, recovery after a change, calibration, decision quality and estimated effort separately. Estimate demand from voluntary effort ratings, correctness-conditioned latency, hints, errors, recovery and delayed transfer; these are noisy behavioral proxies, not direct measures of brain dynamics or intelligence. Test whether the human can actually use a comparison in a decision, justify its rationale, revise under counterevidence and evaluate consequences. Do not maximize agreement or engagement; useful challenge and novelty may be necessary. Reserve held-out representations and allow the person to change difficulty or stop. Any records must be opt-in, inspectable, deletable and private by default. No telemetry or adaptive model is deployed. This is a hypothesis, not a validated measure of neurological resilience.

**How the next view gets picked (proposed):** drop any view that does worse on transfer than the plain aligned view by more than the noise; drop any above the effort limit the person set; of what's left, show the one with the best transfer, and one time in five show the least-tried one instead. The person sees all the scores and can overrule the pick.

**Keep the first study small:** the axes already make 384 combinations. With right-or-wrong answers, telling 70% accuracy from 80% takes about 290 trials per view (5% two-sided, 80% power). Start with two axes, pool across people, and use a graded score like the rebuild from memory.

## Correction: mutual information of the presented PCs

> THESE ARE NOT THE RIGHT WORDS, you mean varying the mutual information of the different PCs that the agent presents to the user to see which makes the user respond most intelligently to

The objective is the human–representation coupling, not agent productivity. Vary the mutual information between PCs presented together, including pairwise overlap and joint task-relevant information. A principal-component basis, if actually defined, is uncorrelated on the fitting data but not necessarily independent. Distinguish I(Z_i;Z_j), for overlaps among presentation channels, from I(T;Z_1,Z_2,Z_3), where T is the target distinction. Pairwise MI alone cannot recover higher-order complementary information: for independent fair bits X and Y, T=X XOR Y has I(T;X)=I(T;Y)=0 but I(T;X,Y)=1 bit. This is a synthetic information-theoretic example, not a cognitive result. In the epistasis explorer, compare matched presentations of the same cube (raw slices, shared baseline + residual, marginal and conditional effects). Estimate MI over an explicitly defined ensemble, not a single screenshot. Hold source evidence, task, uncertainty and budget constant, vary selection/projection/grouping and compare actual reasoning, transfer, recovery and decisions. Do not assume high or low MI is universally best. No MI estimates or human monitoring are deployed.

**Rotation is how you turn the dial.** For Gaussian data, principal components share no mutual information, so there's nothing to vary until you rotate them. Turn two of them by an angle θ and they share

    I(θ) = ½ log₂[ 1 + (λ₁ − λ₂)² sin²(2θ) / (4 λ₁ λ₂) ]

where λ₁ and λ₂ are their variances. With variances of 4 and 1 that is 0.00 bits at 0°, 0.09 at 15°, 0.25 at 30° and 0.32 at 45°. If the variances are equal, rotating does nothing. The total information about any target stays the same at every angle. What changes is how much of it a limited reader can get out, which Xu et al. call [usable information](https://arxiv.org/abs/2002.10689). Data that isn't Gaussian can share information even when it's uncorrelated, so there it has to be estimated.

You can try this: [Turn the view, keep the evidence](https://inquilinekea.github.io/swarm-topology-atlas/rotation-memory-test.html) shows the same pattern unturned, turned 45° so its bars move together, and turned 45° so they move opposite, and measures what you remember of each.

## Clarification, December 31, 2026: rotate and re-present at the same time

> Agent swarms can both rotate and change how the different PCAs of the representation are presented to the human at the same time so the human brain (limited as it can be) can properly take it in.

> Rotating the view of PCA also means what text you send someone and how, how much distance there is between concepts, and how this helps prevent independent visual memory decay between both visual subfields and working-memory slots of what they're doing.

So "vary the mutual information" (December 30) and "rotate the representation" (December 31) are one experiment, and the second says how to run it. Explore basis rotations and presentation changes jointly: z = Uᵀ(x − μ), z′ = Rz, v = P(z′; θ), where U is a fitted PCA basis, R a rotation within the kept subspace and P the presentation map. Keep the original coordinates and an explicit mapping, so the person can find their way back and correct the swarm's reading.

## Addendum: intent drift — when a better output loses the original intent

*Alex's comment, lightly edited for clarity:*

> Another thing I want to understand is how much drift occurs between the human's original intent and what is presented back to them after their input passes through an agent swarm. The human can at least error-correct once the output comes back. But what if the swarm produces something so out-of-distribution (and in some respects so much better than what the human had imagined) that the human approves it even though it has lost something essential about their original intent? The very quality of the output can make that loss harder to notice.

This is not an argument against surprising the human. It is a distinction between expanding an intention and silently replacing it. Approval of the final output is not, by itself, evidence of fidelity to the original intent: the output may already have changed the human's frame of reference.

**Proposed additional test:** Preserve the original input alongside the swarm's evolving interpretation. Make additions, omissions, changed objectives and agent-introduced assumptions visible. Distinguish what the human originally wanted, what was newly discovered, and what the human consciously chose to revise. Evaluate intent drift separately from output quality, decision quality and approval.

## Clarification, January 1–2, 2027: change the representation until it clicks

> My kind of idea involved varying the representation (like words) that any agent feeds a human so a human can understand complicated things they otherwise wouldn't be able to understand if a swarm didn't figure out the way to finally make them understand something complicated.

Example first: for a fair coin p=(0.5,0.5) and overconfident q=(0.9,0.1), KL(p ‖ q) ≈ 0.737 bits (extra expected log loss or ideal code length); reversing them yields ≈0.531 bits. The numerical, coding and asymmetry explanations are three routes into the same idea.

Alex clarified on January 2 that KL divergence was an example of a topic to explain, not the intended measure between readers. He once asked someone:

> how many times did someone have to explain KL divergence to you for you to finally understand it

 There is a recursive quality to asking about the number of representations needed to comprehend a measure of distributional difference. Separately, an optional experimental measure is KL(p ‖ q) between reference and learner answer distributions over common questions: expected excess log loss in bits, not literal missing understanding. Test transfer independently. The earlier ambiguous wording is preserved in Git history.

So the swarm's job is a search: try tellings that differ in kind, not just in wording, keep the one that closes the gap, and then test it again on fresh questions, because the best of many tellings looks good by luck alone. [Until it clicks](https://inquilinekea.github.io/swarm-topology-atlas/until-it-clicks.html) lets you try this, with one complicated rule told six ways and a prompt that runs the same loop on any topic.

There's a version with live agents too: [Make it click](https://claude.ai/artifact/WtAm7CCcWWe1FYsYGR3ksM). It was generated quickly, without much thought, and hasn't been properly tested, so treat it as a rough prototype. It needs a Claude account.

## How to test it

Give everyone the same evidence, the same exposure time and the same compute budget. Then compare:

- **Baselines:** an unaligned multi-agent feed, a static aligned atlas, and the best single fixed view, chosen beforehand on other people.
- **What changes:** rotation alone, presentation alone, and both together, adapted to the person.
- **Borrowed sequence:** the exact views another person's adaptive run produced. It has the same variety, with none of the adapting.
- **The swarm itself:** one agent making every view, many agents working alone, and many agents that see each other's work.

| If this is why it works | You'd see |
| --- | --- |
| Seeing several views helps by itself | Borrowed sequence matches adaptive, and both beat the best fixed view |
| Fitting the view to the person helps | Adaptive beats the borrowed sequence |
| One view is simply better for everyone | The best fixed view does as well as adaptive |
| A swarm finds better views | Many agents beat one agent on the same budget |
| The swarm's topology matters | Agents that see each other's work do better, or worse, than agents working alone |

Only the last two rows test the title. The second row has a high bar: a 2008 review found [virtually no evidence](https://pubmed.ncbi.nlm.nih.gov/26162104/) that matching instruction to someone's learning style helps.

Include four-way items. When people read graphs of interactions, accuracy and speed [fell from three-way to four-way](https://doi.org/10.1111/j.0956-7976.2005.00782.x), and five-way was at chance (Halford et al., 2005), so four-way is where a better view has the most room to help.

Measure accuracy, time, calibration, delayed transfer and interruption burden separately. The idea loses if adaptive variation doesn't improve transfer, distracts from the operation, or trades accuracy for perceived fluency. If many agents don't beat one on the same budget, drop the swarm part. No human or model performance claim is made.
