import type { SymposiumIdea } from "../types/idea";

export const newIdeas: SymposiumIdea[] = [
  {
    id: "ergodicity-trap",
    slug: "the-ergodicity-trap",
    title: "The Ergodicity Trap",
    subtitle: "Why a coin flip with +5% expected return every round still mathematically bankrupts you.",
    creator: "Symposium Editorial",
    creatorRole: "Decision Science & Probability",
    dateCreated: "2026-12-30",
    complexity: 7,
    discipline: "Probability & Risk",
    accentColor: "#34D399",
    secondaryColor: "#E9A16B",
    badge: "Featured",
    readMinutes: 6,
    hook: {
      headline:
        "I offer you a coin flip: Heads, your wealth grows +50%. Tails, it drops −40%. Expected return is +5% per flip. Play 100 times, and you are mathematically guaranteed to go broke.",
      quote:
        "Expected value averages across parallel universes you will never inhabit. You only get to live inside one timeline.",
      promptHint: "Slide the Kelly bet fraction yourself to watch ruin flip into exponential wealth",
      prediction: {
        question:
          "Heads +50%, Tails −40% on your whole bankroll (+5% expected return per flip). After 100 flips, what happens to a typical player?",
        options: [
          {
            id: "erg-rich",
            label: "Grows dramatically (+5% compounded 100 times)",
            isCorrect: false,
            feedback:
              "That's the group average across parallel universes—driven by 1-in-25,000 lucky streaks. For one player, 1 Head + 1 Tail shrinks $100 to $90 (−10%)!",
          },
          {
            id: "erg-broke",
            label: "Shrinks toward pennies ($0.52 median!)",
            isCorrect: true,
            feedback:
              "Exactly right! Multiplicative losses hurt harder than gains help (1.5 × 0.6 = 0.90), so going all-in guarantees decay unless you size your bet down to ~25% Kelly.",
          },
        ],
      },
      visual: {
        kind: "builtin",
        visualId: "ergodicity-hook",
        description:
          "Labeled log-scale simulation of 56 parallel lives showing one lucky outlier pulling the group average upward while the typical player sinks toward zero.",
      },
    },
    main: {
      intro:
        "Textbook math says this coin is a goldmine: 0.5 × 1.50 + 0.5 × 0.60 = 1.05 (+5% expected return per flip). Yet for one person playing sequentially, 1 Head and 1 Tail leave $100 × 1.50 × 0.60 = $90—a 10% loss every two flips.",
      keyPoints: [
        {
          id: "kelly-interactive",
          title: "The Cure: Size Your Stake (200-Flip Live Lab)",
          text: "At 100% stake below, nearly every timeline collapses toward pennies—watch the live 1-Head + 1-Tail formula at the top read $90 (−10%). Now click '25% Kelly ★' (keeping 75% safe each flip). The exact same 60 coin-flip histories suddenly flip from ruin to compounding wealth ($346 median!).",
          takeaway: "Even a winning game becomes a trap if you stake too large a slice of wealth you can't respawn.",
          visual: {
            kind: "builtin",
            visualId: "ergodicity-kelly",
            description: "Interactive 200-flip, 60-universe Kelly Criterion lab with labeled log Y-axis and live 1H+1T arithmetic.",
            interactive: true,
          },
        },
        {
          id: "ensemble-vs-time",
          title: "Why Group Averages Lie: The 2-Flip Proof",
          text: "Look at all 4 equally likely outcomes after just 2 flips: one lucky person (HH) hits $225, pulling the 4-person group average up to $110.25 (+10.3%)—yet 3 out of 4 players actually lost money! Toggle to '100 Flips' to see how rare 1-in-25,000 outliers (70+ heads = $46.9M+) pull the mean to $13,150 while 86% lose money and the median player holds $0.52.",
          takeaway: "Whenever someone pitches an 'average return,' ask whether it is averaged across people or across time.",
          visual: {
            kind: "builtin",
            visualId: "ergodicity-universes",
            description: "Interactive 2-flip 4-universe tree proof with toggle to 100-flip honest log-scale comparison.",
            interactive: true,
          },
        },
        {
          id: "absorbing-barriers",
          title: "Absorbing Barriers Kill Expected Value",
          text: "Russian Roulette pays millions for a 5-in-6 chance of winning—huge expected value across 6 players. Played sequentially by one person, the time average is certain death. Any choice with an absorbing barrier (margin call, fatal risk, total trust collapse) cannot be judged by expected value.",
          takeaway: "One zero anywhere in a multiplicative chain turns every prior and future win into zero.",
          visual: {
            kind: "builtin",
            visualId: "ergodicity-barrier",
            description: "Annotated comparison of an all-in path hitting the $0 ruin floor versus survival-sized compounding.",
          },
        },
      ],
      conclusion:
        "What looks like 'irrational caution' in classical textbooks—buying insurance, avoiding leverage, diversifying, keeping cash buffers—is actually optimal mathematics once you remember you only live one timeline.",
    },
    full: {
      sections: [
        {
          id: "peters-breakthrough",
          title: "Additive vs. Multiplicative: Why Economics Missed Time",
          content:
            "Physicist Ole Peters showed that for 300 years economics patched paradoxes by inventing subjective 'utility curves'—assuming humans simply dislike risk emotionally.\n\nToggle between Additive (+$50/−$40) and Multiplicative (+50%/−40%) on the left. In an additive game, group average and personal timeline match (it is ergodic). Once wealth compounds multiplicatively, maximizing your long-run personal growth rate AUTOMATICALLY produces caution and Kelly sizing—no psychology required.",
          quote:
            "Averages over ensembles of systems do not reflect the experience of an individual system over time unless the system is ergodic—and wealth is not ergodic.",
          quoteAuthor: "Ole Peters, Nature Physics (2019)",
          visual: {
            kind: "builtin",
            visualId: "ergodicity-additive-vs-mult",
            description: "Interactive comparison between an ergodic additive game and a non-ergodic multiplicative game.",
            interactive: true,
          },
        },
        {
          id: "leverage-cliff",
          title: "The Hidden Cliff: Why 2× Kelly Gives Zero Growth",
          content:
            "Drag the scrubber along the Kelly Growth Parabola on the left. For our +50% / −40% coin, growth peaks at exactly 25% stake (+0.62%/flip).\n\nNotice the dramatic asymmetry: betting Half-Kelly (12.5%) keeps 75% of the peak growth rate while cutting volatility in half. Betting Double-Kelly (50%) drops your median growth to literally 0.00%—all the whiplash, zero compounding! Past 50%, expected value keeps climbing while your actual wealth decays toward zero.",
          visual: {
            kind: "builtin",
            visualId: "ergodicity-parabola",
            description: "Interactive Kelly growth rate parabola plotting stake fraction (0-100%) against typical growth per flip.",
            interactive: true,
          },
        },
        {
          id: "life-applications",
          title: "Where This Changes Real Decisions",
          content:
            "Career & Startups: Joining a lottery-ticket venture works when you can run multiple uncorrelated rounds (low burn, transferable skills, diversification). Betting your entire solvency on one roll violates ergodicity.\n\nInvesting: Using Half-Kelly captures three-quarters of optimal compounding with far smaller drawdowns—and explains why leveraged funds blow up even when their long-term thesis is right.\n\nSurvivor Advice: Billionaires who went all-in are the 1-in-1,000 branch pulling up the group average. Copying their bet size without their safety net is a textbook non-ergodic error.",
          visual: {
            kind: "preset",
            preset: "feedback-loop",
            params: {
              title: "SURVIVAL-FIRST COMPOUNDING",
              labels: ["Avoid Ruin", "Size ≤ Half-Kelly", "Repeat N Times"],
              accent: "#34D399",
              secondaryAccent: "#44CFCB",
              caption: "Survival is the strict prerequisite to compounding",
            },
            description: "Feedback loop illustrating survival-first multiplicative compounding.",
          },
        },
      ],
      practicalHeuristic: {
        title: "The Single-Timeline Test",
        rule: "Never take a bet whose downside can knock you out of the game—no matter how glittering the expected value. When risks compound multiplicatively, optimize the median timeline (Half-Kelly), never the arithmetic mean.",
        whenToUse: [
          "Sizing investments, leverage, or concentrated equity bets",
          "Evaluating 'take bigger risks' advice from extreme outliers",
          "Deciding whether to buy catastrophic insurance (health, liability, backups)",
        ],
      },
      limitations: [
        "Kelly sizing assumes you know the true win probabilities and payoffs—overestimating your edge leads directly to over-betting, which is why practitioners default to Half-Kelly.",
        "If risks are small, additive, and insured (e.g., diversified portfolio of tiny independent bets), ensemble expected value and time average nearly coincide.",
        "Pure growth-rate optimization ignores interim emotional or liquidity constraints—a 50% drawdown can still force liquidation before long-run compounding arrives.",
      ],
      references: [
        {
          text: "Peters, O. (2019). The ergodicity problem in economics. Nature Physics, 15, 1216–1221.",
          url: "https://www.nature.com/articles/s41567-019-0732-0",
        },
        {
          text: "Kelly, J. L. (1956). A New Interpretation of Information Rate. Bell System Technical Journal.",
          url: "https://en.wikipedia.org/wiki/Kelly_criterion",
        },
        {
          text: "Taleb, N. N. (2018). Skin in the Game: Hidden Asymmetries in Daily Life.",
          url: "https://en.wikipedia.org/wiki/Ergodicity_economics",
        },
      ],
    },
    responses: [
      {
        id: "r-erg-1",
        author: "Marcus V.",
        text: "Seeing the 2-flip tree (3 of 4 players losing while the average is +10.3%) followed by dragging the 200-flip Kelly slider down to 25% made position sizing click permanently.",
        citations: [],
        dateCreated: "2026-12-28",
        votes: 34,
      },
    ],
  },
  {
    id: "schelling-tipping-point",
    slug: "schellings-tipping-point-of-tolerance",
    title: "The Tipping Point of Tolerance",
    subtitle: "How mild, neighborly preferences spontaneously fracture a diverse city into extreme segregation.",
    creator: "Symposium Editorial",
    creatorRole: "Complexity & Emergence",
    dateCreated: "2026-12-30",
    complexity: 6,
    discipline: "Complex Systems",
    accentColor: "#E9A16B",
    secondaryColor: "#44CFCB",
    badge: "New Heuristic",
    readMinutes: 5,
    hook: {
      headline:
        "Imagine a city where nobody is prejudiced—everyone happily lives in a diverse neighborhood as long as just 1 in 3 neighbors looks like them. Watch what happens anyway.",
      quote:
        "Extreme collective patterns do not require extreme individual motives. Small local nudges cascade into macro-level phase transitions.",
      promptHint: "Hover any tile and compare 25% vs 35% preference on the exact same mixed city",
      prediction: {
        question:
          "Everyone happily lives in a diverse neighborhood as long as at least 35% of neighbors match them (accepting 65% different!). Where does the city settle?",
        options: [
          {
            id: "sch-mixed",
            label: "Mostly mixed (~50–55% same-group)",
            isCorrect: false,
            feedback:
              "Because 35% sits just past Schelling's 33% tipping cliff, each resident who moves tips their old neighbors below 35%, cascading all the way to ~80% enclaves!",
          },
          {
            id: "sch-seg",
            label: "Heavily segregated (~80% same-group enclaves!)",
            isCorrect: true,
            feedback:
              "Yes! Mild individual comfort-seeking cascades nonlinearly into extreme macro-level sorting once it crosses the ~33% phase transition.",
          },
        ],
      },
      visual: {
        kind: "builtin",
        visualId: "schelling-hook",
        description:
          "Animated 10×10 Schelling city starting randomly mixed (50%) and crystallizing into ~80% enclaves under a mild 36% same-group rule.",
      },
    },
    main: {
      intro:
        "In 1971, Nobel laureate Thomas Schelling placed pennies and dimes on a checkerboard and uncovered a disturbing mathematical law: when even a few residents move to avoid feeling isolated, their exit tips their neighbors over the edge too.",
      keyPoints: [
        {
          id: "schelling-lab",
          title: "Watch the 33% Tipping Cliff Live (Hover Any Tile)",
          text: "Every dark dot marks an unhappy resident whose matching neighbors fell below the rule. Click '25% Mixed'—the city settles happily mixed (~54% same-group). Now click '35% Cliff ★' (starting from the exact same mixed city!): everyone STILL happily accepts 65% different neighbors, yet chain-reaction moves lock the city into ~80% enclaves.",
          takeaway: "Use 'Step 1' to watch a single resident's departure flip their neighbors from happy to unhappy.",
          visual: {
            kind: "builtin",
            visualId: "schelling-lab",
            description: "Interactive 12×12 Schelling city with tile hover inspector, Step 1 domino control, and deterministic reset.",
            interactive: true,
          },
        },
        {
          id: "motive-fallacy",
          title: "Why Intent ≠ Outcome: The Phase-Transition S-Curve",
          text: "Scrub the slider below across the shaded 30%–38% cliff. Notice the dashed 'If outcome = intent' line versus the steep coral reality curve: a tiny 10-point nudge in personal comfort (25% → 35%) triggers a nearly 30-point leap in citywide segregation (54% → 81%).",
          takeaway: "Never assume a dramatically polarized group outcome requires dramatically hostile individuals.",
          visual: {
            kind: "builtin",
            visualId: "schelling-phase-curve",
            description: "Interactive phase-transition S-curve plotting Individual Preference (0-60%) against Final Same-Group Neighbors (50-100%).",
            interactive: true,
          },
        },
        {
          id: "echo-chambers",
          title: "Why Algorithmic Feeds Hit the Cliff in Hours",
          text: "The exact same 35% comfort rule runs at wildly different speeds depending on switching friction. Moving houses takes years, slowing urban sorting. Online, 'moving' costs a single thumb swipe—and recommendation engines relocate you automatically, locking echo chambers in hours.",
          takeaway: "Lower switching friction accelerates Schelling sorting from decades down to minutes.",
          visual: {
            kind: "builtin",
            visualId: "schelling-friction",
            description: "Three-lane comparison of switching friction vs time to form isolated clusters.",
          },
        },
      ],
      conclusion:
        "Good intentions alone cannot preserve a diverse community, workplace, or news feed. Because mild comfort-seeking cascades nonlinearly into separation, staying mixed requires an active, small preference for variety.",
    },
    full: {
      sections: [
        {
          id: "micromotives",
          title: "Zoom In: How One Neighbor Leaving Triggers a Domino Chain",
          content:
            "Why does a 35% rule snowball all the way to 80%? Test it directly on the 3×3 block on the left.\n\nAt the start, YOU (center Amber tile) have 3 Amber and 4 Teal neighbors (3/7 = 43% ≥ 35%)—you are completely happy living as a minority! Click 'Simulate 1 Exit →' to remove just ONE Amber neighbor. Your share drops to 2/6 (33% < 35%). Now YOU leave—which drops the remaining Amber neighbors below 35% too.",
          quote:
            "People get separated along many lines and in many ways. There is segregation by sex, age, income, language, religion, color, taste, and the accidents of historical location.",
          quoteAuthor: "Thomas Schelling, Micromotives and Macrobehavior (1978)",
          visual: {
            kind: "builtin",
            visualId: "schelling-domino",
            description: "Interactive 3×3 neighborhood domino rule sandbox.",
            interactive: true,
          },
        },
        {
          id: "anti-sorting",
          title: "The Surprising Cure: A Mild Preference for Mix",
          content:
            "Follow-up research on Schelling's model uncovered an encouraging counter-force. Toggle 'Prefer Mix ON' in the live city on the left.\n\nResidents still want at least 35% similar neighbors, PLUS they also feel bored inside >72% homogenous bubbles. That modest taste for variety actively dissolves enclaves and stabilizes a vibrant, integrated city (~56% same-group).",
          visual: {
            kind: "builtin",
            visualId: "schelling-diversity",
            description: "Live anti-sorting experiment toggling a mild preference for mixed neighborhoods.",
            interactive: true,
          },
        },
      ],
      practicalHeuristic: {
        title: "The Emergent Diagnosis Check",
        rule: "Before blaming a polarized or siloed group outcome on extreme malice, check whether mildly reasonable individual habits—amplified by low switching friction—produce the exact same cliff.",
        whenToUse: [
          "Auditing your own social and news feeds for silent echo-chamber drift",
          "Diagnosing departmental silos inside growing teams",
          "Analyzing social polarization without demonizing the people inside it",
        ],
      },
      limitations: [
        "Schelling's checkerboard omits structural forces like housing costs, zoning laws, and historical policy—mild preferences can amplify segregation, not excuse systemic barriers.",
        "High moving friction (leases, mortgages, school ties) slows or dampens cascades compared to frictionless checkerboard jumps.",
        "As the Deep Dive lab shows, adding even a mild taste for diversity breaks the sorting spiral completely.",
      ],
      references: [
        {
          text: "Schelling, T. C. (1971). Dynamic Models of Segregation. Journal of Mathematical Sociology.",
          url: "https://en.wikipedia.org/wiki/Schelling%27s_model_of_segregation",
        },
        {
          text: "Schelling, T. C. (1978). Micromotives and Macrobehavior.",
          url: "https://en.wikipedia.org/wiki/Micromotives_and_Macrobehavior",
        },
      ],
    },
    responses: [
      {
        id: "r-sch-1",
        author: "Amina R.",
        text: "The 3×3 domino demo plus comparing 25% vs 35% from the exact same starting city finally made the tipping cliff crystal clear!",
        citations: [],
        dateCreated: "2026-12-29",
        votes: 22,
      },
    ],
  },
  {
    id: "braess-paradox",
    slug: "braess-paradox-price-of-anarchy",
    title: "Braess's Paradox & The Price of Anarchy",
    subtitle: "Why adding a brand-new, zero-minute shortcut can make every single person's trip strictly slower.",
    creator: "Symposium Editorial",
    creatorRole: "Game Theory & Networks",
    dateCreated: "2026-12-30",
    complexity: 7,
    discipline: "Game Theory",
    accentColor: "#F97B5C",
    secondaryColor: "#44CFCB",
    badge: "New Heuristic",
    readMinutes: 5,
    hook: {
      headline:
        "Seoul demolished a major downtown highway—and traffic got faster. Adding a faster shortcut to a network can make every single commuter strictly worse off.",
      quote:
        "When every player optimizes greedily for themselves, giving the system more capacity can destroy the equilibrium.",
      promptHint: "Trigger the selfish defection cascade from 40m temptation to 80m Nash gridlock",
      prediction: {
        question:
          "4,000 commuters currently take 65 minutes each. You open a brand-new 0-minute shortcut bridge connecting the two routes. What happens to everyone's commute?",
        options: [
          {
            id: "br-faster",
            label: "Gets faster (below 65 min)",
            isCorrect: false,
            feedback:
              "Only for the very first defectors (40 min)! Once everyone greedily switches to the shortcut, both narrow feeder roads jam up—trapping ALL 4,000 drivers at 80 minutes!",
          },
          {
            id: "br-slower",
            label: "Gets strictly SLOWER for everyone (80 min!)",
            isCorrect: true,
            feedback:
              "Right! Every driver switches because the shortcut saves time individually, landing the whole city in an 80-minute Nash trap where switching back alone costs 85 minutes.",
          },
        ],
      },
      visual: {
        kind: "builtin",
        visualId: "braess-hook",
        description:
          "Three-phase animated particle network stepping from 65m split to 40m bridge temptation to 80m Nash gridlock.",
      },
    },
    main: {
      intro:
        "Intuition insists that more roads can never hurt. Mathematician Dietrich Braess proved in 1968 that when narrow roads slow down with traffic (Cars ÷ 100 min) while wide highways stay fixed (45 min), a shiny 0-minute shortcut creates a Prisoner's Dilemma on asphalt.",
      keyPoints: [
        {
          id: "braess-playground",
          title: "Watch the Selfish Cascade (40 min Temptation → 80 min Trap)",
          text: "Hit 'Watch Selfish Cascade' below. At 0% defection, the new shortcut takes just 20 + 0 + 20 = 40 min (beating 65 min by 25 min!). Of course drivers switch. Yet as every driver greedily switches, BOTH narrow roads jam to 40 min—trapping all 4,000 drivers at 80 min, where switching back alone costs 85 min!",
          takeaway: "Only demolishing the bridge (click 'Demolish Bridge') breaks the Nash equilibrium and saves everyone 15 minutes.",
          visual: {
            kind: "builtin",
            visualId: "braess-lab",
            description: "Interactive Braess defection cascade simulator with road formulas, live car counts, and Best Move readout.",
            interactive: true,
          },
        },
        {
          id: "real-cities",
          title: "It Happens in Real Cities—and Real Sports",
          text: "In 1990 New York closed 42nd Street for Earth Day expecting gridlock; traffic flowed faster. In 2003 Seoul tore down the Cheonggyecheon elevated highway carrying 168,000 cars/day; citywide speeds rose. In basketball, the 'Ewing Theory' observes how removing a ball-dominant shortcut can unlock better team offense.",
          takeaway: "Strategic friction and constraints often protect global throughput.",
          visual: {
            kind: "preset",
            preset: "bar-comparison",
            params: {
              title: "COMMUTE TIME COMPARISON",
              labels: ["No Bridge (Optimum)", "Bridge + Coordinated", "Bridge + Selfish Nash"],
              values: [65, 65, 80],
              unit: " min",
              accent: "#44CFCB",
              secondaryAccent: "#34D399",
              caption: "Price of Anarchy = 80 / 65 = 1.23× slower purely from selfish routing",
            },
            description: "Bar comparison showing Nash equilibrium penalty when the shortcut opens.",
          },
        },
        {
          id: "digital-shortcuts",
          title: "Digital Braess Traps: Slack, Reply-All & Feeds",
          text: "Braess's Paradox isn't just about cars. Making it zero-cost to ping any coworker at any second ('the 0-minute Slack bridge') is locally faster for each sender—yet globally floods everyone's narrow cognitive bottleneck, slowing the entire company down.",
          takeaway: "Before removing friction from a human system, check if you're opening a Braess shortcut.",
          visual: {
            kind: "preset",
            preset: "flow-network",
            params: {
              title: "ATTENTION BOTTLENECK",
              labels: ["Zero-Cost Pings", "Shared Focus", "Team Output"],
              accent: "#E9A16B",
              secondaryAccent: "#F97B5C",
              caption: "Frictionless interruptions create cognitive gridlock",
            },
            description: "Network flow diagram illustrating congestion from zero-cost digital interruptions.",
          },
        },
      ],
      conclusion:
        "More options aren't automatically liberating when agents share finite bottlenecks. Sometimes the highest-leverage engineering move isn't adding a lane—it's adding deliberate friction or pricing the bottleneck.",
    },
    full: {
      sections: [
        {
          id: "price-of-anarchy",
          title: "Beating Anarchy Without Demolishing Concrete: Congestion Pricing",
          content:
            "Computer scientists Elias Koutsoupias and Christos Papadimitriou generalized Braess's discovery into the 'Price of Anarchy'—the gap between selfish Nash equilibrium and the coordinated optimum.\n\nInstead of tearing down the bridge, drag the Congestion Toll slider on the left. Pricing the bridge at 25 min-equivalent forces selfish drivers to internalize the congestion they impose on others—melting the 80-minute jam straight back down to 65 minutes!",
          quote:
            "Adding capacity to a network where users independently choose their routes can, in some cases, reduce overall performance.",
          quoteAuthor: "Dietrich Braess (1968)",
          visual: {
            kind: "builtin",
            visualId: "braess-toll-lab",
            description: "Interactive Pigouvian congestion toll simulator melting the 80m Nash jam back to 65m.",
            interactive: true,
          },
        },
        {
          id: "mechanism-design",
          title: "Three Structural Exits From Any Braess Trap",
          content:
            "Because no individual can fix a Braess trap by unilaterally acting nobly (switching alone makes YOUR commute 85 minutes!), moral lectures fail.\n\nOnly three structural exits work: (1) Remove or add friction to the shortcut (close the lane, batch Slack notifications); (2) Price the externality (congestion tolls, API rate limits); or (3) Coordinate routing centrally.",
          visual: {
            kind: "preset",
            preset: "orbital-balance",
            params: {
              title: "THREE EXITS FROM GRIDLOCK",
              labels: ["Deliberate Friction", "Congestion Pricing", "Shared Protocols"],
              accent: "#44CFCB",
              secondaryAccent: "#E9A16B",
              caption: "Aligning local incentives with global throughput",
            },
            description: "Balanced triad of institutional mechanisms that defeat Braess traps.",
          },
        },
      ],
      practicalHeuristic: {
        title: "The Shortcut Audit",
        rule: "Whenever a team, city, or product feels slower after adding a 'faster' tool, ask: did this shortcut make it cheaper for individuals to dump load onto a shared bottleneck?",
        whenToUse: [
          "Designing team communication norms (async docs vs. instant chat)",
          "Product design where '1-click' actions degrade marketplace or community quality",
          "Diagnosing why adding headcount or meetings slowed delivery",
        ],
      },
      limitations: [
        "Braess's Paradox only strikes inside a specific congestion band—at very low traffic or extreme saturation, adding a shortcut genuinely helps.",
        "It requires uncoordinated selfish routing; if a central dispatcher or congestion toll prices the bottleneck, the new bridge never makes anyone worse off.",
        "Not every piece of friction is helpful—only remove or add friction where selfish users dump load onto a shared narrow bottleneck.",
      ],
      references: [
        {
          text: "Braess, D. (1968). Über ein Paradoxon aus der Verkehrsplanung. Unternehmensforschung.",
          url: "https://en.wikipedia.org/wiki/Braess%27s_paradox",
        },
        {
          text: "Roughgarden, T. & Tardos, É. (2002). How Bad is Selfish Routing? Journal of the ACM.",
          url: "https://en.wikipedia.org/wiki/Price_of_anarchy",
        },
      ],
    },
    responses: [
      {
        id: "r-br-1",
        author: "Devon S.",
        text: "Watching the selfish cascade slider show why shortcut = 40m beats 65m at first, then traps everyone at 80m vs 85m, made Nash equilibrium instantly click.",
        citations: [],
        dateCreated: "2026-12-29",
        votes: 19,
      },
    ],
  },
  {
    id: "optimal-stopping-37-rule",
    slug: "optimal-stopping-when-to-commit",
    title: "Optimal Stopping: When to Commit",
    subtitle: "The exact mathematics of when to stop searching—for an apartment, a hire, or a partner—plus the hidden √N upgrade.",
    creator: "Symposium Editorial",
    creatorRole: "Decision Theory",
    dateCreated: "2026-12-30",
    complexity: 5,
    discipline: "Decision Theory",
    accentColor: "#44CFCB",
    secondaryColor: "#A78BFA",
    badge: "New Heuristic",
    readMinutes: 5,
    hook: {
      headline:
        "How long should you keep looking before you commit—when every option you pass is gone forever? Mathematics reveals an exact tipping point: 36.8%.",
      quote:
        "Look too briefly and you settle blind; look too long and the best choice slips into the past. The magic ratio is 1/e—and for real life, there's an even better formula.",
      promptHint: "Play the blind mystery-scale apartment tour—then beat the 37% and √N bots",
      prediction: {
        question:
          "You're touring 100 apartments in order (no going back!) and want a great top-10 place—not #1-or-bust. Should you skip the first 37% to calibrate?",
        options: [
          {
            id: "opt-37",
            label: "Yes — 37% is always mathematically optimal",
            isCorrect: false,
            feedback:
              "37% only maximizes catching exact #1—and carries a brutal 37% risk of getting stuck with the leftover last option! Skipping ~√N (10 apartments) wins a Top-10 pick ~70% of the time.",
          },
          {
            id: "opt-sqrt",
            label: "No — skip far fewer (~√N = 10) to avoid getting stuck",
            isCorrect: true,
            feedback:
              "Spot on! Unless #2 is literally worthless, √N calibration slashes leftover risk from 37% down to ~12% while landing a top-tier choice.",
          },
        ],
      },
      visual: {
        kind: "builtin",
        visualId: "stopping-hook",
        description:
          "Labeled sequential timeline showing first 37% setting benchmark=79 and leaping on #6 (95) to catch #1.",
      },
    },
    main: {
      intro:
        "Apartments in a hot city, hiring candidates, parking spots, dating—life constantly traps us in irreversible queues on an unknown scale where you only learn what 'good' looks like by passing options you can't get back.",
      keyPoints: [
        {
          id: "stopping-game",
          title: "Play It Live: Tour 12 Mystery-Scale Apartments",
          text: "Each round hides a secret score ceiling, so you can't tell whether '310 pts' is amazing or awful until you sample! Pass the first 3–4 apartments to calibrate your benchmark on the 12-slot strip, then commit to the next peak—and see how you rank against the 37% Bot and √N Bot on the exact same deck.",
          takeaway: "Calibration turns anxious guesswork into a clean two-phase rule: Explore, then Leap.",
          visual: {
            kind: "builtin",
            visualId: "stopping-game",
            description: "Playable mystery-scale 12-apartment tour with live history strip and 37% vs √N bot showdown.",
            interactive: true,
          },
        },
        {
          id: "sqrt-upgrade",
          title: "The Twist Almost Nobody Knows: Why √N Beats 37% in Real Life",
          text: "Drag the cutoff slider below across 900 simulated trials of 100 options on one shared 0–100% scale. The 37% rule maximizes catching exact #1 (37%), BUT carries a brutal 37% risk of passing #1 and getting stuck with the leftover last option! Stop around √N (~10–14%) instead: leftover risk plummets to ~12% and your odds of landing a Top-10 pick jump to ~70%.",
          takeaway: "Unless #2 is literally worthless, calibrate on ~√N options instead of burning 37%.",
          visual: {
            kind: "builtin",
            visualId: "stopping-math-chart",
            description: "Honest shared-axis 0-100% probability curve comparing Land Top 10, Catch #1, and Stuck With Last Leftover.",
            interactive: true,
          },
        },
        {
          id: "full-information",
          title: "When You Already Know the Market Distribution",
          text: "If you already know exact market benchmarks (say, median rent prices or transparent salary bands), you don't need a blind look phase at all—you use a Declining Threshold Rule: demand the top 5% early, and smoothly relax your acceptance bar as your deadline approaches.",
          takeaway: "Unknown scale? Use √N calibration. Known market? Use a declining threshold.",
          visual: {
            kind: "preset",
            preset: "branching-tree",
            params: {
              title: "CHOOSING YOUR STOPPING RULE",
              labels: ["Unknown Scale → √N", "Winner-Take-All → 37%", "Known Market → Threshold"],
              accent: "#A78BFA",
              secondaryAccent: "#44CFCB",
              caption: "Match your look window to how much #2 still counts",
            },
            description: "Decision tree mapping real-world search problems to optimal stopping strategies.",
          },
        },
      ],
      conclusion:
        "Even the mathematically optimal algorithm misses #1 more than half the time—which is oddly liberating. Follow the right stopping rule and release FOMO knowing no strategy in the universe can systematically beat your odds.",
    },
    full: {
      sections: [
        {
          id: "why-one-over-e",
          title: "Why Euler's Number e Appears Out of Thin Air",
          content:
            "Suppose you skip the first x fraction of N options and take the first subsequent option better than all of them. As N grows large, your probability of catching exact #1 converges to the remarkably clean curve P(x) = −x · ln(x).\n\nDrag the slider on the left to feel both failure modes: stop too early and your benchmark is weak; wait too long and you almost certainly walked past #1. The derivative equals zero at x = 1/e ≈ 36.8%, giving BOTH the cutoff and the win rate.",
          quote:
            "The optimal stopping rule tells us not just when to stop—it tells us when to stop regretting.",
          quoteAuthor: "Brian Christian & Tom Griffiths, Algorithms to Live By",
          visual: {
            kind: "builtin",
            visualId: "stopping-euler-curve",
            description: "Interactive analytical curve of P(#1) = -x ln(x) peaking at 1/e = 36.8%.",
            interactive: true,
          },
        },
        {
          id: "practical-life",
          title: "Your Personal Optimal Stopping Planner",
          content:
            "Put the rule to work on your next real deadline using the interactive planner on the left.\n\nSearching for an apartment with 25 days left? Under the practical √N rule, spend the first 5 days calibrating purely to learn what your budget buys—zero pressure to sign—then immediately take the first place that beats those first 5 days.",
          visual: {
            kind: "builtin",
            visualId: "stopping-planner",
            description: "Interactive personal optimal stopping calculator for any deadline or pool size N.",
            interactive: true,
          },
        },
      ],
      practicalHeuristic: {
        title: "The √N Exploration Rule",
        rule: "When choosing sequentially from N irreversible options on an unfamiliar scale and aiming for a top-tier result (not #1-or-bust), spend the first √N options purely calibrating your benchmark—then commit immediately to the first option that beats it.",
        whenToUse: [
          "Apartment hunting or house shopping on a fixed deadline",
          "Hiring for a role with a rolling pipeline of candidates",
          "Deciding when to stop researching a major purchase and pull the trigger",
        ],
      },
      limitations: [
        "If you already know real market benchmarks (Zillow comps, published salary bands), skip blind calibration and use a declining threshold rule instead.",
        "Real searches often allow limited recall (calling back a prior candidate or landlord), which changes the optimal stopping point.",
        "Search itself costs time and energy—factoring in search cost makes stopping even earlier optimal.",
      ],
      references: [
        {
          text: "Ferguson, T. S. (1989). Who Solved the Secretary Problem? Statistical Science.",
          url: "https://en.wikipedia.org/wiki/Secretary_problem",
        },
        {
          text: "Christian, B. & Griffiths, T. (2016). Algorithms to Live By: The Computer Science of Human Decisions.",
          url: "https://en.wikipedia.org/wiki/Optimal_stopping",
        },
      ],
    },
    responses: [
      {
        id: "r-opt-1",
        author: "Lukas P.",
        text: "Playing the mystery-scale deck made me actually FEEL why you can't judge offer #1 without calibration—and seeing the leftover risk drop from 37% to 12% under √N was an eye-opener.",
        citations: [],
        dateCreated: "2026-12-29",
        votes: 27,
      },
    ],
  },
];
