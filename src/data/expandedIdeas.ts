import type { SymposiumIdea } from "../types/idea";

/**
 * Four newly authored & synthesized Symposium Atlas essays (post Round 1 Antithesis Synthesis):
 *  - 2 New Originals: Simpson's Paradox, The Inspection Paradox
 *  - 2 Best Ideas Adapted & Expanded from Codex Symposium:
 *    The Second Person to Stand (Granovetter Thresholds),
 *    Where Did the Third Star Go? (Motion-Induced Blindness)
 */
export const expandedIdeas: SymposiumIdea[] = [
  {
    id: "simpsons-paradox",
    slug: "simpsons-paradox-reversing-evidence",
    title: "Simpson's Paradox: The Reversing Evidence",
    subtitle:
      "How a medical treatment can win in EVERY single subgroup—yet lose overall when you pool the exact same patients together.",
    creator: "Symposium Editorial",
    creatorRole: "Statistics & Causal Reasoning",
    dateCreated: "2027-01-01",
    complexity: 7,
    discipline: "Statistics & Causality",
    accentColor: "#44CFCB",
    secondaryColor: "#F97B5C",
    badge: "New Original",
    readMinutes: 6,
    hook: {
      headline:
        "In a real 700-patient trial, Treatment A beat Treatment B on small kidney stones AND beat Treatment B on large stones—yet Treatment B won overall.",
      quote:
        "Numbers never speak for themselves—without knowing what caused who landed in which group, the exact same data table can justify opposite life-or-death decisions.",
      promptHint: "Next: drag the hard-case mix yourself while Treatment A's skill stays 100% frozen",
      prediction: {
        question:
          "Treatment A beats B for small stones (93.1% vs 86.7%) AND beats B for large stones (73.0% vs 68.8%), yet B wins overall (82.6% vs 78.0%). Which treatment should you pick for your own stone?",
        options: [
          {
            id: "pick-a",
            label: "Treatment A (beats B for both sizes)",
            isCorrect: true,
            feedback:
              "For kidney stones, yes—because your stone's size was already fixed before doctors chose the surgery. Watch for the Deep Dive twist though: if the same numbers came from a side effect caused BY the drug, the right choice flips to B!",
          },
          {
            id: "pick-b",
            label: "Treatment B (higher 82.6% overall success)",
            isCorrect: false,
            feedback:
              "B's 82.6% overall score is inflated by an easier patient load: 77% of B's patients had easy small stones (270/350), whereas 75% of A's patients had hard large stones (263/350).",
          },
          {
            id: "math-error",
            label: "Impossible — there must be a math mistake",
            isCorrect: false,
            feedback:
              "Every patient count is exact: A cured 81 + 192 = 273 of 350 (78.0%), while B cured 234 + 55 = 289 of 350 (82.6%). Pooled averages flip whenever workloads skew sharply across difficulty.",
          },
        ],
      },
      visual: {
        kind: "builtin",
        visualId: "simpson-hook",
        description:
          "Two-step 1986 Charig clinical trial proof showing Treatment A winning both small and large stones while losing combined overall.",
        interactive: true,
      },
    },
    main: {
      intro:
        "Check the exact counts—there is zero trickery. Doctors naturally reserved invasive Open Surgery (Treatment A) for severe large stones while using gentler Keyhole surgery (Treatment B) for small stones. For Treatment A, 81 cured out of 87 small stones (93.1%) plus 192 cured out of 263 large stones (73.0%) combines to 273/350 (78.0%). For Treatment B, 234/270 (86.7%) plus 55/80 (68.8%) combines to 289/350 (82.6%). Pooling lopsided workloads drags down the stronger procedure.",
      keyPoints: [
        {
          id: "simpson-mixer",
          title: "Flip the Winner Without Changing Anyone's Skill",
          text: "Start at the balanced 50% Fair Mix in the Case-Mix Mixer: each treatment gets 175 easy and 175 hard patients, so A wins Small, wins Large, AND wins Overall (83.1% vs 77.7%). Now drag the hard-case slider up to 65%—or click 'Exact 1986 Trial (75% / 23%) ★'. Both A's and B's cure rates stay 100% frozen, yet A's overall average sinks behind B!",
          takeaway:
            "A pooled average blends two separate facts: how good each option is, and how hard the cases assigned to it were.",
          visual: {
            kind: "builtin",
            visualId: "simpson-lab",
            description:
              "Interactive 700-patient case-mix mixer with Easy/Hard workload bars keeping subgroup success rates locked.",
            interactive: true,
          },
        },
        {
          id: "simpson-geometry",
          title: "The Visual Illusion: Three Rising Lines That Slope Downward",
          text: "Simpson's Paradox reverses trendlines too. In the scatter plot, extra weekly study raises raw exam scores by +4.2 points/hour inside EVERY course level (Intro, Mid, and Advanced)—so at 0% difficulty gap, the pooled dashed line is also +4.2 pts/hr. Drag 'Course Difficulty Gap' upward: because tougher courses demand more study hours while grading on stricter curves, pooling everyone flips the overall trend negative!",
          takeaway:
            "Whenever one chart pools distinct groups together, check whether every subgroup actually slopes the opposite way.",
          visual: {
            kind: "builtin",
            visualId: "simpson-slope",
            description:
              "Interactive 2D regression scatter starting at aligned +4.2 pts/hr and inverting negative as course difficulty separation grows.",
            interactive: true,
          },
        },
        {
          id: "simpson-berkeley",
          title: "UC Berkeley's Famous 1973 Admissions Reversal",
          text: "In 1973, UC Berkeley's overall graduate admission rate across all 85 departments was 44% for men vs 35% for women—sparking a bias investigation. Yet inside the 6 largest departments (A through F), women were accepted at higher rates in 4 of the 6! Look at the applicant counts: men applied overwhelmingly to open departments A and B (62–82% acceptance), while women applied heavily to ultra-competitive departments C–F (down to 6–7% in Dept F).",
          takeaway:
            "Before interpreting an overall disparity, check whether people entered easy and hard categories in wildly different proportions.",
          visual: {
            kind: "builtin",
            visualId: "simpson-berkeley",
            description:
              "Exact published 1973 UC Berkeley acceptance rates and applicant volumes across all six largest departments (A–F).",
          },
        },
      ],
      conclusion:
        "Averaging across unequal groups isn't neutral math—it weights each subgroup by its headcount. Whenever a hidden factor (case severity, course grading curve, department competitiveness) drives BOTH who enters a group and how well they score, the combined total can point 180° backwards.",
    },
    full: {
      sections: [
        {
          id: "pearl-causal-twist",
          title: "The Twist That Stumps Statisticians: Should You Split or Pool?",
          content:
            "Most textbooks end Simpson's Paradox with a lazy rule: 'Always split into subgroups!' Computer scientist Judea Pearl proved that rule can be dangerously wrong.\n\nUse the causal switcher to compare two stories built on the EXACT same 700-patient table. In Case 1, stone size happens BEFORE surgery and affects both treatment choice and recovery (a pre-existing common cause, called a confounder)—so you MUST split by stone size and pick A. In Case 2, suppose equally healthy patients are randomly assigned Drug A or B, and Drug A itself causes High Blood Pressure AFTER you take it (a side effect on the causal chain, called a mediator), pushing 263 of 350 patients into the High BP row. Splitting by Blood Pressure hides the harm Drug A caused—so you MUST pool and pick B!",
          quote:
            "Simpson's paradox is not a statistical anomaly; it is a reminder that data alone cannot tell us which way the causal arrows point.",
          quoteAuthor: "Adapted from Judea Pearl, The Book of Why (2018)",
          visual: {
            kind: "builtin",
            visualId: "simpson-causal",
            description:
              "Interactive SVG causal graph comparing Pre-Existing Confounder (split -> pick A) vs Drug Side Effect Mediator (pool -> pick B) with relabeled identical data.",
            interactive: true,
          },
        },
        {
          id: "real-world-traps",
          title: "Three Places Reversing Evidence Fools Smart Teams",
          content:
            "Once you spot unequal subgroup sizes, Simpson's Paradox jumps out everywhere: David Justice beat Derek Jeter in batting average in BOTH 1995 (.253 vs .250) and 1996 (.321 vs .314), yet Jeter won combined (.310 vs .270) because Jeter took 92% of his at-bats in his hot year; website tests invert when traffic shifts toward casual Saturday browsers; and elite trauma hospitals look worse in raw survival rankings because ambulances send them critical emergencies.\n\nIn every case, the cure starts by asking what caused the group sizes to skew BEFORE trusting the headline total.",
          visual: {
            kind: "builtin",
            visualId: "simpson-audit",
            description:
              "Interactive 3-case breakdown of real Simpson's Paradox reversals across MLB baseball, website A/B tests, and trauma hospitals.",
            interactive: true,
          },
        },
      ],
      practicalHeuristic: {
        title: "The Split-or-Pool Causal Check",
        rule: "Never trust an overall average until you check for an uneven case mix—and never blindly split into subgroups until you ask whether the grouping factor existed BEFORE the choice (pre-existing cause → split) or was CAUSED BY the choice (side effect → pool).",
        whenToUse: [
          "Evaluating website tests whose traffic mix shifted across days or user segments",
          "Comparing hospital, school, or team performance across unequal difficulty loads",
          "Reading any headline comparing two overall rates across non-randomized groups",
        ],
      },
      limitations: [
        "Randomly assigning patients (like a coin flip in clinical trials) keeps easy and hard cases balanced on average, so large randomized trials rarely suffer Simpson reversals.",
        "Don't keep slicing data into tiny groups until you spot a fluke—if you test enough random splits, fake patterns appear by pure chance. Only split on factors with a genuine causal reason.",
        "Even when a hidden factor explains an aggregate gap (like Berkeley's department mix), you still have to ask what upstream forces shaped who applied where.",
      ],
      sparks: [
        "Where do everyday school, hospital, or sports rankings silently punish whoever takes on the hardest cases?",
        "How would you design a dashboard that warns you automatically when your traffic mix shifts mid-experiment?",
      ],
      references: [
        {
          text: "Charig, C. R., Webb, D. R., Payne, S. R., & Wickham, J. E. (1986). Comparison of treatment of renal calculi. BMJ, 292(6524), 879–882.",
          url: "https://pubmed.ncbi.nlm.nih.gov/3083922/",
        },
        {
          text: "Bickel, P. J., Hammel, E. A., & O'Connell, J. W. (1975). Sex Bias in Graduate Admissions: Data from Berkeley. Science, 187(4175), 398–404.",
          url: "https://www.science.org/doi/10.1126/science.187.4175.398",
        },
        {
          text: "Pearl, J. (2014). Comment: Understanding Simpson's Paradox. The American Statistician, 68(1), 8–13.",
          url: "https://ftp.cs.ucla.edu/pub/stat_ser/r414-reprint.pdf",
        },
      ],
    },
    responses: [
      {
        id: "r-simp-1",
        author: "Elena K.",
        text: "Watching the Easy/Hard workload bar shift while A's 93.1% and 73.0% skills stayed frozen—and then seeing the exact same table flip verdicts when the causal arrow reversed—made causality click permanently.",
        citations: [],
        dateCreated: "2027-01-01",
        votes: 18,
      },
    ],
  },
  {
    id: "inspection-paradox",
    slug: "the-inspection-paradox-why-your-bus-is-always-late",
    title: "The Inspection Paradox: Why Your Bus Is Always Late",
    subtitle:
      "Even when buses genuinely arrive every 10 minutes on average, your lived average wait can climb far above 5 minutes—purely from geometry.",
    creator: "Symposium Editorial",
    creatorRole: "Probability & Sampling Geometry",
    dateCreated: "2027-01-01",
    complexity: 6,
    discipline: "Probability & Risk",
    accentColor: "#E9A16B",
    secondaryColor: "#44CFCB",
    badge: "New Original",
    readMinutes: 5,
    hook: {
      headline:
        "Two bus routes both run 6 buses an hour—one bus every 10 minutes on average. Walk up at a random minute: do passengers on both routes share the same 5-minute average wait?",
      quote:
        "It isn't Murphy's Law or selective memory: wider gaps take up more of the clock, so random arrivals are mathematically biased to land inside them.",
      promptHint: "Next: start at a clockwork 10m schedule, drag gap spread up, and rain 40 random riders onto the hour",
      prediction: {
        question:
          "Route 1 runs every 10m like clockwork (5.0m avg wait). Route 2 alternates 2m and 18m gaps—still 6 buses/hour (10m avg gap). Walk up at a random minute on Route 2: what is your average wait?",
        options: [
          {
            id: "same-wait",
            label: "5.0 minutes",
            isCorrect: false,
            feedback:
              "Intuition weights the two gaps 50/50—forgetting that an 18-minute gap takes up 9× more minutes of the hour than a 2-minute gap! 90% of random riders land in the 18m gap (9m avg wait) and only 10% in the 2m gap (1m wait): 90%×9 + 10%×1 = 8.2 min (+64% longer!).",
          },
          {
            id: "modest-longer",
            label: "6.5 minutes",
            isCorrect: false,
            feedback:
              "Even harsher! Because 18m covers 90% of every 20-minute cycle, 90% of random riders land inside an 18m gap (waiting 9m on average) and only 10% inside a 2m gap (1m wait): 0.9×9 + 0.1×1 = 8.2 min (+64% longer!).",
          },
          {
            id: "worse-irregular",
            label: "8.2 minutes",
            isCorrect: true,
            feedback:
              "Spot on! Because 18m covers 90% of every 20-minute cycle, 90% of random riders wait half of 18m (9m) while only 10% wait half of 2m (1m): 0.9×9 + 0.1×1 = 8.2 min (+64% longer than clockwork!).",
          },
          {
            id: "full-gap",
            label: "10.0 minutes",
            isCorrect: false,
            feedback:
              "Close—10.0 minutes is what happens under completely random (no-schedule) arrivals! For alternating 2m/18m gaps, 90% of riders land in the 18m gap (9m avg wait) and 10% in the 2m gap (1m wait): 0.9×9 + 0.1×1 = 8.2 min.",
          },
        ],
      },
      visual: {
        kind: "builtin",
        visualId: "inspection-hook",
        description:
          "Animated 60-minute dual bus timeline comparing Clockwork (10m gaps -> 5.0m wait) vs Alternating (2m/18m gaps) with random passenger drops.",
      },
    },
    main: {
      intro:
        "People assume feeling like their bus is always late, their lecture is always huge, or their flight is always packed is just selective memory. In reality, whenever you arrive at a random minute (or poll a random participant), bigger intervals occupy more of the timeline—so they catch far more people.",
      keyPoints: [
        {
          id: "inspection-timeline",
          title: "Watch Random Riders Pile Into the Long Gaps",
          text: "Start at the Clockwork baseline in the 60-Minute Schedule Lab (all gaps 10m → average wait is halfway across, 5.0m). Now drag the Gap Spread slider—or click '2m / 18m Alternating ★'—and hit 'Drop 40 New Riders'. Official average gap stays frozen at 10.0 min, yet 90% of riders land in the 18m gaps (waiting 9m on average) and only 10% in the 2m gaps (1m): 90% × 9m + 10% × 1m = 8.2 minutes!",
          takeaway:
            "Sampling uniformly across TIME does not treat every gap equally—it weights each gap by its own length.",
          visual: {
            kind: "builtin",
            visualId: "inspection-lab",
            description:
              "Interactive 60-minute bus timeline with live arithmetic formula, time-axis ticks, and 40-rider drops.",
            interactive: true,
          },
        },
        {
          id: "inspection-domains",
          title: "Same Geometry, Four Everyday Illusions (Classes, Flights, Beds, Families)",
          text: "Switch tabs and slide the outlier size in the Participant vs. Brochure Calculator. A university truthfully prints '31.7 average class size' (one 200-seat lecture + nine 13-student seminars)—yet the average STUDENT sits in a class of 131.0! Airlines report '60.0% average seat occupancy' while the average PASSENGER flies 82.5% full. Empty flights and tiny seminars have almost nobody inside them to notice how roomy they are.",
          takeaway:
            "Always ask: was this average computed per CONTAINER (per bus, class, flight) or per PARTICIPANT (per rider, student, passenger)?",
          visual: {
            kind: "builtin",
            visualId: "inspection-domains",
            description:
              "Interactive 4-domain calculator with live sliders and exact weighted arithmetic comparing brochure vs lived averages.",
            interactive: true,
          },
        },
        {
          id: "inspection-variance",
          title: "The Variance Tax: Why Long Gaps Hurt Twice",
          text: "Long gaps penalize riders TWICE: they catch more arrivals AND make each caught rider wait longer—which is why irregularity (variance) gets squared! Measure irregularity with the Spread Ratio (CV = typical gap spread ÷ average gap, written σ/μ in textbooks): Wait = (Mean Gap ÷ 2) × (1 + CV²). Clockwork (0m ÷ 10m = 0) gives 5.0m; our 2m/18m schedule (8m spread ÷ 10m avg = 0.8) gives 8.2m; buses arriving at completely random moments with no schedule (a Poisson process, CV = 1.0) DOUBLE your wait to 10.0m—and severe bunching (CV > 1) pushes waits PAST the average gap itself!",
          takeaway:
            "Schedule irregularity acts like a quadratic tax on lived wait time—even when total vehicles per hour never change.",
          visual: {
            kind: "builtin",
            visualId: "inspection-curve",
            description:
              "Tufte curve plotting Spread Ratio CV against lived wait time with landmarks at Clockwork (5m), 2m/18m (8.2m), Random (10m), and Severe Bunching (16.3m).",
          },
        },
      ],
      conclusion:
        "You weren't imagining things—your buses really are slower, your flights really are fuller, and your classes really are bigger than the brochure average. Because you live inside systems as a participant, you inherently sample the world weighted by size and duration.",
    },
    full: {
      sections: [
        {
          id: "waiting-time-paradox",
          title: "The Cruelest Twist: When Waiting Longer Means MORE Time Left",
          content:
            "Common sense insists: 'I've already waited 4 minutes for a 10-minute bus, so it MUST be almost here!' Test all three 10-minute-average schedules in the interactive curve lab.\n\nStart on Clockwork (10m exact): not knowing the timetable, surviving 4m narrows the bus to 0–6m away (averaging 3.0m left). Switch to Pure Random (Poisson): past waiting buys you ZERO progress—always 10.0m left! Now switch to Bunched (75% quick 4m gaps + 25% huge 28m gaps = 10.0m avg) and drag the slider from 0m to 4m: surviving 4 minutes rules out EVERY quick 4m gap, proving you are stuck inside a 28m hole—so your expected remaining wait JUMPS UP from 10.4m to 12.0m!",
          quote:
            "When intervals mix short gaps with occasional extreme delays, the longer you have waited already, the longer you should expect to keep waiting.",
          quoteAuthor: "Adapted from Allen Downey, Probably Overthinking It",
          visual: {
            kind: "builtin",
            visualId: "inspection-remaining",
            description:
              "Interactive 3-curve conditional remaining-wait lab comparing Clockwork, Pure Random, and Bunched (75% 4m / 25% 28m) schedules.",
            interactive: true,
          },
        },
        {
          id: "consistency-beats-speed",
          title: "Operations Secret: Why Even Spacing Beats Buying 50% More Buses",
          content:
            "Transit agencies once tried fixing long waits by buying more buses—only to watch drivers bunch together into convoys anyway. Modern spacing control holds early buses for 30 seconds so gaps stay even.\n\nIn the comparison chart, cutting irregularity from random (CV = 1.0) down to steady spacing (CV = 0.25) slashes lived wait from 10.0 min to 5.3 min—beating a 50% fleet expansion at a fraction of the cost. The exact same variance-tax math governs average server queue wait times, ER triage, and supply chains.",
          visual: {
            kind: "builtin",
            visualId: "inspection-reliability",
            description:
              "Bar comparison showing even-spacing control (5.3m wait) outperforming a 50% larger unspaced fleet (6.7m wait).",
          },
        },
      ],
      practicalHeuristic: {
        title: "The Participant vs. Brochure Check",
        rule: "Whenever you hear a glowing system average (class size, bus frequency, seat occupancy, response time), ask two questions immediately: how wide is the spread, and what does a randomly chosen PARTICIPANT actually experience?",
        whenToUse: [
          "Designing queues, transit schedules, or customer support response times (shrink spread before scaling capacity)",
          "Auditing marketing claims like 'average class size 18' or 'average delivery 20 min'",
          "Deciding whether to stay in a stalled queue with occasional extreme delays vs switching",
        ],
      },
      limitations: [
        "If passengers check live GPS arrival apps and time their walk to the stop instead of arriving randomly, the inspection paradox shrinks dramatically.",
        "When intervals are genuinely uniform (tight clockwork trains or capped seminar sizes), spread is near zero and brochure averages match lived experience.",
        "Don't confuse sampling geometry with true psychological negativity bias—both happen in real life, and only measuring actual interval spread separates them.",
      ],
      sparks: [
        "Why does the other checkout lane always seem to move faster—is it bad luck or the same sampling geometry?",
        "What other 'brochure averages' (average rent, average commute, average marriage length) mislead participants who live inside them?",
      ],
      references: [
        {
          text: "Feller, W. (1971). An Introduction to Probability Theory and Its Applications, Vol. II (Renewal Theory & Inspection Paradox).",
          url: "https://en.wikipedia.org/wiki/Renewal_theory#Inspection_paradox",
        },
        {
          text: "Downey, A. B. (2023). Probably Overthinking It: How to Use Data to Answer Questions, Avoid Traps, and Make Better Decisions.",
          url: "https://allendowney.blogspot.com/2015/08/the-inspection-paradox-is-everywhere.html",
        },
        {
          text: "Feld, S. L. (1991). Why Your Friends Have More Friends Than You Do. American Journal of Sociology (graph-theoretic sibling).",
          url: "https://en.wikipedia.org/wiki/Friendship_paradox",
        },
      ],
    },
    responses: [
      {
        id: "r-insp-1",
        author: "Taro N.",
        text: "Seeing the bunched bus curve spike UP from 10.4m to 12.0m right at the 4-minute mark—and watching why 90% of riders land in the 18m gaps—finally explained every miserable bus stop wait of my life.",
        citations: [],
        dateCreated: "2027-01-01",
        votes: 21,
      },
    ],
  },
  {
    id: "second-person-to-stand",
    slug: "the-second-person-to-stand",
    title: "The Second Person to Stand",
    subtitle:
      "How two audiences with the EXACT same average boldness end up in either a roaring 12-for-12 standing ovation or one lone person standing awkwardly.",
    creator: "Symposium Editorial",
    creatorRole: "Social Dynamics",
    dateCreated: "2027-01-01",
    complexity: 6,
    discipline: "Social Dynamics",
    accentColor: "#34D399",
    secondaryColor: "#E9A16B",
    badge: "Curated",
    readMinutes: 5,
    hook: {
      headline:
        "Each of twelve opera-goers will only stand after seeing enough others stand first. Two rooms can have the exact same average hesitation—yet one erupts into a 12-for-12 ovation while eleven people stay seated in the other.",
      quote:
        "Collective tipping points don't depend on how much the average person wants to act. They depend on whether a single missing link breaks the domino chain.",
      promptHint: "Next: edit any seat's threshold by ±1 and watch the entire 12-seat hall snap between 1/12 and 12/12",
      prediction: {
        question:
          "Room B stalls at 1/12 because nobody is willing to stand second (Seats #2 and #3 both need 2 others standing). Suppose you make five hesitant spectators bolder by lowering their thresholds by 1 each. How many stand now?",
        options: [
          {
            id: "about-6",
            label: "About 6 people (half the room rises)",
            isCorrect: false,
            feedback:
              "Threshold cascades don't soften smoothly! Even after five hesitant spectators drop their thresholds by 1, none of them are willing to go second—so literally ZERO extra people rise (still 1/12)!",
          },
          {
            id: "still-1",
            label: "Still just 1 person (no one else stands)",
            isCorrect: true,
            feedback:
              "Nailed it! Lowering high-threshold seats improves the room's average, yet leaves the Seat #1 → Seat #2 bottleneck completely blocked—nobody is willing to be #2!",
          },
          {
            id: "all-12",
            label: "All 12 people (the room average is bold enough)",
            isCorrect: false,
            feedback:
              "Average boldness doesn't trigger a cascade! Even after Seats #7–#11 each drop by 1 (from 6–10 down to 5–9), all five still need at least 5 others standing—so all 11 stay frozen until someone bridges the #2 spot.",
          },
        ],
      },
      visual: {
        kind: "builtin",
        visualId: "ovation-hook",
        description:
          "Side-by-side 12-seat opera hall animation comparing Room A (12/12 ovation) vs Room B (1/12 stall) at identical mean comfort number 5.5.",
      },
    },
    main: {
      intro:
        "In 1978, sociologist Mark Granovetter modeled crowds using personal thresholds—the exact count of others you must see acting before you feel safe joining in (from 0 for a fearless starter up to 11 in a 12-person room). What he proved shatters how we read polls, movements, and markets.",
      keyPoints: [
        {
          id: "ovation-sandbox",
          title: "Break (or Rescue) the Ovation With a Single Seat",
          text: "Room A starts as a smooth chain (0, 1, 2…11, average 5.5) where all 12 spectators rise wave by wave. Click 'Room B: Break S2 + Balance S12 (Avg 5.5 ★)'—or tap '+' on Seat 2 yourself. Raising Seat 2 from 'needs 1' to 'needs 2' (and even making Seat 12 bolder: 11 → 10 to hold the average at 5.5!) freezes eleven spectators in their chairs.",
          takeaway:
            "A single missing threshold link can silence an entire room that privately wants the same outcome.",
          visual: {
            kind: "builtin",
            visualId: "ovation-lab",
            description:
              "Interactive 12-seat Granovetter threshold simulator with instant +/- updates, wave replay, and tied bottleneck highlighting.",
            interactive: true,
          },
        },
        {
          id: "ovation-fixed-point",
          title: "The Self-Feeding Cutoff: Why Cascades Snap Instead of Fading",
          text: "Here is the exact geometric rule behind sudden tipping points. For each number already standing (X), the teal dots show how many total people are willing to stand (Y). Follow the amber wave steps: move UP to the teal dot (new total willing), then RIGHT to the dashed 45° diagonal (that new total is now standing), and repeat! Drag Seat #2's threshold from 1 to 2: the instant the dot drops ONTO the 45° line at X = 1 (1 standing, only 1 willing), zero new people join and everything past it becomes unreachable.",
          takeaway:
            "The crowd stops at the VERY FIRST point (equilibrium) where willing spectators drop down onto the 45° line.",
          visual: {
            kind: "builtin",
            visualId: "ovation-staircase",
            description:
              "True 1:1 45-degree plot with discrete willingness curve and explicit amber cobweb wave-bounce path.",
            interactive: true,
          },
        },
        {
          id: "ovation-real-world",
          title: "Why Polls Miss Tipping Points",
          text: "Granovetter's threshold model explains why polls look blindsided by sudden bank runs, viral boycotts, or silent meeting rooms where everyone privately agrees a plan is broken. Averages erase the boldest 10–15% at the front of the line (what statisticians call the 'early tail')—and that early bridge is where every cascade lives or dies.",
          takeaway:
            "To predict collective action, stop asking 'What does the average person think?'—ask 'Is there an unbroken chain of early movers?'",
          visual: {
            kind: "builtin",
            visualId: "ovation-fragility",
            description:
              "Illustrative 12-person threshold simulations contrasting stalled vs cascaded participation at identical average shyness 5.5.",
          },
        },
      ],
      conclusion:
        "Crowds are not linear averages of private feelings. Two groups with identical average enthusiasm can look like polar opposites from the outside—one silent, one electric—purely because of whether the second and third movers bridge the opening gap.",
    },
    full: {
      sections: [
        {
          id: "visibility-pluralistic-ignorance",
          title: "When the Lights Go Down: Why Seating Order Creates Silent Majorities",
          content:
            "Granovetter's basic model assumes everyone sees the entire hall at once. In real life, visibility is directional: in a darkened theater aisle, you see rows IN FRONT of you toward the stage, never rows behind you.\n\nTest this in the 8-row theater aisle simulator (one spectator per row). With Lights ON, everyone sees all 7 other rows, so even when the boldest spectators sit in the back (Order 7→0), all 8 rows rise. Switch Lights to DIM: Row 8 rises completely unseen behind Rows 1–7, so Row 7 (Needs 1) sees 0 ahead—trapping 7 rows in pluralistic ignorance (everyone would join a cascade, yet each assumes they're alone)! Reseat the crowd from boldest-in-front to shyest-in-back (Order 0→7), and each row triggers the row behind it for a full 8/8 ovation.",
          quote:
            "Two crowds with nearly identical distributions of individual preferences can yield completely different collective outcomes.",
          quoteAuthor: "Mark Granovetter, American Journal of Sociology (1978)",
          visual: {
            kind: "builtin",
            visualId: "ovation-visibility",
            description:
              "True front-to-back 8-row theater aisle simulator with explicit Lights (ON/DIM) and Order (Back 7->0 / Front 0->7) switches.",
            interactive: true,
          },
        },
        {
          id: "first-follower-leverage",
          title: "The First-Follower Lever: Why 1 Targeted Nudge Beats 5 Broad Ones",
          content:
            "When a group is stuck in silence, leaders usually try broad persuasion—nudging many hesitant people to improve the room's average attitude. Compare both strategies in the stalled Room B simulator.\n\nNudging five hesitant spectators (Seats 7–11) drops the room's average threshold from 5.50 to 5.08—and produces ZERO extra standers (still 1/12!). Spending just 1 nudge unlocking Seat #2 (2 → 1) barely moves the average (5.42)—yet brings all 12 people to their feet.",
          visual: {
            kind: "builtin",
            visualId: "ovation-catalyst",
            description:
              "Interactive leverage lab showing exact before->after threshold deltas comparing 5 hesitant-row nudges (1/12) vs 1 nudge on Seat #2 (12/12).",
            interactive: true,
          },
        },
      ],
      practicalHeuristic: {
        title: "The Bridge-Link Audit",
        rule: "Whenever a room, team, or market stays mysteriously frozen despite private support, stop trying to raise the average—find the exact missing early threshold (often the 'second person to stand') and make early action visible.",
        whenToUse: [
          "Running a meeting where everyone is privately skeptical but afraid to speak first (line up one visible ally beforehand)",
          "Launching a new product or norm (build a visible early-adopter bridge before spending on mass marketing)",
          "Interpreting quiet crowds without mistaking silent hesitation for genuine agreement",
        ],
      },
      limitations: [
        "Real thresholds aren't fixed integers—they shift with fatigue, mood, and social ties (you care far more if a close friend stands than a stranger).",
        "Reverse cascades happen too: if early standers stay isolated too long and feel foolish, they sit back down before wave 2 ever fires.",
        "In huge crowds of thousands, random spread usually fills tiny single-person gaps unless thresholds cluster tightly around a real cultural barrier.",
      ],
      sparks: [
        "How do online algorithms or visible 'like' counts accidentally manufacture cascades that nobody privately wanted?",
        "Why do some bad workplace norms survive for decades even when almost everyone hates them privately?",
      ],
      references: [
        {
          text: "Granovetter, M. (1978). Threshold Models of Collective Behavior. American Journal of Sociology, 83(6), 1420–1443.",
          url: "https://en.wikipedia.org/wiki/Threshold_model",
        },
        {
          text: "Miller, J. H., & Page, S. E. (2004). The Standing Ovation Problem. Complexity, 9(5), 8–16.",
          url: "https://en.wikipedia.org/wiki/Standing_ovation_problem",
        },
        {
          text: "Kuran, T. (1995). Private Truths, Public Lies: The Social Consequences of Preference Falsification.",
          url: "https://en.wikipedia.org/wiki/Preference_falsification",
        },
      ],
    },
    responses: [
      {
        id: "r-ova-1",
        author: "Claire M.",
        text: "Following the amber wave bounces on the 45° graph—and then seeing 5 back-row nudges achieve 0 extra standers while 1 nudge on Seat #2 unlocked all 12—rewired how I run meetings.",
        citations: [],
        dateCreated: "2027-01-01",
        votes: 24,
      },
    ],
  },
  {
    id: "motion-induced-blindness",
    slug: "where-did-the-third-star-go",
    title: "Where Did the Third Star Go?",
    subtitle:
      "Stare at the pulsing green dot for 15 seconds—and watch bright gold stars inexplicably vanish right off your screen.",
    creator: "Symposium Editorial",
    creatorRole: "Perception & Neuroscience",
    dateCreated: "2027-01-01",
    complexity: 5,
    discipline: "Perception & Mind",
    accentColor: "#FBBF24",
    secondaryColor: "#38BDF8",
    badge: "Curated",
    readMinutes: 5,
    hook: {
      headline:
        "Fix your eyes steadily on the pulsing green center dot for 10 to 15 seconds. Without looking away, watch the three bright gold stars—one or two will vanish completely.",
      quote:
        "Trust your eyes as you stare at the center dot—right up to the eerie second one of the brightest objects on your screen simply ceases to exist.",
      promptHint: "Next: start from a frozen 0°/s baseline, spin the grid yourself, and tap Space whenever a star disappears",
      prediction: {
        question:
          "When one of the gold stars vanishes while you stare at the green dot, what actually happened on your screen?",
        options: [
          {
            id: "star-dimmed",
            label: "The animation subtly faded or blinked the star out",
            isCorrect: false,
            feedback:
              "Zero trickery! Tap 'Freeze Proof' below the canvas—every gold star stays at 100% constant brightness on every frame and sits inside a wide dark gap no blue cross ever enters.",
          },
          {
            id: "cross-covered",
            label: "A spinning blue cross passed over the star and blocked it",
            isCorrect: false,
            feedback:
              "Look closely while paused: every gold star sits inside an empty dark moat. No blue cross ever touches a gold star—your own brain actively deleted it!",
          },
          {
            id: "brain-deleted",
            label: "Nothing changed on screen—my brain actively erased it",
            isCorrect: true,
            feedback:
              "Exactly! Discovered by Yoram Bonneh et al. (Nature, 2001), Motion-Induced Blindness proves your brain suppresses real, bright stationary objects when they compete with a coherent spinning pattern.",
          },
        ],
      },
      visual: {
        kind: "builtin",
        visualId: "mib-hook",
        description:
          "Live Bonneh (2001) Motion-Induced Blindness stimulus with pulsing green fixation dot, 3 constant gold stars in protective gaps, and rotating blue cross grid.",
        interactive: false,
        pauseLabel: "Freeze Proof",
        resumeLabel: "Spin Grid",
        footerHint: "Stare at the green dot · tap Freeze Proof anytime to verify",
      },
    },
    main: {
      intro:
        "Every gold star stays at 100% constant brightness on every single frame, and a wide dark gap keeps the spinning blue crosses from ever touching them. Yet the moment you hold your gaze steady on the green dot, your brain's vision center (visual cortex) begins deleting stars for seconds at a time—and the instant your eye twitches, they snap right back.",
      keyPoints: [
        {
          id: "mib-tune-lab",
          title: "Run the Experiment on Yourself (0°/s Baseline → 65°/s Erasure)",
          text: "The lab starts frozen at 0°/s so you can verify all three gold stars sit rock-solid and sharp. Click '65°/s Sweet Spot ★' (about one full rotation every 5.5 seconds), rest your eyes gently on the green dot, and press Spacebar—or tap anywhere on the dark canvas—the instant a star disappears, without moving your eyes away!",
          takeaway:
            "Notice how cleanly the missing star gets replaced by seamless dark backdrop—your brain never flashes a 'missing data' warning.",
          visual: {
            kind: "builtin",
            visualId: "mib-lab",
            description:
              "Interactive Motion-Induced Blindness lab starting at 0 deg/s baseline with speed/size controls and eyes-free Spacebar or tap vanishing logger.",
            interactive: true,
          },
        },
        {
          id: "mib-suppression-model",
          title: "Why Your Visual Cortex Deletes Real Objects",
          text: "Drag 'Spinning Grid Speed' upward in the illustrative signal model. Your eye's light sensors keep reporting the gold star at a flat 100% the entire time (amber dashed line). Once the spinning blue grid moves fast enough to read as one unified moving surface, your brain makes a quick guess: anything refusing to move with the scene must be a tiny speck stuck on the eye itself (like a microscopic blood-vessel shadow)—and edits it straight out of conscious sight.",
          takeaway:
            "Perception isn't passive camera recording—it is constant visual guesswork about what belongs to the world vs. your own eye.",
          visual: {
            kind: "builtin",
            visualId: "mib-suppression",
            description:
              "Illustrative retina-vs-cortex signal diagram plotting flat 100% eye input against suppressed conscious visibility.",
            interactive: true,
          },
        },
        {
          id: "mib-everyday-edits",
          title: "Three Everyday Moments Your Brain Quietly Edits Reality",
          text: "Motion-Induced Blindness isn't a weird laboratory glitch—it exposes the live post-processing your brain runs every waking minute. Each day your brain silently edits out ~90 minutes of eye-jump blur (saccades), paints over a built-in blind hole in each retina about the width of two fingertips at arm's length, and can suppress steady targets against coherent motion.",
          takeaway:
            "The smooth, seamless world you see is an edited live render, not raw pixel output from your eyes.",
          visual: {
            kind: "builtin",
            visualId: "mib-edits",
            description:
              "Visual schematic contrasting Motion-Induced Blindness, daily eye-jump blanking, and the 5-degree optic-nerve blind spot.",
          },
        },
      ],
      conclusion:
        "The unsettling lesson of the missing star isn't that your eyes are broken—it's that they are aggressively edited. Because your brain paints smoothly over whatever it deletes, you feel 100% sure you saw the whole scene right up until the unseen thing surprises you.",
    },
    full: {
      sections: [
        {
          id: "mib-vs-troxler",
          title: "Proof It's Brain Competition—Not Just Tired Eye Cells",
          content:
            "A natural skeptic guesses: 'Maybe my light-sensing cells just got tired from staring!' Normally, blurry low-contrast shapes can fade from local eye fatigue—an older effect called Troxler fading. Step through all three live background controls (stylized from Bonneh, Cooperman & Sagi, Nature 2001) to see why sharp bright stars behave differently.\n\nAgainst a Static grid, bright sharp stars barely fade (~6% of viewing time). Add Random Jitter (the exact same local blue flicker, zero unified pattern) and erasure stays weak (~16%). Only a Coherent Spinning grid triggers strong ~42% disappearance—proving high-level visual pattern competition inside the brain, not tired eye cells, deletes the star.",
          quote:
            "When a global moving pattern is superimposed on high-contrast stationary stimuli, the latter disappear and reappear alternately for periods of several seconds.",
          quoteAuthor: "Yoram Bonneh, Alexander Cooperman & Dov Sagi, Nature (2001)",
          visual: {
            kind: "builtin",
            visualId: "mib-troxler",
            description:
              "Interactive live-canvas experimental control stepping through Static, Random Jitter, and Coherent Rotation with honest 0–100% scale.",
            interactive: true,
          },
        },
        {
          id: "metacognitive-blind-gap",
          title: "Why 'I Saw It With My Own Eyes' Fails Under Motion & Load",
          content:
            "Tunnel-vision staring at a night highway centerline or fixating on a busy airplane head-up display can trigger motion-induced erasure directly. And even when your eyes DO move freely, a close cousin called inattentional blindness—missing an unexpected stationary object while focused hard on another task—shares the exact same trap: brain edits come with ZERO error alert.\n\nDrag 'Scene Motion & Focus Load' in the illustrative confidence model to see the core danger: real detection drops sharply under heavy motion and focus, while felt certainty ('I'd definitely spot a bright brake light or warning icon!') barely budges.",
          visual: {
            kind: "builtin",
            visualId: "mib-confidence",
            description:
              "Illustrative conceptual model contrasting steady felt confidence against dropping anomaly detection under motion and focus load.",
            interactive: true,
          },
        },
      ],
      practicalHeuristic: {
        title: "The Active-Scan Rule",
        rule: "Never trust passive staring when critical stationary signals sit inside a moving or busy scene—deliberately shift your gaze, make critical alerts pulse or blink so the brain can't edit them out, and rely on checklists over 'I would have noticed it.'",
        whenToUse: [
          "Designing safety alerts, cockpit head-up displays, or dashboards (pulse critical warnings so the brain can't treat them as static specks)",
          "Driving at night or on fast highways (actively scan mirrors and lanes instead of fixating dead-ahead on rushing lane lines)",
          "Weighing eyewitness certainty ('nothing was there!') with healthy humility about how heavily perception edits reality",
        ],
      },
      limitations: [
        "Some viewers need 20–30 seconds—or a dimmer screen, holding a phone slightly closer (or stepping slightly back from a large monitor), or smaller stars in the Playground—to trigger erasure; tiny involuntary eye twitches or blinks immediately snap stars back.",
        "Motion-Induced Blindness requires holding your gaze fixed on one point—during normal scanning with frequent eye movements, bright static objects usually stay visible.",
        "Neuroscientists still study how much of the illusion comes from filtering out eye-smudge artifacts, depth ordering behind a moving surface, or attention competition—no single theory explains every variant yet.",
      ],
      sparks: [
        "If our eyes edit out 90 minutes of motion blur every day, what else in human memory is silently 'painted over'?",
        "How should car dashboards and airplane cockpits be designed for a brain that actively hides stationary alerts?",
      ],
      references: [
        {
          text: "Bonneh, Y. S., Cooperman, A., & Sagi, D. (2001). Motion-induced blindness in normal observers. Nature, 411(6839), 798–801.",
          url: "https://pubmed.ncbi.nlm.nih.gov/11459058/",
        },
        {
          text: "New, J. J., & Scholl, B. J. (2008). 'Perceptual Scotomas': A Functional Account of Motion-Induced Blindness. Psychological Science, 19(7), 653–659.",
          url: "https://pubmed.ncbi.nlm.nih.gov/18727777/",
        },
        {
          text: "Mack, A., & Rock, I. (1998). Inattentional Blindness. MIT Press.",
          url: "https://en.wikipedia.org/wiki/Inattentional_blindness",
        },
      ],
    },
    responses: [
      {
        id: "r-mib-1",
        author: "Sora H.",
        text: "At second 11 the bottom-right gold star literally blinked out of existence—I hit 'Freeze Proof' sure the animation was tricking me, and it snapped right back. Unforgettable.",
        citations: [],
        dateCreated: "2027-01-01",
        votes: 31,
      },
    ],
  },
];
