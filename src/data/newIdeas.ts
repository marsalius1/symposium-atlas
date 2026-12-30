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
      visual: {
        kind: "builtin",
        visualId: "ergodicity-hook",
        description:
          "Live multi-universe simulation showing the ensemble average soaring upward while individual timelines decay toward zero.",
      },
    },
    main: {
      intro:
        "Standard finance and hustle advice obsess over expected value: 0.5 × 1.5 + 0.5 × 0.6 = 1.05 (+5% per round). Yet if you actually play one round after another, one head and one tail leave you with 1.5 × 0.6 = 0.90 — a 10% loss every two flips.",
      keyPoints: [
        {
          id: "kelly-interactive",
          title: "The Cure: Size Your Exposure (Drag the Kelly Slider)",
          text: "Start at 100% stake below and watch nearly every universe plunge. Now slide down to 25% — the exact Kelly Optimum for this game. Same coin, same odds, zero leverage: your median timeline suddenly flips from guaranteed decay (−5.1%/flip) to relentless compounding (+0.62%/flip).",
          takeaway: "Even a winning game becomes a trap if you bet too large a slice of what you can't replace.",
          visual: {
            kind: "builtin",
            visualId: "ergodicity-kelly",
            description: "Interactive 60-universe Kelly Criterion simulator on the +50% / -40% coin flip.",
            interactive: true,
          },
        },
        {
          id: "ensemble-vs-time",
          title: "Ensemble Averages vs. Time Averages",
          text: "A system is 'ergodic' only when averaging across 10,000 people at once equals averaging one person over 10,000 days. Wealth, health, and reputation are multiplicative—not ergodic. One freak winner who flips 45 heads pulls the ensemble mean into orbit while 99% of actual players quietly vanish.",
          takeaway: "Whenever someone pitches an 'average return,' ask whether it is an average across people or across time.",
          visual: {
            kind: "preset",
            preset: "bar-comparison",
            params: {
              title: "AFTER 100 FLIPS OF $100 (FULL STAKE)",
              labels: ["Ensemble Mean", "Top 1% Freak", "Median Player"],
              values: [95, 100, 3],
              accent: "#E9A16B",
              secondaryAccent: "#F97B5C",
              caption: "Ensemble mean = $13,150 • Median player = $0.51",
            },
            description: "Stark contrast between ensemble average ($13,150) and median timeline ($0.51).",
          },
        },
        {
          id: "absorbing-barriers",
          title: "Absorbing Barriers Kill Expected Value",
          text: "Russian Roulette pays millions for a 5-in-6 chance of winning—massively positive expected value across 6 players. Played sequentially by one person, the time average is certain death. Any choice with an absorbing barrier (margin call, jail, fatal risk, permanent trust collapse) cannot be evaluated by expected value.",
          takeaway: "One zero anywhere in a multiplicative chain turns every prior and future triumph into zero.",
          visual: {
            kind: "builtin",
            visualId: "ergodicity-barrier",
            description: "Multiplicative trajectory hitting a zero absorbing barrier versus survival-sized compounding.",
          },
        },
      ],
      conclusion:
        "What looks like irrational cowardice in textbook economics—buying insurance, refusing leverage, diversifying, keeping cash buffers—is actually optimal mathematics once you remember you only live one timeline.",
    },
    full: {
      sections: [
        {
          id: "peters-breakthrough",
          title: "Why Economics Missed Time for 300 Years",
          content:
            "Physicist Ole Peters showed that classical economics patched the St. Petersburg paradox by inventing subjective 'utility curves'—pretending humans simply dislike risk psychologically. In reality, you don't need psychology at all: once wealth compounds multiplicatively, maximizing your long-run time-average growth rate AUTOMATICALLY produces risk aversion and exact Kelly sizing.",
          quote:
            "Averages over ensembles of systems do not reflect the experience of an individual system over time unless the system is ergodic—and wealth is not ergodic.",
          quoteAuthor: "Ole Peters, Nature Physics (2019)",
          visual: {
            kind: "builtin",
            visualId: "ergodicity-kelly",
            description: "Interactive Kelly sizing lab showing where time-average growth peaks at 25%.",
            interactive: true,
          },
        },
        {
          id: "leverage-cliff",
          title: "The Hidden Cliff: Why 2× Kelly Has Zero Growth",
          content:
            "In our +50% / −40% coin flip, the optimal stake is f* = 25%. Bet 50% (double Kelly) and your median growth drops to literally 0%—all the volatility, zero compounding. Bet above 50% and your expected value keeps rising while your actual fortune shrinks toward zero. That is why leveraged ETFs and over-leveraged hedge funds routinely blow up even when their market thesis is right.",
          visual: {
            kind: "builtin",
            visualId: "ergodicity-barrier",
            description: "Absorbing barrier and over-betting collapse diagram.",
          },
        },
        {
          id: "life-applications",
          title: "Where This Changes Real Decisions",
          content:
            "1) Career & Startups: Joining a lottery-ticket venture works if you can play 10 uncorrelated rounds (pooling via diversification or low burn); betting your entire solvency on one roll violates ergodicity. 2) Investing: Halving your optimal Kelly stake ('Half-Kelly') keeps 75% of the long-term growth rate while slashing drawdowns in half. 3) Advice from Survivors: Billionaires who went all-in are the 1-in-1,000 branch pulling up the ensemble mean—copying their bet size without their backup pool is a classic non-ergodic error.",
          visual: {
            kind: "preset",
            preset: "feedback-loop",
            params: {
              title: "SURVIVAL-FIRST COMPOUNDING",
              labels: ["Avoid Ruin", "Size ≤ Half-Kelly", "Repeat N Times"],
              accent: "#34D399",
              secondaryAccent: "#44CFCB",
              caption: "Survival is the prerequisite to compounding",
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
        text: "Dragging that Kelly slider from 100% down to 25% and watching the exact same coin flips turn from crimson wipeout to steady green wealth was an instant 'oh!!' moment. Best intuition pump for position sizing I've ever seen.",
        citations: [],
        dateCreated: "2026-12-28",
        votes: 34,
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
      promptHint: "Build and demolish the 0-minute Express Bridge live in the simulator",
      visual: {
        kind: "builtin",
        visualId: "braess-hook",
        description:
          "Live particle-flow road network toggling an express shortcut and visibly slowing average commute from 65 min to 80 min.",
      },
    },
    main: {
      intro:
        "Intuition insists that more choices and faster roads can never hurt. Mathematician Dietrich Braess proved in 1968 that in congested networks without central coordination, a shiny new shortcut creates a Prisoner's Dilemma on asphalt.",
      keyPoints: [
        {
          id: "braess-playground",
          title: "Try It Yourself: Build the 0-Minute Express Bridge",
          text: "Click '+ Build 0-Min Bridge' below. Before the bridge, 4,000 drivers split 50/50 and finish in 65 minutes. Once the teleport bridge opens between A and B, every individual driver realizes crossing it saves time—so ALL 4,000 pile onto both narrow roads, jamming everyone to 80 minutes.",
          takeaway: "At Nash Equilibrium, nobody can improve by switching back alone—only demolishing the bridge saves everyone.",
          visual: {
            kind: "builtin",
            visualId: "braess-lab",
            description: "Interactive traffic network simulator with live Bridge and Selfish/Coordinated toggles.",
            interactive: true,
          },
        },
        {
          id: "real-cities",
          title: "It Happens in Real Cities—and Real Sports",
          text: "In 1990 New York closed 42nd Street for Earth Day expecting gridlock; traffic improved. In 2003 Seoul tore down the Cheonggyecheon elevated highway carrying 168,000 cars/day; citywide speeds rose. In basketball, analysts noticed the 'Ewing Theory': occasionally removing a ball-dominant shortcut forces fluid passing that raises team efficiency.",
          takeaway: "Strategic friction and constraints often protect global throughput.",
          visual: {
            kind: "preset",
            preset: "bar-comparison",
            params: {
              title: "COMMUTE TIME COMPARISON",
              labels: ["No Bridge (Optimum)", "Bridge + Coordinated", "Bridge + Selfish Nash"],
              values: [65, 65, 80],
              accent: "#44CFCB",
              secondaryAccent: "#F97B5C",
              caption: "Price of Anarchy = 80 / 65 = 1.23× worse purely from selfish routing",
            },
            description: "Bar comparison showing Nash equilibrium penalty when the shortcut opens.",
          },
        },
        {
          id: "digital-shortcuts",
          title: "Digital Braess Traps: Slack, Reply-All & Feeds",
          text: "Braess's Paradox isn't just about cars. Making it zero-cost to ping any coworker at any second ('the 0-minute Slack bridge') is locally rational for each sender—yet globally floods everyone's narrow cognitive bottleneck, slowing the entire company down.",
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
        "More options aren't automatically liberating when agents share finite bottlenecks. Sometimes the highest-leverage engineering move isn't adding a lane—it's adding deliberate friction or closing a seductive shortcut.",
    },
    full: {
      sections: [
        {
          id: "price-of-anarchy",
          title: "The Price of Anarchy",
          content:
            "Computer scientists Elias Koutsoupias and Christos Papadimitriou generalized Braess's discovery into the 'Price of Anarchy': the ratio between the worst selfish Nash equilibrium and the coordinated social optimum. For linear traffic networks, Tim Roughgarden and Éva Tardos proved that selfish routing can waste up to 33% of total capacity—meaning building smarter incentives or congestion pricing often beats pouring concrete.",
          quote:
            "Adding capacity to a network where users independently choose their routes can, in some cases, reduce overall performance.",
          quoteAuthor: "Dietrich Braess (1968)",
          visual: {
            kind: "builtin",
            visualId: "braess-lab",
            description: "Interactive Braess equilibrium playground.",
            interactive: true,
          },
        },
        {
          id: "mechanism-design",
          title: "How to Escape a Braess Trap",
          content:
            "There are only three structural exits from a Braess trap: (1) Remove or add friction to the shortcut (demolish the highway, disable instant notifications, add async batch windows); (2) Price the externality (congestion tolls that make each driver feel the delay they impose on others); or (3) Coordinate routing centrally.",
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
        text: "The Slack analogy hit hard. Being able to DM anyone instantly feels faster for me in the moment, while collectively reducing everyone's deep-work speed from 65 to 80 minutes.",
        citations: [],
        dateCreated: "2026-12-29",
        votes: 19,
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
      promptHint: "Drag the tolerance slider across the 33% cliff in the live cellular automaton",
      visual: {
        kind: "builtin",
        visualId: "schelling-hook",
        description:
          "Live agent-based city simulation spontaneously separating into distinct amber and turquoise clusters at just 36% preference.",
      },
    },
    main: {
      intro:
        "In 1971, Nobel laureate Thomas Schelling placed pennies and dimes on a checkerboard and discovered one of social science's most unsettling laws: macro-level behavior cannot be read straight off micro-level intentions.",
      keyPoints: [
        {
          id: "schelling-lab",
          title: "Watch the 33% Phase Transition Happen Live",
          text: "Drag the slider below from 20% to 40%. At 25%, the city stays richly mixed. Cross just past 33%—where every resident is STILL thrilled to have two-thirds different neighbors—and a single move flips a neighbor's ratio, triggering a chain reaction that locks the city at ~80% segregation.",
          takeaway: "Between 30% and 40%, the social fabric undergoes a sharp phase transition—just like water freezing into ice.",
          visual: {
            kind: "builtin",
            visualId: "schelling-lab",
            description: "Interactive 12×12 Schelling cellular automaton with live tolerance slider and segregation telemetry.",
            interactive: true,
          },
        },
        {
          id: "motive-fallacy",
          title: "The Fallacy of Reading Intent From Outcomes",
          text: "When we see extreme polarization online, homogenous industries, or sorted neighborhoods, our brains assume the individuals inside must hold extreme tribal hostility. Schelling's model warns us: mild comfort-seeking plus easy exit is mathematically sufficient to generate extreme sorting.",
          takeaway: "Never assume a dramatic aggregate pattern requires dramatic villains.",
          visual: {
            kind: "preset",
            preset: "divergence-chart",
            params: {
              title: "INDIVIDUAL PREFERENCE VS. MACRO OUTCOME",
              labels: ["Macro Segregation (%)", "Individual Preference (%)"],
              accent: "#F97B5C",
              secondaryAccent: "#44CFCB",
              caption: "A 35% individual preference yields an ~80% segregated macro world",
            },
            description: "Divergence curve contrasting mild local preferences with extreme aggregate sorting.",
          },
        },
        {
          id: "echo-chambers",
          title: "Why Algorithmic Feeds Accelerate Schelling Sorting",
          text: "In physical cities, moving houses is expensive, slowing the cascade. Online, 'moving' costs one thumb swipe—and recommendation algorithms relocate you automatically the instant you pause on familiar views. Zero-friction sorting pushes virtual cities past the tipping point in hours.",
          takeaway: "Diversity doesn't sustain itself passively—it takes a small, active preference for variety.",
          visual: {
            kind: "preset",
            preset: "phase-matrix",
            params: {
              title: "FRICTION VS. SORTING SPEED",
              labels: ["Physical Cities", "Workplaces", "Social Feeds"],
              accent: "#E9A16B",
              secondaryAccent: "#A78BFA",
              caption: "Lower switching cost = faster convergence to isolated clusters",
            },
            description: "Matrix illustrating how low switching friction speeds up emergent clustering.",
          },
        },
      ],
      conclusion:
        "Good intentions aren't enough to keep a community, team, or information diet diverse. Because neutral comfort-seeking cascades into separation, staying mixed requires actively seeking a tiny dose of constructive friction.",
    },
    full: {
      sections: [
        {
          id: "micromotives",
          title: "Micromotives and Macrobehavior",
          content:
            "Schelling noticed the exact same math explains why auditoriums fill from the back, why cliques form at parties, and why highway rubbernecking jams persist miles after the accident cleared. Whenever agents react sequentially to their local neighborhood, feedback amplifies tiny biases nonlinearly.",
          quote:
            "People get separated along many lines and in many ways. There is segregation by sex, age, income, language, religion, color, taste, and the accidents of historical location.",
          quoteAuthor: "Thomas Schelling, Micromotives and Macrobehavior (1978)",
          visual: {
            kind: "builtin",
            visualId: "schelling-lab",
            description: "Interactive Schelling segregation simulator.",
            interactive: true,
          },
        },
        {
          id: "anti-sorting",
          title: "The Surprising Counter-Force: Preferring Mix",
          content:
            "Later extensions of Schelling's model discovered an encouraging twist: if even a modest fraction of residents actively *prefer* mixed neighborhoods (disliking 100% homogeneity as much as total isolation), the phase transition dissolves and stable, integrated clusters re-emerge.",
          visual: {
            kind: "preset",
            preset: "orbital-balance",
            params: {
              title: "BREAKING THE ECHO CHAMBER",
              labels: ["Curate Dissent", "Bridge Builders", "Shared Spaces"],
              accent: "#44CFCB",
              secondaryAccent: "#E9A16B",
              caption: "Small proactive preferences for variety stabilize integrated systems",
            },
            description: "Three stabilizing levers that counter emergent sorting.",
          },
        },
      ],
      practicalHeuristic: {
        title: "The Emergent Diagnosis Check",
        rule: "Before blaming a broken group dynamic on malice, simulate whether mildly reasonable individual habits—repeated across everyone—would produce the exact same disaster.",
        whenToUse: [
          "Auditing your own news and social feeds for silent echo-chamber drift",
          "Diagnosing tribal silos inside growing companies",
          "Analyzing polarization without demonizing the people inside it",
        ],
      },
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
        text: "Sliding from 25% to 35% and watching the whole board suddenly snap into separate islands gave me chills. Makes you rethink how quickly online communities self-sort without anyone trying.",
        citations: [],
        dateCreated: "2026-12-29",
        votes: 22,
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
      promptHint: "Play the 12-apartment challenge live—then see why √N beats 37% in real life",
      visual: {
        kind: "builtin",
        visualId: "stopping-hook",
        description:
          "Animated sequential timeline showing the 36.8% calibration phase locking a benchmark before committing to the next peak.",
      },
    },
    main: {
      intro:
        "Apartments in a hot city, hiring candidates, parking spaces, co-founders, dating—life constantly traps us in irreversible queues where you only learn what 'good' looks like by passing options you can't get back.",
      keyPoints: [
        {
          id: "stopping-game",
          title: "Play It Live: Catch the Best of 12 Apartments",
          text: "Tour 12 hidden apartments one by one below. Pass the first 4 (37% of 12) purely to calibrate your standards—then immediately sign the first lease that beats your calibration benchmark. Then toggle '37% vs √N Math' to see the real-world upgrade.",
          takeaway: "The 37% rule turns anxious guesswork into a clean two-phase algorithm: Calibrate, then Leap.",
          visual: {
            kind: "builtin",
            visualId: "stopping-game",
            description: "Playable 12-apartment sequential decision game with 37% vs √N probability comparison.",
            interactive: true,
          },
        },
        {
          id: "sqrt-upgrade",
          title: "The Twist Almost Nobody Knows: The √N Rule",
          text: "The classic 37% rule assumes an absurdly harsh rule: getting #2 out of 100 counts as total failure! In real life, landing the #3 apartment is fantastic. When your goal is maximizing expected quality instead of '#1-or-bust,' mathematicians proved the optimal look phase shrinks dramatically to √N − 1.",
          takeaway: "Out of 100 candidates, don't burn 37—calibrate on just 9 or 10, then grab the next standout!",
          visual: {
            kind: "preset",
            preset: "bar-comparison",
            params: {
              title: "HOW MANY TO SAMPLE OUT OF 100 OPTIONS",
              labels: ["Classic #1-Only (1/e)", "Real-Life Best Rank (√N)"],
              values: [37, 10],
              accent: "#44CFCB",
              secondaryAccent: "#E9A16B",
              caption: "√N protects you from walking away empty-handed while still landing top-tier picks",
            },
            description: "Comparison between classic 37% exploration and practical √N exploration.",
          },
        },
        {
          id: "full-information",
          title: "When You Already Know the Distribution",
          text: "If you already know the market (say, exact rent prices or benchmark salaries), you don't need a blind look phase at all—you use the Threshold Rule: start demanding the top 5%, and smoothly lower your acceptance bar as your deadline approaches.",
          takeaway: "No data? Use √N calibration. Good market data? Use a declining quality threshold.",
          visual: {
            kind: "preset",
            preset: "branching-tree",
            params: {
              title: "CHOOSING YOUR STOPPING RULE",
              labels: ["Unknown Pool → √N", "Winner-Take-All → 37%", "Known Market → Threshold"],
              accent: "#A78BFA",
              secondaryAccent: "#44CFCB",
              caption: "Match your exploration budget to the cost of settling for #2",
            },
            description: "Decision tree mapping real-world search problems to optimal stopping strategies.",
          },
        },
      ],
      conclusion:
        "Even the mathematically optimal algorithm misses #1 more than half the time—which is oddly comforting. Once you follow the right stopping rule, you can release FOMO knowing no strategy in the universe could systematically beat your odds.",
    },
    full: {
      sections: [
        {
          id: "why-one-over-e",
          title: "Why Euler's Number e Appears Out of Thin Air",
          content:
            "Suppose you skip the first r candidates out of N and pick the next one better than all r. The probability you catch the absolute best equals (r/N) × (1/r + 1/(r+1) + ... + 1/(N-1)). As N grows, that sum converges to −x ln(x), whose exact maximum sits at x = 1/e ≈ 0.3679—giving BOTH an exploration cutoff of 36.8% AND a win probability of 36.8%!",
          quote:
            "The optimal stopping rule tells us not just when to stop—it tells us when to stop regretting.",
          quoteAuthor: "Brian Christian & Tom Griffiths, Algorithms to Live By",
          visual: {
            kind: "builtin",
            visualId: "stopping-game",
            description: "Interactive optimal stopping game and probability curve.",
            interactive: true,
          },
        },
        {
          id: "practical-life",
          title: "Applying √N to Hiring, Houses & Partnerships",
          content:
            "Searching for an apartment with 25 days before your lease ends? Spend √25 = 5 days calibrating purely to learn what your budget buys, then sign immediately on the first home that beats those first 5 days. Interviewing 16 engineers? Calibrate on the first 4. You save weeks of exhaustion AND sharply reduce the nightmare of getting stuck with the final leftover.",
          visual: {
            kind: "builtin",
            visualId: "stopping-hook",
            description: "Explore-then-exploit calibration timeline.",
          },
        },
      ],
      practicalHeuristic: {
        title: "The √N Exploration Rule",
        rule: "When choosing sequentially from N irreversible options and aiming for a top-tier result (not #1-or-bust), spend the first √N options purely calibrating your benchmark—then commit immediately to the first option that beats it.",
        whenToUse: [
          "Apartment hunting or house shopping on a deadline",
          "Hiring for a role with a rolling pipeline of candidates",
          "Deciding when to stop researching a purchase and actually buy",
        ],
      },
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
        text: "I'd heard of the 37% rule before, but NEVER the √N upgrade for maximizing expected rank! Knowing you only need to look at 5 days out of 25 instead of 9 makes it way more practical.",
        citations: [],
        dateCreated: "2026-12-29",
        votes: 27,
      },
    ],
  },
];
