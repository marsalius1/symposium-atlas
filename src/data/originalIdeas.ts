import type { SymposiumIdea } from "../types/idea";

export const originalIdeas: SymposiumIdea[] = [
  {
    id: "complex-systems-change",
    slug: "complex-systems-and-resistance-to-change",
    title: "Complex Systems & Resistance to Change",
    subtitle: "Why political polarization reflects the thermodynamics of evolving systems.",
    creator: "Dr. Alex Wright",
    creatorRole: "Systems Theorist",
    dateCreated: "2025-03-05",
    complexity: 8,
    discipline: "Political Science",
    accentColor: "#E9A16B",
    secondaryColor: "#44CFCB",
    badge: "Classic",
    readMinutes: 6,
    hook: {
      headline: "Our political divisions reflect the thermodynamic reality of complex systems in competitive environments.",
      quote:
        "For complicated systems, change is dangerous and mostly counterproductive. But in a competitive world, unchanging systems are consumed by competition.",
      promptHint: "Explore why both conservatism and progressivism are survival instincts",
      visual: {
        kind: "builtin",
        visualId: "systems-hook",
        description: "Selection pressure ring culling unviable variations around a fragile adapted core.",
      },
    },
    main: {
      intro:
        "Evolution mostly selects by removing uncompetitive elements. In any system already honed over generations, beneficial changes are vanishingly rare—yet standing still is eventually fatal.",
      keyPoints: [
        {
          id: "scarcity-moves",
          title: "The Scarcity of Good Moves",
          text: "In chess or Go, the overwhelming majority of legal moves are blunders; only a narrow sliver improve the position. Likewise, most random edits to a brain, an airplane, a city, or a codebase break something vital.",
          takeaway: "Complexity creates an asymmetry: far more ways to break than to improve.",
          visual: {
            kind: "builtin",
            visualId: "systems-moves",
            description: "Interactive 36-state mutation grid highlighting how rare net-positive changes are.",
            interactive: true,
          },
        },
        {
          id: "competitive-pressures",
          title: "Competitive Extinction",
          text: "While change is dangerous, competitive environments punish stasis mercilessly. Organizations, species, and nations that refuse to experiment are quietly out-evolved by rivals willing to absorb the cost of failed experiments.",
          takeaway: "Standing still feels safe locally, but guarantees obsolescence globally.",
          visual: {
            kind: "preset",
            preset: "divergence-chart",
            params: {
              title: "ADAPTATION VS. STASIS",
              labels: ["Disciplined Explorers", "Static Incumbents", "Reckless Mutators"],
              accent: "#44CFCB",
              secondaryAccent: "#F97B5C",
              caption: "Bounded experimentation beats both paralysis and chaos",
            },
            description: "Diverging fitness trajectories of static, reckless, and bounded-adaptive systems.",
          },
        },
        {
          id: "adversarial-adjudication",
          title: "Adversarial Adjudication",
          text: "Modern society handles this paradox through structured opposition—courts, markets, peer review, and democratic competition. Opposing forces preserve hard-won order while still forcing continuous adaptation.",
          takeaway: "Healthy polarization isn't a bug—it's a dual-engine survival mechanism.",
          visual: {
            kind: "builtin",
            visualId: "systems-adversarial",
            description: "Dynamic balance between preservation and adaptation forces.",
          },
        },
      ],
      conclusion:
        "Political tension isn't merely tribal stubbornness—it's the unavoidable friction of a complex society trying to evolve without dismantling the very structure keeping it alive.",
    },
    full: {
      sections: [
        {
          id: "thermodynamics",
          title: "Thermodynamics of Social Order",
          content:
            "Complex institutions represent low-entropy islands built by centuries of trial and error. Just as random molecular motion increases physical disorder, undirected social reform almost always introduces unintended second-order failures. The conservative impulse is the system's immune response against entropy.",
          visual: {
            kind: "builtin",
            visualId: "systems-hook",
            description: "Selection pressure preserving coherent core structures.",
          },
        },
        {
          id: "fragility",
          title: "The Fragility of Interdependence",
          content:
            "When components are tightly coupled, local tweaks can trigger cascading failures. A human body tolerates only a narrow band of temperature or pH; likewise, legal norms, supply chains, and monetary systems rest on tacit dependencies rarely visible until broken.",
          quote:
            "The more complex the system, the greater the room for harm from artificial policies that seek to improve rather than remove fragilizers.",
          quoteAuthor: "Nassim Nicholas Taleb",
          visual: {
            kind: "builtin",
            visualId: "systems-moves",
            description: "Interactive state space illustrating asymmetry between good and harmful edits.",
            interactive: true,
          },
        },
        {
          id: "institutions",
          title: "Designing Institutions That Survive",
          content:
            "Durable institutions separate experimentation from catastrophic risk: startups can fail without taking down the economy; scientific hypotheses are falsified in journals before becoming medicine; constitutional checks slow sweeping change until consensus survives scrutiny.",
          quote: "The first rule of intelligent tinkering is to save all the parts.",
          quoteAuthor: "Aldo Leopold",
          visual: {
            kind: "builtin",
            visualId: "systems-adversarial",
            description: "Institutional checks balancing preservation and adaptation.",
          },
        },
      ],
      practicalHeuristic: {
        title: "Chesterton's Evolution Rule",
        rule: "Before dismantling a messy rule or tradition, ask what invisible failure mode it might be preventing—then test your replacement in a bounded sandbox where failure stays local.",
        whenToUse: [
          "Refactoring legacy codebases or organizational processes",
          "Evaluating sweeping political or policy proposals",
          "Deciding whether to iterate incrementally or rebuild from scratch",
        ],
      },
      references: [
        {
          text: "Taleb, N. N. (2012). Antifragile: Things That Gain from Disorder.",
          url: "https://en.wikipedia.org/wiki/Antifragile_(book)",
        },
        {
          text: "Scott, J. C. (1998). Seeing Like a State: How Certain Schemes to Improve the Human Condition Have Failed.",
          url: "https://en.wikipedia.org/wiki/Seeing_Like_a_State",
        },
        {
          text: "Kauffman, S. (1995). At Home in the Universe: Self-Organization and Complexity.",
          url: "https://en.wikipedia.org/wiki/Stuart_Kauffman",
        },
      ],
    },
    responses: [
      {
        id: "r-sys-1",
        author: "Elena M.",
        text: "This explains why successful societies converged independently on adversarial systems—markets, courts, peer review. They quarantine bad experiments while letting rare breakthroughs scale.",
        citations: [{ text: "North, D. (1990). Institutions, Institutional Change and Economic Performance." }],
        dateCreated: "2025-03-11",
        votes: 15,
      },
    ],
  },
  {
    id: "price-of-moral-decisions",
    slug: "the-price-of-moral-decisions",
    title: "The Price of Moral Decisions",
    subtitle: "Why scarcity turns every dollar spent into a trolley problem with infinite tracks.",
    creator: "Prof. Maya Santos",
    creatorRole: "Applied Ethics & Economics",
    dateCreated: "2025-02-28",
    complexity: 7,
    discipline: "Ethics & Economics",
    accentColor: "#F97B5C",
    secondaryColor: "#E9A16B",
    badge: "Classic",
    readMinutes: 6,
    hook: {
      headline: "Cost—not intention—is the most significant hidden factor in moral decisions.",
      quote:
        "In a world of limited resources, every allocation has an opportunity cost. This turns every action into a trolley problem with near-infinite tracks.",
      promptHint: "Test the hidden trade-offs inside everyday spending",
      visual: {
        kind: "builtin",
        visualId: "trolley-hook",
        description: "Animated branching trolley tracks labeled with real-world resource trade-offs.",
      },
    },
    main: {
      intro:
        "Economics produced one inescapable truth: whenever scarce resources flow to one compassionate act or personal comfort, they are simultaneously denied to every other possible use.",
      keyPoints: [
        {
          id: "hidden-calcs",
          title: "The $10,000 Dog & Invisible Tracks",
          text: "Imagine paying $10,000 for emergency surgery to give a stray dog a fighting chance. It feels undeniably noble. Yet the exact same $10,000 routed to high-impact malaria prevention statistically saves two human children's lives.",
          takeaway: "Warm glow measures visibility, not lives actually saved.",
          visual: {
            kind: "builtin",
            visualId: "moral-allocation",
            description: "Interactive opportunity cost calculator comparing dollars to lives & surgeries.",
            interactive: true,
          },
        },
        {
          id: "proximity-bias",
          title: "The Geometry of Proximity Bias",
          text: "Human empathy evolved for small tribes. A single visible crisis nearby triggers overwhelming urgency, while ten preventable tragedies half a world away register as dry statistics.",
          takeaway: "Distance shrinks our feelings, never the reality of someone else's suffering.",
          visual: {
            kind: "builtin",
            visualId: "moral-proximity",
            description: "Radar showing empathy decaying with distance while moral weight remains constant.",
          },
        },
        {
          id: "explicit-accounting",
          title: "Explicit Moral Accounting",
          text: "A realistic ethic doesn't demand joyless asceticism. It asks us to stop pretending our allocations have no trade-offs—and to dedicate a deliberate share of our budget where marginal impact is 100x higher.",
          takeaway: "Measuring cost-effectiveness turns empathy from theater into leverage.",
          visual: {
            kind: "preset",
            preset: "bar-comparison",
            params: {
              title: "IMPACT PER $10,000 (RELATIVE SCALE)",
              labels: ["Malaria Bednets", "Vitamin A", "Local Gala Charity"],
              values: [96, 84, 14],
              accent: "#44CFCB",
              secondaryAccent: "#E9A16B",
              caption: "Order-of-magnitude spread across charitable interventions",
            },
            description: "Comparative bar visualization of cost-effectiveness across interventions.",
          },
        },
      ],
      conclusion:
        "You don't escape the trolley problem by looking away from the other tracks. Consciously pricing impact lets modest generosity accomplish what fortunes of unfocused charity never will.",
    },
    full: {
      sections: [
        {
          id: "opportunity-cost",
          title: "The Omnipresent Opportunity Cost",
          content:
            "Every budget—personal, philanthropic, or national—is zero-sum at the margin. Spending $100,000 on an ineffective program doesn't merely waste money; its true price is the effective program that went unfunded.",
          visual: {
            kind: "builtin",
            visualId: "moral-allocation",
            description: "Interactive dollar-to-impact comparator.",
            interactive: true,
          },
        },
        {
          id: "givewell-evidence",
          title: "Measuring What Actually Works",
          content:
            "Independent evaluators like GiveWell estimate that top charities—such as the Against Malaria Foundation and Helen Keller International's Vitamin A program—avert a death for roughly $3,500 to $5,500. Most donors assume charities differ by 20–30%; in practice they differ by 10x to 100x.",
          quote:
            "If it is in our power to prevent something bad from happening, without thereby sacrificing anything of comparable moral importance, we ought, morally, to do it.",
          quoteAuthor: "Peter Singer",
          visual: {
            kind: "builtin",
            visualId: "moral-proximity",
            description: "Salience vs. objective impact visualization.",
          },
        },
      ],
      practicalHeuristic: {
        title: "The Marginal Impact Check",
        rule: "Separate 'expressive giving' (community, art, loved ones) from 'impact giving'—and evaluate your impact budget strictly by evidence-backed outcome per dollar.",
        whenToUse: [
          "Choosing annual charitable donations",
          "Prioritizing limited time or budget across public-interest projects",
          "Checking whether a feel-good policy actually outperforms cheaper alternatives",
        ],
      },
      references: [
        {
          text: "GiveWell (2024). Top Charities & Cost-Effectiveness Analyses.",
          url: "https://www.givewell.org/charities/top-charities",
        },
        {
          text: "MacAskill, W. (2015). Doing Good Better.",
          url: "https://en.wikipedia.org/wiki/Doing_Good_Better",
        },
        {
          text: "Singer, P. (1972). Famine, Affluence, and Morality.",
          url: "https://en.wikipedia.org/wiki/Famine,_Affluence,_and_Morality",
        },
      ],
    },
    responses: [
      {
        id: "r-mor-1",
        author: "Priya K.",
        text: "Separating expressive giving from impact giving made this practical instead of paralyzing. You can still rescue a stray dog AND earmark a steady percentage for high-leverage global health.",
        citations: [],
        dateCreated: "2025-03-07",
        votes: 21,
      },
    ],
  },
  {
    id: "illusion-of-time",
    slug: "the-illusion-of-time",
    title: "The Illusion of Time",
    subtitle: "Why physics sees past, present, and future as coexisting inside one 4D spacetime block.",
    creator: "Dr. Emma Chen",
    creatorRole: "Theoretical Physics",
    dateCreated: "2025-03-10",
    complexity: 7,
    discipline: "Physics",
    accentColor: "#44CFCB",
    secondaryColor: "#A78BFA",
    badge: "Classic",
    readMinutes: 5,
    hook: {
      headline: "What if past, present, and future all exist simultaneously—and flowing time is an artifact of perspective?",
      quote:
        "For us believing physicists, the distinction between past, present and future is only a stubbornly persistent illusion.",
      promptHint: "Tilt the plane of 'Now' yourself inside the Block Universe",
      visual: {
        kind: "builtin",
        visualId: "time-hook",
        description: "Animated spacetime light-cone with counter-rotating clock hands.",
      },
    },
    main: {
      intro:
        "Special relativity shattered the cosmic metronome. Two observers passing each other at different velocities literally disagree on which distant events are happening 'right now.'",
      keyPoints: [
        {
          id: "block-universe",
          title: "The Block Universe (Drag Velocity Below)",
          text: "If there is no universal 'present' slice shared by everyone, then your future moment already lies inside someone else's present. Spacetime becomes a four-dimensional block where every moment exists on equal footing.",
          takeaway: "Move the velocity slider to see how motion re-orders distant events.",
          visual: {
            kind: "builtin",
            visualId: "time-block",
            description: "Interactive Minkowski spacetime slice showing relativity of simultaneity.",
            interactive: true,
          },
        },
        {
          id: "entropy-arrow",
          title: "Why We Only Remember the Past",
          text: "Fundamental physics equations work almost identically forward and backward. What creates time's one-way arrow is thermodynamics: the universe started in an extraordinarily low-entropy state, and memories only form along the gradient toward disorder.",
          takeaway: "Time doesn't 'flow'—entropy increases, and brains record the wake.",
          visual: {
            kind: "builtin",
            visualId: "time-entropy",
            description: "Animated low-to-high entropy dispersion creating the arrow of time.",
          },
        },
        {
          id: "subjective-now",
          title: "Consciousness Stitches the Present",
          text: "Sight and sound reach your brain at different speeds and require ~80 milliseconds of neural editing before becoming conscious awareness. Even your felt 'Now' is a post-produced composite.",
          takeaway: "Physical time and lived temporality are two distinct phenomena.",
          visual: {
            kind: "preset",
            preset: "wave-interference",
            params: {
              title: "NEURAL TEMPORAL BINDING",
              labels: ["Visual Signal", "Auditory Signal", "Constructed 'Now'"],
              accent: "#A78BFA",
              secondaryAccent: "#44CFCB",
              caption: "Asynchronous sensory streams aligned into a single conscious moment",
            },
            description: "Interfering sensory waves combining into perceived simultaneity.",
          },
        },
      ],
      conclusion:
        "Relativity replaces a ticking cosmic clock with a vast geometric landscape—leaving entropy and human consciousness to paint the sensation of motion across it.",
    },
    full: {
      sections: [
        {
          id: "minkowski",
          title: "Einstein, Minkowski & Unified Spacetime",
          content:
            "In 1905 Einstein proved the speed of light is constant for all observers. Three years later Hermann Minkowski showed this requires merging 3D space and 1D time into a single 4D geometry. Moving through space literally rotates your axis of time.",
          quote:
            "Henceforth space by itself, and time by itself, are doomed to fade away into mere shadows, and only a kind of union of the two will preserve an independent reality.",
          quoteAuthor: "Hermann Minkowski, 1908",
          visual: {
            kind: "builtin",
            visualId: "time-block",
            description: "Interactive relativity-of-simultaneity diagram.",
            interactive: true,
          },
        },
        {
          id: "thermodynamic-arrow",
          title: "Entropy & The Past Hypothesis",
          content:
            "An egg breaks effortlessly but never unbreaks—not because physics forbids it, but because there are astronomically more ways for molecules to be scrambled than intact. Our experience of time's direction inherits its asymmetry from the low-entropy Big Bang.",
          quote:
            "What, then, is time? If no one asks me, I know; if I want to explain it to someone who does ask me, I don't know.",
          quoteAuthor: "Augustine of Hippo",
          visual: {
            kind: "builtin",
            visualId: "time-entropy",
            description: "Entropy gradient diagram.",
          },
        },
      ],
      practicalHeuristic: {
        title: "The Perspective-Invariant Check",
        rule: "Whenever an intuition feels absolute—'now', 'normal', or 'obvious'—ask what changes when you shift your frame of reference, and separate what is physically invariant from what is observer-dependent.",
        whenToUse: [
          "Spotting hidden frame-of-reference assumptions in heated disagreements",
          "Distinguishing felt urgency from objective long-term consequence",
          "Reasoning cleanly about distributed clocks, relativity, and perception",
        ],
      },
      references: [
        {
          text: "Rovelli, C. (2018). The Order of Time.",
          url: "https://en.wikipedia.org/wiki/The_Order_of_Time_(book)",
        },
        {
          text: "Carroll, S. (2010). From Eternity to Here.",
          url: "https://en.wikipedia.org/wiki/From_Eternity_to_Here",
        },
        {
          text: "Einstein, A. (1905). On the Electrodynamics of Moving Bodies.",
          url: "https://en.wikipedia.org/wiki/Annus_Mirabilis_papers",
        },
      ],
    },
    responses: [
      {
        id: "r-time-1",
        author: "Michael K.",
        text: "Tilting the simultaneity slice finally made Minkowski spacetime click for me. It's wild that 'right now' on Andromeda depends on whether you're walking toward or away from it.",
        citations: [],
        dateCreated: "2025-03-15",
        votes: 12,
      },
    ],
  },
  {
    id: "friendship-paradox",
    slug: "the-friendship-paradox",
    title: "The Friendship Paradox",
    subtitle: "Why your friends mathematically have more friends—and why social media warps reality.",
    creator: "Prof. Alex Morgan",
    creatorRole: "Network Mathematics",
    dateCreated: "2025-03-08",
    complexity: 6,
    discipline: "Mathematics",
    accentColor: "#A78BFA",
    secondaryColor: "#44CFCB",
    badge: "Classic",
    readMinutes: 5,
    hook: {
      headline: "Most of your friends mathematically have more friends—and more followers—than you do.",
      quote:
        "This isn't a verdict on your charisma. It's a theorem of network sampling discovered by Scott Feld in 1991.",
      promptHint: "Click nodes in a real network to watch the sampling bias appear",
      visual: {
        kind: "builtin",
        visualId: "friendship-hook",
        description: "Glowing star-hub social graph illustrating high-degree sampling bias.",
      },
    },
    main: {
      intro:
        "When you glance at your social circle, you are not viewing a random cross-section of humanity—you are sampling people *through edges*, which dramatically overweights hubs.",
      keyPoints: [
        {
          id: "interactive-party",
          title: "Test It Live: Click Anyone in This Network",
          text: "Click any peripheral node below and compare its degree to its neighbors' average. Someone with 7 friends gets counted 7 times across other people's friend lists, while someone with 1 friend is counted just once.",
          takeaway: "High-degree hubs dominate everyone else's reference group.",
          visual: {
            kind: "builtin",
            visualId: "friendship-interactive",
            description: "Interactive clickable social graph computing your degree vs. friends' average.",
            interactive: true,
          },
        },
        {
          id: "early-warning",
          title: "Turning Bias Into a Superpower: Outbreak Sensors",
          text: "Because friends of random people are disproportionately central hubs, they catch viruses—and adopt trends—earlier. Monitoring friends of randomly chosen Harvard students detected the 2009 flu wave 13 days before the general population.",
          takeaway: "Want an early signal without mapping the whole network? Sample the friends of random nodes.",
          visual: {
            kind: "builtin",
            visualId: "friendship-outbreak",
            description: "Epidemic curve showing a 13-day detection lead from friend-sampling.",
          },
        },
        {
          id: "generalized-paradox",
          title: "Why Feeds Make Everyone Look More Successful",
          text: "The Generalized Friendship Paradox extends beyond follower counts to anything correlated with visibility: travel, wealth, citations, viral posts. Your feed is structurally engineered to show you the statistical tail.",
          takeaway: "Never calibrate self-worth against an edge-sampled feed.",
          visual: {
            kind: "preset",
            preset: "bar-comparison",
            params: {
              title: "TYPICAL USER VS. FEED EXPOSURE",
              labels: ["Median User Posts", "Avg Friend Posts", "Feed Impressions"],
              values: [18, 54, 92],
              accent: "#A78BFA",
              secondaryAccent: "#44CFCB",
              caption: "Visibility weighting compounds network sampling bias",
            },
            description: "Bar comparison showing how feeds amplify high-activity outliers.",
          },
        },
      ],
      conclusion:
        "Recognizing edge-sampling bias immunizes you against social comparison—and hands you a clever polling trick whenever you need to spot emerging trends early.",
    },
    full: {
      sections: [
        {
          id: "math-proof",
          title: "The One-Line Variance Proof",
          content:
            "If the average number of friends in a network is μ and the variance is σ², then the average number of friends of a random friend equals μ + (σ² / μ). Because variance σ² is strictly positive in any non-uniform network, friends' average degree ALWAYS exceeds the population average!",
          quote: "Average(Friends of Friends) = μ + σ² / μ  >  μ",
          quoteAuthor: "Scott Feld, American Journal of Sociology (1991)",
          visual: {
            kind: "builtin",
            visualId: "friendship-interactive",
            description: "Clickable network demonstrating μ + σ²/μ.",
            interactive: true,
          },
        },
        {
          id: "epidemic-sensors",
          title: "The 13-Day Flu Sensor",
          content:
            "Nicholas Christakis and James Fowler put Feld's theorem to work during the 2009 H1N1 outbreak. Without needing to know who the most popular students were, they simply asked random students to name a friend—and tracked the named friends. Those friends peaked nearly two weeks earlier.",
          visual: {
            kind: "builtin",
            visualId: "friendship-outbreak",
            description: "Lead-time curve for friend-sampled surveillance.",
          },
        },
      ],
      practicalHeuristic: {
        title: "The Sensor-Node Trick",
        rule: "To spot trends, talent, or risks early in a messy network, ask random participants 'Who here do you learn from or talk to most?'—the people named will sit near the true center.",
        whenToUse: [
          "Hiring or mapping informal influence inside an organization",
          "Disarming social-media imposter syndrome",
          "Designing early-warning monitoring with tiny sample budgets",
        ],
      },
      references: [
        {
          text: "Feld, S. L. (1991). Why Your Friends Have More Friends Than You Do. American Journal of Sociology.",
          url: "https://en.wikipedia.org/wiki/Friendship_paradox",
        },
        {
          text: "Christakis, N. A. & Fowler, J. H. (2010). Social Network Sensors for Early Detection of Contagious Outbreaks. PLOS ONE.",
          url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0012948",
        },
      ],
    },
    responses: [
      {
        id: "r-fr-1",
        author: "Jamie T.",
        text: "Knowing the exact formula μ + σ²/μ is strangely liberating—the bigger the inequality of attention on a platform, the worse the illusion becomes!",
        citations: [],
        dateCreated: "2025-03-12",
        votes: 15,
      },
    ],
  },
];
