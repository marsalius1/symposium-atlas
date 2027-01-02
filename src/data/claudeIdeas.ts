import type { SymposiumIdea } from "../types/idea";

/**
 * Two standout interactive visual essays synthesized from Claude's Symposium (`symposium-claude`),
 * rebuilt with native Symposium Atlas interactive visual engines and hardened via unfamiliar-reader Antithesis review:
 *  - 33 Bits (Information Theory, Privacy & Shannon Entropy)
 *  - The Shouting Lesson (Regression to the Mean & Control Groups)
 */
export const claudeIdeas: SymposiumIdea[] = [
  {
    id: "thirty-three-bits",
    slug: "33-bits-how-thirty-three-questions-find-you",
    title: "33 Bits: How 33 Questions Find You",
    subtitle:
      "You are one person among 8.3 billion. Each crisp 50/50 yes-or-no question cuts the crowd in half (one halving = 1 bit)—so just 33 questions leave only you.",
    creator: "Symposium Editorial",
    creatorRole: "Information Theory & Privacy",
    dateCreated: "2027-01-01",
    complexity: 6,
    discipline: "Information & Privacy",
    accentColor: "#44CFCB",
    secondaryColor: "#A78BFA",
    badge: "Curated",
    readMinutes: 5,
    hook: {
      headline:
        "Nobody needs your name to single you out of 8.3 billion people on Earth. Cutting the crowd in half (1 halving = 1 bit) just 33 times leaves a crowd of one.",
      quote:
        "Privacy isn't about hiding your name—it is the size of the crowd you could still be hiding inside.",
      promptHint: "Next: answer 7 quick anonymous questions and watch 8.3 billion shrink live",
      prediction: {
        question:
          "33 perfect 50/50 yes-or-no questions are enough to single out 1 person among all 8.3 billion on Earth. Suppose Earth's population DOUBLED to 16.6 billion—how many MORE questions would you need?",
        options: [
          {
            id: "one-more",
            label: "Just 1 more (34 total)",
            isCorrect: true,
            feedback:
              "Spot on! One extra 50/50 question cuts 16.6 billion right back down to 8.3 billion, and the original 33 questions finish the job (2³⁴ = 17.2 billion). Exponential halving scales shockingly fast!",
          },
          {
            id: "ten-more",
            label: "About 10 more (43 total)",
            isCorrect: false,
            feedback:
              "Just 1 more! Adding 10 extra halvings multiplies capacity by 1,024× (to 8.8 trillion people!). To handle double the population, you only need a single extra cut in half: 34 total.",
          },
          {
            id: "double-66",
            label: "Double the questions (66 total)",
            isCorrect: false,
            feedback:
              "Linear intuition trips almost everyone here! Because every single question halves the entire crowd, just ONE extra question (34 total) doubles capacity from 8.59 billion to 17.18 billion.",
          },
        ],
      },
      visual: {
        kind: "builtin",
        visualId: "bits-hook",
        description:
          "Spatial binary-halving partition visually cutting 8.3 billion people in half step by step down to 1 single unobstructed glowing star.",
      },
    },
    main: {
      intro:
        "Engineers measure how much an answer narrows your crowd in halvings—called bits. One bit cuts the crowd in half; two bits leave a quarter; ten bits leave roughly 1 in 1,000. Ordinary details you barely notice sharing stack up far faster than intuition expects.",
      keyPoints: [
        {
          id: "bits-your-crowd",
          title: "Watch 7 Everyday Facts Shrink 8.3 Billion",
          text: "Answer up to seven quick questions in the Crowd Shrinker (nothing leaves your browser, and you never enter your actual birth date). Notice the sharp asymmetry: saying you are right-handed barely dents the crowd (+0.2 bits), while saying you are left-handed cuts out nearly 90% (+3.2 bits)—and sharing a calendar birthday alone costs 8.5 bits!",
          takeaway:
            "Every rare fact you reveal slices away almost everyone else; common facts hide you in a bigger crowd.",
          visual: {
            kind: "builtin",
            visualId: "bits-crowd",
            description:
              "Interactive 7-question global crowd shrinker computing remaining matches and exact bits revealed.",
            interactive: true,
          },
        },
        {
          id: "bits-free-facts",
          title: "What Your Browser Gives Away Without Asking",
          text: "Look at the seven traits your browser just reported locally to this page—including its screen size, graphics chip, and an invisible test drawing ('Hidden Drawing Signature') whose exact pixels vary slightly across devices and fonts. Tap rows to mask them: none identifies you alone, yet together they narrow you to a tiny crowd—often 1 in hundreds of thousands.",
          takeaway:
            "Anonymous data isn't anonymous when several mundane details combine into a pattern shared by almost nobody else.",
          visual: {
            kind: "builtin",
            visualId: "bits-browser",
            description:
              "Local-only live browser fingerprint inspector with 7-ring emblem, trait masking, and Laperdrix et al. (2019) bit estimates.",
            interactive: true,
          },
        },
        {
          id: "bits-good-question",
          title: "How to Ask a High-Information Question",
          text: "Play the 16-face game: one face is hidden, and you want to find it in as few questions as possible. The golden crown looks tempting—if the answer is Yes, you win on move 1! Yet 15 times out of 16 the answer is No (+0.09 bits, almost zero progress). Asking four balanced 50/50 traits (Glasses, Hat, Mustache, Earrings) earns a full +1.00 bit every single move and ALWAYS solves it in 4.",
          takeaway:
            "The best question is never a long-shot gamble—it is the question whose answer splits the remaining possibilities right down the middle.",
          visual: {
            kind: "builtin",
            visualId: "bits-question",
            description:
              "Playable 16-face deduction game with live dynamic splits contrasting balanced 1.00-bit 50/50 traits against a tempting 1/16 crown guess.",
            interactive: true,
          },
        },
      ],
      conclusion:
        "Whether you're protecting privacy, debugging a broken system by halving the search space, or asking sharper questions in an interview, the rule is identical: information equals surprise, and surprise peaks when possibilities split 50/50.",
    },
    full: {
      sections: [
        {
          id: "weld-voter-list",
          title: "The Governor, the \$20 Voter List, and 365 Birthdays",
          content:
            "In 1997, researcher Latanya Sweeney tested whether nameless Massachusetts hospital records were truly anonymous. She paid \$20 for the Cambridge voter roll (54,805 names) to look up Governor William Weld: six voters shared his birth date, three were men, and only one lived in his ZIP code.\n\nExplore the 365-day calendar: across Cambridge's ~95,000 residents and several ZIP codes, roughly 174 men shared any single age and ZIP. Drop 174 birthdays randomly across 365 days and about 62% of those men land completely ALONE on their date (later US census studies confirmed ~63% of all Americans are similarly unique by sex, 5-digit ZIP, and full birthday). The same simple narrowing broke 'anonymized' datasets at Netflix (8 rough movie ratings singled out 99% of 480,189 subscribers), mobile carrier logs (4 random time-and-place points isolated 95% of 1.5 million people), and AOL's 2006 search-history release.",
          quote:
            "Give the year, not the day: in the 2000 US census, 63% of people were unique by sex, ZIP code, and full birthday—vs. just 0.2% with birth year alone.",
          quoteAuthor: "Adapted from Philippe Golle (2006) & Latanya Sweeney (2002)",
          visual: {
            kind: "builtin",
            visualId: "bits-birthdays",
            description:
              "Interactive 365-day calendar dropping N men of the same age and ZIP code onto birthdays with numbered shared days.",
            interactive: true,
          },
        },
        {
          id: "shannon-arch",
          title: "Claude Shannon's Arch: Why Predictable Questions Waste Your Time",
          content:
            "In 1948, Claude Shannon turned 'how many halvings?' into an exact formula. If only 1 in 8 people share an answer (p = 1/8), hearing it equals 3 halvings—because 2 × 2 × 2 = 8 (mathematicians write that count as −log₂(p)). Weight both outcomes by how often they happen and you get Shannon's binary entropy arch: H(p) = −p·log₂(p) − (1−p)·log₂(1−p).\n\nStart at 10.6% ('Are you left-handed?') and drag right to 50% ('Are you older than 31?'). Hearing Yes to left-handedness pays a thrilling 3.24 bits, yet 89.4% of the time you hear No (0.16 bits), averaging just 0.49 bits. A dull 50/50 split pays a guaranteed 1.00 full bit every time—the exact math behind binary-search debugging (testing the halfway step of a broken process), medical triage, and great interview questions.",
          quote: "Information is the resolution of uncertainty.",
          quoteAuthor: "Claude E. Shannon (1948)",
          visual: {
            kind: "builtin",
            visualId: "bits-arch",
            description:
              "Interactive Tufte curve of Shannon's binary entropy arch H(p) with live Yes/No bit payoff breakdown.",
            interactive: true,
          },
        },
      ],
      practicalHeuristic: {
        title: "The 50/50 Question Rule",
        rule: "Ask the question whose answer you genuinely cannot predict (nearest a 50/50 split)—and when guarding privacy, withhold high-bit details like full birth dates or rare habits so you stay inside a larger crowd.",
        whenToUse: [
          "Debugging a broken system or recipe (test the middle step first to cut the search space in half each time)",
          "Conducting interviews or research (skip polite questions everyone answers 'yes' to)",
          "Filling out online forms or releasing 'anonymized' team surveys (give birth year instead of exact date, and merge tiny groups)",
        ],
      },
      limitations: [
        "33 bits assumes 33 strictly independent 50/50 splits—real-world traits overlap, so 33 ordinary correlated facts leave many people un-isolated (you often need ~40+).",
        "Being unique inside a dataset is NOT the same as being named: someone still needs a second linked table (like a voter list or public profile) to attach a real identity.",
        "Around 2030, if UN projections cross 8.59 billion people (2³³), isolating every human will officially require a 34th bit!",
      ],
      sparks: [
        "Could a city or database be designed so nobody inside it can ever be singled out?",
        "What is the highest-information first question you could ask a complete stranger?",
        "If four location-and-time stamps single out 95% of people, is 'anonymous mobility data' even possible?",
      ],
      references: [
        {
          text: "Shannon, C. E. (1948). A Mathematical Theory of Communication. Bell System Technical Journal, 27.",
          url: "https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf",
        },
        {
          text: "Sweeney, L. (2002). k-Anonymity: A Model for Protecting Privacy. International Journal of Uncertainty, Fuzziness and Knowledge-Based Systems.",
          url: "https://dataprivacylab.org/dataprivacy/projects/kanonymity/kanonymity.pdf",
        },
        {
          text: "Narayanan, A., & Shmatikov, V. (2008). Robust De-anonymization of Large Sparse Datasets (Netflix Prize).",
          url: "https://arxiv.org/pdf/cs/0610105",
        },
        {
          text: "Laperdrix, P., Bielova, N., Baudry, B., & Avoine, G. (2019). Browser Fingerprinting: A Survey (Table 3 entropy estimates).",
          url: "https://arxiv.org/pdf/1905.01051",
        },
        {
          text: "de Montjoye, Y.-A. et al. (2013). Unique in the Crowd: The Privacy Bounds of Human Mobility. Scientific Reports, 3.",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3607247/",
        },
        {
          text: "Golle, P. (2006). Revisiting the Uniqueness of Simple Demographics in the US Population.",
          url: "https://crypto.stanford.edu/~pgolle/papers/census.pdf",
        },
      ],
    },
    responses: [
      {
        id: "r-bits-1",
        author: "Nadia V.",
        text: "Seeing my own browser's drawing signature and watching the 16-face crown guess give me +0.09 bits while 'Glasses?' gave +1.00 made Shannon entropy click faster than an entire college lecture.",
        citations: [],
        dateCreated: "2027-01-01",
        votes: 27,
      },
    ],
  },
  {
    id: "the-shouting-lesson",
    slug: "the-shouting-lesson-regression-to-the-mean",
    title: "The Shouting Lesson",
    subtitle:
      "Why flight instructors, managers, and city officials become 100% convinced that punishment works and praise backfires—even on pure random numbers.",
    creator: "Symposium Editorial",
    creatorRole: "Psychology & Statistics",
    dateCreated: "2027-01-01",
    complexity: 5,
    discipline: "Psychology & Statistics",
    accentColor: "#F97B5C",
    secondaryColor: "#44CFCB",
    badge: "Curated",
    readMinutes: 5,
    hook: {
      headline:
        "Flight instructors swore that praising a brilliant landing made pilots worse next time, while shouting at a terrible landing made them improve. What they saw was 100% real—yet their conclusion was backwards.",
      quote:
        "We are statistically punished for rewarding others and rewarded for punishing them.",
      promptHint: "Next: flip Praise and Shouting on the exact same 8 landings without moving a single score",
      prediction: {
        question:
          "A city installs EMPTY dummy speed cameras (zero electronics inside) at its 5 highest-crash intersections from last year. Next year, total crashes at those 5 spots will most likely…",
        options: [
          {
            id: "drop-sharply",
            label: "Drop sharply (often 30–50% fewer crashes)",
            isCorrect: true,
            feedback:
              "Exactly! Even with empty boxes, intersections that had an unusually unlucky spike last year almost always drift back toward their normal average next year—a statistical illusion called regression to the mean.",
          },
          {
            id: "stay-same",
            label: "Stay about the same (empty boxes can't change driving)",
            isCorrect: false,
            feedback:
              "Crashes actually drop sharply—even though the boxes are empty! Because you specifically picked last year's extreme worst spikes, ordinary chance pulls them back toward average next year, making fake boxes look like life-savers.",
          },
          {
            id: "rise-higher",
            label: "Rise even higher (those spots are trending worse)",
            isCorrect: false,
            feedback:
              "The opposite happens! Extreme single-year crash spikes usually combine real risk with bad luck; next year's fresh luck rarely repeats the extreme, so crashes plummet even when nothing real changed.",
          },
        ],
      },
      visual: {
        kind: "builtin",
        visualId: "coach-hook",
        description:
          "Animated 8-landing pilot scorecard computing live Praise and Shout follow-up averages purely from random fluctuation around 50.",
      },
    },
    main: {
      intro:
        "In the 1960s, psychologist Daniel Kahneman told Israeli Air Force flight instructors that praise beats punishment. A senior instructor pushed back: every cadet he praised for a brilliant maneuver did worse next time, and every cadet he screamed at did better. Kahneman realized the universe was playing a cruel mathematical trick on human intuition.",
      keyPoints: [
        {
          id: "coach-swap-lab",
          title: "Same Landings, Opposite Words",
          text: "Start on Normal mode in the 8-landing simulator: Praise follows highs (≥65) and averages a steep drop next time; Shouting follows lows (≤35) and averages a huge bounce. Click 'Opposite (Shout ≥65 / Praise ≤35) ★' and the two scorecards literally TRADE numbers while not a single dot moves—then click 'Total Silence' to watch the exact same swings happen with zero words spoken.",
          takeaway:
            "Whenever you only intervene after extreme highs or lows, ordinary bounce-back disguises itself as proof that your intervention worked.",
          visual: {
            kind: "builtin",
            visualId: "coach-swap",
            description:
              "Interactive 8-landing line chart letting you toggle Normal, Opposite Words, and Total Silence while keeping every score frozen.",
            interactive: true,
          },
        },
        {
          id: "coach-luck-lab",
          title: "Skill Stays. Luck Goes Home.",
          text: "Real humans aren't dice—performance blends steady skill with fresh round-to-round luck. Start at 0% Luck (Pure Skill): the Top 20 stay on top with zero slide. Now drag Luck Share up to 50% or 100%. Nobody got lazy or tried harder—their skill never changed—yet the Top 20 fall back and the Bottom 20 climb purely because Round 1's luck doesn't carry over.",
          takeaway:
            "The bigger the role of luck, the faster champions cool off and slumps recover—explaining sophomore slumps and 'magazine-cover jinxes' (athletes cooling off right after a career-best week) without magic.",
          visual: {
            kind: "builtin",
            visualId: "coach-luck",
            description:
              "Interactive 200-player two-round skill-vs-luck simulator showing regression scaling directly with luck share.",
            interactive: true,
          },
        },
        {
          id: "coach-cameras-lab",
          title: "The Five Speed Cameras Trap",
          text: "Run a small town's safety budget: each tile shows last year's crashes at one crossroads. Tap five dangerous-looking spots to install cameras (or click 'Auto-pick worst 5'), let a year pass, and watch crashes plummet. Then click 'Open Camera Boxes'—the boxes were EMPTY, and untouched twin sites in neighboring towns with equally bad prior years dropped just as much!",
          takeaway:
            "Before celebrating a dramatic before-and-after drop at the worst sites, ask: what happened to equally bad sites that got nothing?",
          visual: {
            kind: "builtin",
            visualId: "coach-cameras",
            description:
              "Playable 30-crossroads Poisson crash grid revealing how empty dummy camera boxes appear to slash accidents via regression to the mean.",
            interactive: true,
          },
        },
      ],
      conclusion:
        "We almost always step in when pain, crashes, or slumps hit rock bottom—precisely when ordinary luck is already primed to bounce back. That is why shouting, lucky charms, unproven remedies, and mid-season coach firings all accumulate vivid personal 'proof.'",
    },
    full: {
      sections: [
        {
          id: "galton-both-ways",
          title: "Galton's Proof: Why Regression Works Backwards in Time Too",
          content:
            "In 1886, Francis Galton measured 928 grown children and their parents' average height (scaling women's heights onto one common scale averaging 68.2 inches). Unusually tall parents had tall children—yet closer to 68.2 in. At first glance, that sounds like a mysterious biological force dragging every generation toward average height.\n\nClick 'Children → Parents (Reverse Time! ★)' to shatter that illusion. Start with unusually tall CHILDREN and look up their PARENTS: the parents are closer to 68.2 in too! Since children cannot shrink their parents backwards through time, no physical force is involved. Picking an extreme group on any two imperfectly linked measurements guarantees the paired measurement looks more ordinary—what Galton named regression to the mean.",
          quote:
            "Choose anybody for being extreme, and whatever imperfect measurement you compare them with will look more ordinary.",
          quoteAuthor: "Adapted from Francis Galton's 1886 Height Study",
          visual: {
            kind: "builtin",
            visualId: "coach-galton",
            description:
              "Interactive 1886 Galton height slopegraph switching between Parents->Children and Children->Parents to disprove physical drift.",
            interactive: true,
          },
        },
        {
          id: "fair-control-group",
          title: "The Only Cure: Ask What Happened to the Ones Left Alone",
          content:
            "Can an instructor's experience fool them even when praise TRULY works? Test 600 simulated pilots where praise genuinely adds +7 points and shouting genuinely hurts by −7 points. In 'React to Last Landing' mode, because the worst and best thirds start ~16 points away from average (Start ~34 vs ~66), regression to the mean (~16 pts) swamps the real ±7 effect—so shouted pilots appear to improve (+9) while praised pilots fall (−9)!\n\nFlip to 'Assign Randomly (Control Group ★)': every group starts right near 50, regression cancels out, and the measured bars snap onto the golden True Effect lines. That is why randomized trials showed Camden's celebrated 'hotspotting' program (intensive outreach targeting the city's most frequently hospitalized patients) dropped readmissions 38%—matching the untreated control group—and showed that most of the apparent crash drop at UK urban speed-camera sites was regression, leaving a real ~19% reduction on top.",
          visual: {
            kind: "builtin",
            visualId: "coach-control",
            description:
              "Interactive 600-pilot experiment contrasting biased reactive feedback against randomized assignment with starting averages and adjustable true effect size.",
            interactive: true,
          },
        },
      ],
      practicalHeuristic: {
        title: "The Control-Group Question",
        rule: "After any extreme high or low, expect ordinary next—and before crediting a scolding, remedy, or policy for a turnaround, ask: 'What happened to equally extreme cases that were left alone?'",
        whenToUse: [
          "Managing a team (give specific actionable feedback rather than mistaking bounce-back for proof that harshness works)",
          "Judging health remedies, routines, or productivity hacks started on your worst day",
          "Evaluating dramatic before-and-after metrics after targeting the worst-performing sites, stores, or quarters",
        ],
      },
      limitations: [
        "Regression to the mean does NOT mean interventions never work—UK urban speed cameras still showed an estimated ~19% real drop on top of regression; you simply need a control group to separate the two.",
        "When performance is almost 100% pure skill (like elite chess ratings or sprinting times with low noise), extreme performers barely regress at all.",
        "If an outlier signals a permanent structural shift (e.g., a factory machine actually broke, or a new highway ramp genuinely doubled crashes), waiting for 'ordinary' bounce-back will fail.",
      ],
      sparks: [
        "Do lucky charms work, or do we mostly reach for them right after our worst days?",
        "Why do sophomore albums, rookie-of-the-year follow-ups, and hyped sequels disappoint so predictably?",
        "How could you run a fair self-experiment to test whether your morning routine actually helps?",
      ],
      references: [
        {
          text: "Kahneman, D. (2003). Autobiography in Les Prix Nobel 2002 (Israeli Air Force flight-instructor episode).",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3292229/",
        },
        {
          text: "Galton, F. (1886). Regression Towards Mediocrity in Hereditary Stature. Journal of the Anthropological Institute, 15.",
          url: "https://zenodo.org/record/1449548/files/article.pdf",
        },
        {
          text: "Finkelstein, A. et al. (2020). Health Care Hotspotting: A Randomized, Controlled Trial. New England Journal of Medicine, 382.",
          url: "https://doi.org/10.1056/NEJMsa1906848",
        },
        {
          text: "UK Department for Transport (2005). The National Safety Camera Programme: Four-Year Evaluation Report.",
          url: "https://speedcamerareport.co.uk/wp-content/uploads/2023/11/1f96f-d6a4f-4_year_evaluation.pdf",
        },
        {
          text: "Kluger, A. N., & DeNisi, A. (1996). The Effects of Feedback Interventions on Performance. Psychological Bulletin, 119.",
          url: "https://mrbartonmaths.com/resourcesnew/8.%20Research/Marking%20and%20Feedback/The%20effects%20of%20feedback%20interventions.pdf",
        },
      ],
    },
    responses: [
      {
        id: "r-coach-1",
        author: "Devon R.",
        text: "Placing 5 speed cameras, celebrating a 48% crash drop, and then opening empty dummy boxes hit harder than any stats textbook I've ever read.",
        citations: [],
        dateCreated: "2027-01-01",
        votes: 34,
      },
    ],
  },
];
