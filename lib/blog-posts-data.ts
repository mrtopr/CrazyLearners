import type { BlogPost } from './catalog';

export const BLOG_POSTS_DATA: BlogPost[] = [
  {
    slug: 'how-to-score-90-percent',
    title: 'How to Score 90%+ in JEE & NEET: Proven Strategies from Top Scorers',
    excerpt:
      'Complete data-backed execution guide to reaching 90%+ scores and 99+ percentile in JEE Main and NEET UG: error logs, the 60/30/10 daily split, NCERT mastery, and burnout protection.',
    date: '2026-05-15',
    readTime: '12 min',
    category: 'Study Plans',
    tags: ['90% Marks', 'JEE Strategy', 'NEET Strategy', 'Error Log', 'Toppers Routine'],
    featured: true,
    keyTakeaway:
      'Top 1% ranks in JEE Main and NEET UG come from eliminating preventable -1 negative marks, drilling high-weightage NCERT/PYQ chapters to 85%+ accuracy, and maintaining an Error Log—never from collecting half-finished reference books.',
    sections: [
      {
        heading: '1. Why Do 80% of JEE & NEET Aspirants Plateau Around 65–75%?',
        paragraphs: [
          'Most Class 11, Class 12, and dropper aspirants do not fail due to lack of hours—they plateau because they repeatedly solve fresh questions on strong chapters while leaving conceptual leaks undiagnosed. Every wrong question in a mock test represents a hidden leak in concept, formula recall, unit conversion, or question misreading.',
          'Fixing one recurring mistake type raises your score faster than finishing an entire new textbook. Instead of jumping directly to the next practice sheet after a mock, treat post-test dissection as non-negotiable study work.'
        ],
        table: {
          caption: 'Diagnostic Error Classification & Weekly Fix Matrix',
          headers: ['Error Type', 'Typical Exam Share', 'Root Cause', 'Weekly Fix Protocol'],
          rows: [
            ['Concept Gap', '~35%', 'Weak NCERT/theory grasp', 'Re-read NCERT section + solve 15 basic examples'],
            ['Formula / Value Slip', '~25%', 'Passive reading without recall', 'Write 1-page formula sheet from blank memory'],
            ['Calculation / Unit Error', '~25%', 'Rushing under clock pressure', 'Mandatory 3-second unit & sign verification'],
            ['Misread Question Trap', '~15%', 'Skipped NOT / INCORRECT / SI keyword', 'Underline negative & unit qualifiers while reading'],
          ],
        },
      },
      {
        heading: '2. What Is the 60 / 30 / 10 Study Split Used by Top Rankers?',
        paragraphs: [
          'Passive reading creates an illusion of familiarity that collapses in NTA Computer-Based Tests. Replace passive note scrolling with the 60 / 30 / 10 active learning ratio across every 3-hour self-study block.',
          'Spend 60% of your block solving timed mixed problems without peaking at solutions, 30% rewriting NCERT definitions, Physics derivations, or Organic mechanisms from memory, and 10% logging missed concepts for spaced re-attempts 7 days later.'
        ],
        bullets: [
          'Never move to an advanced Olympiad or coaching sheet until NCERT examples and the last 6 years of PYQs hit 85%+ accuracy.',
          'Practice timed 25-question sprints in the CrazyLearners CBT Simulator to condition reading speed and decision triage.',
          'Track weak vs completed syllabus chapters inside your Study Planner so revision never relies on mood.',
        ],
      },
      {
        heading: '3. Subject-Wise Accuracy Benchmarks for 99+ Percentile & 650+ NEET Score',
        paragraphs: [
          'Reaching 200+ out of 300 in JEE Main or 650+ out of 720 in NEET UG does not require attempting 100% of the paper blindly. It requires ultra-high accuracy (88–94%) on predictable scoring pockets before touching time-consuming outliers.',
        ],
        table: {
          caption: 'Target Score Architecture Across Major Tracks',
          headers: ['Exam Track', 'Target Total', 'Key Anchor Subjects', 'Safe Accuracy Goal'],
          rows: [
            ['JEE Main (99+ %ile)', '205–225 / 300', 'Chemistry (75+) & Physics (80+)', '>= 88% overall accuracy'],
            ['NEET UG (Top Govt Seat)', '650–680 / 720', 'Biology (340+) & Chemistry (165+)', '>= 92% overall accuracy'],
            ['CBSE Class 12 Boards', '95%+ Aggregate', 'NCERT Back Exercises + Derivations', 'Clean stepwise presentation'],
          ],
        },
      },
      {
        heading: '4. Protecting Sleep, Focus Stamina & Avoiding Mid-Year Burnout',
        paragraphs: [
          'Consistent 7-hour focused study days across 10 months outperform unstable 14-hour cramming weeks that collapse into exhaustion before January or May. Protect 7 hours of sleep nightly so memory consolidation during REM/deep sleep locks NCERT lines and integration identities.',
          'Schedule one half-day rest block every fortnight completely off exam pressure to reset cognitive clarity.'
        ],
      },
    ],
    faqs: [
      {
        question: 'Can an average student score 90%+ in JEE Main or NEET UG from Class 11 or 12?',
        answer: 'Yes. Selecting one standard source per subject, building an Error Log after every mock test, and mastering high-weightage NCERT and PYQ chapters consistently lifts mid-tier scores above the 95–99 percentile bracket.',
      },
      {
        question: 'How many mock tests should I take before the final exam?',
        answer: 'Aim for at least 20–25 full-length 3-hour mocks in the final 10 weeks—roughly 2 to 3 tests per week—spending equal time analyzing mistakes as taking the test.',
      },
      {
        question: 'Should I focus more on speed or accuracy first?',
        answer: 'Always lock accuracy above 85% first. Trying to rush questions with poor conceptual clarity amplifies -1 negative marks and destroys net score.',
      },
    ],
  },

  {
    slug: 'study-time-daily-routine',
    title: 'How Many Hours to Study for JEE & NEET? Realistic Daily Routine & Timetable',
    excerpt:
      'Complete breakdown of optimal self-study hours, school-going vs dropper timetables, circadian block scheduling, and retention tactics for Class 11, 12 & repeater aspirants.',
    date: '2026-05-14',
    readTime: '10 min',
    category: 'Study Plans',
    tags: ['Time Management', 'Daily Routine', 'Timetable', 'School + JEE', 'Dropper Plan'],
    featured: true,
    keyTakeaway:
      '6 to 8 deep, distraction-free self-study hours (or 4.5–5.5 hours alongside regular school) beats unfocused 12-hour desk sitting when scheduled into three 90-minute subject blocks.',
    sections: [
      {
        heading: '1. Effective Focus Hours vs. Raw Desk Hours',
        paragraphs: [
          'Students frequently claim 12-hour study days that include phone notifications, slow lecture note copying, and unstructured breaks—resulting in only 4 hours of true cognitive output. Track focused 90-minute sprints rather than wall-clock time at a desk.',
        ],
        table: {
          caption: 'Recommended Daily Self-Study Target by Student Profile',
          headers: ['Profile', 'Weekday Self-Study', 'Weekend Target', 'Primary Focus Split'],
          rows: [
            ['Class 9–10 Foundation', '2.5 – 3.5 hrs', '4.5 hrs', 'NCERT Science/Maths + Exemplar'],
            ['Class 11–12 (With School)', '4.5 – 5.5 hrs', '8 – 9 hrs', '50% Numericals, 30% Revision, 20% PYQs'],
            ['Dropper / Full-Time Prep', '7.5 – 9.0 hrs', '9 – 10 hrs', '60% CBT/PYQs, 30% Notes, 10% Error Log'],
          ],
        },
      },
      {
        heading: '2. Sample 3-Block Daily Architecture Aligned With Peak Brain Energy',
        paragraphs: [
          'Schedule high-friction problem solving (Physics mechanics, Calculus, Physical Chemistry numericals) during morning or high-alertness hours. Shift NCERT memorization (Biology line reading, Inorganic trends, Organic named reactions) to late afternoon or evening slots.',
        ],
        bullets: [
          'Block 1 (Morning, 06:15 – 08:45): Heavy Numericals — 40 timed Physics or Calculus problems before school or breakfast.',
          'Block 2 (Afternoon, 15:00 – 17:30): Lecture consolidation + NCERT worked examples while notes are still fresh.',
          'Block 3 (Night, 19:30 – 22:00): NCERT line-by-line review + 30 mixed PYQs + 20-minute next-day task setup.',
        ],
      },
      {
        heading: '3. Sunday Consolidation Ritual (Preventing Backlogs)',
        paragraphs: [
          'Reserve every Sunday morning for a timed cumulative mock or 90-minute chapter revision covering everything learned Monday through Saturday. Never introduce brand-new syllabus topics on Sunday evening—clear weak errors first.'
        ],
      },
    ],
    faqs: [
      {
        question: 'Is 6 hours of self-study enough to crack JEE Main or NEET?',
        answer: 'Yes—6 consistent hours of pure active problem solving and NCERT recall outside coaching/school over 12–18 months is comfortably sufficient for top ranks.',
      },
      {
        question: 'Morning vs night study: which is better for JEE/NEET?',
        answer: 'Gradually align your highest concentration window with 9:00 AM–12:00 PM and 2:00 PM–5:00 PM at least 2 months before exam day, since NTA conducts JEE and NEET during daytime slots.',
      },
      {
        question: 'How do school-going Class 12 students manage boards and entrance prep together?',
        answer: 'Use NCERT as the shared backbone: reading Class 12 NCERT line-by-line and solving back exercises simultaneously prepares Board long answers and JEE Main/NEET theory questions.',
      },
    ],
  },

  {
    slug: 'stream-selection-guide',
    title: 'JEE vs NEET vs Both (PCMB): How to Choose Your Stream After Class 10',
    excerpt:
      'Detailed comparison of PCM, PCB, and PCMB workloads, JEE vs NEET question psychology, career tracks (IIT/NIT/IIIT/AIIMS/IISER), and practical decision criteria.',
    date: '2026-05-13',
    readTime: '9 min',
    category: 'Study Plans',
    tags: ['Stream Selection', 'Career Guide', 'Class 11', 'PCM vs PCB', 'PCMB'],
    featured: false,
    keyTakeaway:
      'Choose PCMB only if you are keeping IISER/research open or genuinely undecided; trying to prepare simultaneously for top ranks in both JEE and NEET dilutes the deep specialization each exam demands.',
    sections: [
      {
        heading: '1. How JEE and NEET Differ in Exam Thinking Style',
        paragraphs: [
          'Although Physics and Chemistry overlap across Class 11–12 NCERT, Mathematics and Biology test completely opposite cognitive habits. JEE expects multi-concept mathematical derivation, spatial geometry, and solving unfamiliar twists with fewer questions per minute.',
          'NEET UG tests rapid recall precision across 180–200 questions in ~180–200 minutes—rewarding near-perfect memory of NCERT Biology phrasing, physiological constants, and direct Physics/Chemistry execution without hesitation.'
        ],
        table: {
          caption: 'Side-by-Side Comparison: PCM (JEE) vs PCB (NEET) vs PCMB',
          headers: ['Parameter', 'PCM (Engineering / Tech)', 'PCB (Medical / Life Sci)', 'PCMB (Dual / Research)'],
          rows: [
            ['Primary Exams', 'JEE Main, JEE Adv, BITSAT, CET', 'NEET UG, AIIMS, JIPMER seats', 'IISER IAT, NEST, JEE/NEET'],
            ['Core Daily Skill', 'Multi-step Math modeling', 'Precision NCERT recall & speed', 'High workload balance'],
            ['Syllabus Volume', 'Moderate-High (deep problem depth)', 'Very High Biology volume', 'Maximum (~40% heavier load)'],
            ['Best Suited For', 'Enjoys puzzles, coding, Physics', 'Enjoys Biology, healthcare, Anatomy', 'Research / unsure in early Cl 11'],
          ],
        },
      },
      {
        heading: '2. When Taking PCMB Makes Strategic Sense',
        paragraphs: [
          'Taking PCMB keeps doors open for IISER, NISER, Biotechnology, Computational Biology, and NDA/Technical entries while giving buffer time in Class 11. However, lock one primary entrance goal by November of Class 11 so Class 12 prep remains razor sharp.'
        ],
      },
    ],
    faqs: [
      {
        question: 'Can a PCMB student appear in both JEE Main and NEET UG?',
        answer: 'Yes. Legally any Class 12 student with Physics, Chemistry, Biology, and Mathematics can write both JEE Main and NEET UG, though choosing one primary target prevents burnout.',
      },
      {
        question: 'Is Class 11 Maths very hard if I scored average in Class 10?',
        answer: 'The jump from Class 10 to Class 11 Trigonometry, Sequences, and Calculus feels steep only for the first 60 days. Mastering basic algebra and graphs bridges the gap quickly.',
      },
    ],
  },

  {
    slug: 'best-books-jee-neet',
    title: 'Best Books for JEE & NEET 2027: Subject-Wise Tier List (NCERT to Advanced)',
    excerpt:
      'Zero-fluff, ranked booklist for Class 11–12 Physics, Chemistry, Mathematics, and Biology—showing exactly what to finish first before touching extra coaching modules.',
    date: '2026-05-12',
    readTime: '10 min',
    category: 'Resources',
    tags: ['Best Books', 'HC Verma', 'NCERT', 'MS Chouhan', 'NEET Books'],
    featured: false,
    keyTakeaway:
      'Completing NCERT + one standard concept book + 15-year PYQs twice outperforms owning five dusty coaching modules every single time.',
    sections: [
      {
        heading: '1. Complete Subject-Wise Ranked Booklist (2027 Cycle)',
        paragraphs: [
          'The biggest trap for new Class 11 students is buying three authors for the same subject in week one. Follow a strict two-tier ladder: finish Tier 1 (Mandatory Foundation) before opening Tier 2 (Rank Booster).'
        ],
        table: {
          caption: 'Tier-1 Mandatory vs Tier-2 Rank Booster Books',
          headers: ['Subject', 'Tier 1 (Do 100% First)', 'Tier 2 (JEE Adv / Top 500)', 'Role in Exam'],
          rows: [
            ['Physics (JEE/NEET)', 'NCERT + H.C. Verma Vol 1 & 2', 'Physics Galaxy / I.E. Irodov (selected)', 'Mechanics, Optics & Electrodynamics intuition'],
            ['Physical Chem', 'NCERT + NCERT Exemplar', 'Narendra Avasthi (Level 1 & 2)', 'Stoichiometry, Thermo & Electrochem numericals'],
            ['Organic Chem', 'NCERT + Class Notes', 'M.S. Chouhan (Elementary / JEE)', 'Reaction mechanisms & stereochemistry'],
            ['Inorganic Chem', 'NCERT Line-by-Line (Solo Bible)', 'V.K. Jaiswal (selected PYQ drills)', 'Trends, p/d-block, Coordination complexes'],
            ['Mathematics (JEE)', 'NCERT + Coaching Sheet / Cengage', 'Sameer Bansal (Calc) / Black Book', 'Calculus, Vectors 3D & Conic speed'],
            ['Biology (NEET)', 'NCERT Class 11 & 12 (Word-for-word)', 'MTG NCERT at your Fingertips', 'Covers 95%+ direct NEET Biology questions'],
          ],
        },
      },
      {
        heading: '2. How to Use NCERT Without Getting Bored',
        paragraphs: [
          'Read NCERT with a pencil and blank margin questions—not passive highlighters. Convert every NCERT paragraph, blue summary box, and figure caption into a fill-in-the-blank flash question inside your Study Desk or Doubt Solver.'
        ],
      },
    ],
    faqs: [
      {
        question: 'Is H.C. Verma good enough for NEET Physics too?',
        answer: 'H.C. Verma solved examples and Objective I/II exercises build tremendous conceptual clarity for NEET, even though you can skip the most calculus-heavy late exercise problems.',
      },
      {
        question: 'Do I need reference books for Inorganic Chemistry in JEE/NEET?',
        answer: 'No bulky theory book is needed for Inorganic Chemistry—NCERT tables, reactions, and exceptions paired with 15-year PYQs cover nearly the entire exam scope.',
      },
    ],
  },

  {
    slug: 'jee-roadmap',
    title: 'JEE Preparation Roadmap 2026–2027: Complete Phase-by-Phase Blueprint',
    excerpt:
      'Month-by-month roadmap from Class 11 calculus bridge to JEE Main Session 1 in January, Session 2 in April, and JEE Advanced multi-concept drills.',
    date: '2026-05-11',
    readTime: '11 min',
    category: 'Study Plans',
    tags: ['JEE Roadmap', 'JEE Main 2027', 'JEE Advanced', 'Syllabus Timeline'],
    featured: false,
    keyTakeaway:
      'Finish core Class 11–12 syllabus by mid-November, lock January Session 1 via CBT mock testing in December, then pivot into multi-concept JEE Advanced sets.',
    sections: [
      {
        heading: 'Phase 1 (Apr – Jul): Mathematical Bridge & Mechanics Foundation',
        paragraphs: [
          'Spend your first 21 days locking Vectors, Basic Calculus (dx, integral), Logarithms, and Trigonometric identities before accelerating into Kinematics and Rotational Motion. Weak Class 11 basics cause 70% of Class 12 delays.'
        ],
      },
      {
        heading: 'Phase 2 (Aug – Nov): High-Speed Syllabus Completion + Parallel PYQs',
        paragraphs: [
          'Never wait for full syllabus completion to see NTA JEE Main questions. The exact week you finish Electrostatics, GOC, or Matrices, solve the last 5 years of JEE Main chapter PYQs in a timed 45-minute window.'
        ],
      },
      {
        heading: 'Phase 3 (Dec – Jan & Feb – May): CBT Simulation & Advanced Synthesis',
        paragraphs: [
          'Take 3 full-length 180-minute CBT mocks per week matching real NTA 9 AM / 3 PM slots. Immediately after Session 1, allocate 65% of practice hours to JEE Advanced multi-correct, matrix match, and integer synthesis problems.'
        ],
        table: {
          caption: '4-Phase JEE 2027 Execution Calendar',
          headers: ['Phase', 'Core Milestone', 'Weekly Mock Frequency', 'Primary Yardstick'],
          rows: [
            ['Bridge (Months 1–2)', 'Vectors, Calculus, Mole, Quadratics', '1 Part-Test / 2 wks', 'Zero conceptual gaps'],
            ['Core Build (Months 3–8)', 'Finish Cl 11 + Cl 12 syllabus by Nov', '1 Cumulative / wk', '80% chapter PYQ accuracy'],
            ['Main Sprint (Dec–Jan)', 'Revision sheets + 2021–24 Shift CBT', '3 Full Mocks / wk', '200+ score target'],
            ['Adv Sprint (Feb–May)', 'Mixed multi-concept problems + P1/P2', '2 Twin-Paper Days / mo', '6-hour exam stamina'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'When should Class 12 JEE aspirants finish their syllabus?',
        answer: 'Target November 15–30 so December and early January stay dedicated exclusively to full-syllabus revision and NTA CBT shift papers.',
      },
      {
        question: 'Should I target JEE Main Session 1 (January) seriously?',
        answer: 'Yes. Session 1 typically requires slightly lower marks per percentile than April because many students are still wrapping up boards; locking 99+ percentile in January frees 3 full months for JEE Advanced.',
      },
    ],
  },

  {
    slug: 'neet-roadmap',
    title: 'NEET UG Preparation Roadmap 2026–2027: Locking 650+ With NCERT Precision',
    excerpt:
      'Strategic NEET UG roadmap balancing 360-mark Biology mastery, NCERT Chemistry speed, and formula-solid Physics—with full OMR and time-split benchmarks.',
    date: '2026-05-10',
    readTime: '11 min',
    category: 'NEET',
    tags: ['NEET Roadmap', 'NEET 2027', 'NCERT Biology', '650+ Strategy'],
    featured: false,
    keyTakeaway:
      'Biology equals 50% of NEET UG (360/720 marks): lock 335+ in Biology via 6–8 active NCERT cycles first, then stabilize Chemistry (160+) and Physics (155+) with daily formula drills.',
    sections: [
      {
        heading: '1. Optimal NEET Question Order & Time Allocation (180 Minutes)',
        paragraphs: [
          'Running out of time in Physics happens when students let tricky Botany assertion-reason questions eat 70+ minutes early. Drill a strict exam-hall clock protocol during every full test.'
        ],
        table: {
          caption: 'Top-Scorer NEET Exam Hall Time & Score Budget',
          headers: ['Section', 'Target Time', 'Target Questions Correct', 'Target Marks'],
          rows: [
            ['Biology (Botany + Zoology)', '45 – 50 mins', '85–88 / 90', '335 – 350 / 360'],
            ['Chemistry (Org/Inorg/Phys)', '45 – 50 mins', '41–43 / 45', '160 – 170 / 180'],
            ['Physics (45 Numericals/Theory)', '60 – 65 mins', '38–41 / 45', '150 – 165 / 180'],
            ['OMR + Re-check Buffer', '15 mins', 'Prevent shift errors', 'Total: 645 – 685 / 720'],
          ],
        },
      },
      {
        heading: '2. Turning NCERT Diagrams, Scientists & Bold Terms Into Easy +4 Marks',
        paragraphs: [
          'NTA frequently asks assertion-reason, match-the-column, and incorrect-statement items directly from small NCERT labels—such as ECG wave meanings, EcoRI restriction sites, mineral deficiency symptoms, and ecological pyramids.'
        ],
      },
    ],
    faqs: [
      {
        question: 'How many times should I revise NCERT Biology for NEET UG?',
        answer: 'Toppers typically complete 6 to 8 structured NCERT revisions using active-recall statement tests rather than passive highlighting.',
      },
      {
        question: 'Is NEET Physics getting tougher or more formula-based?',
        answer: 'Recent NTA NEET Physics tests clean NCERT concept understanding and direct formula execution without calculus overload, making 150+ highly achievable through chapter formula sheets and PYQs.',
      },
    ],
  },

  {
    slug: 'jee-main-chapter-wise-weightage-physics-2025',
    title: 'JEE Main Chapter-Wise Weightage for Physics (2020–2025 PYQ Analysis)',
    excerpt:
      'Complete data-backed Physics chapter weightage table for JEE Main shifts—showing exact high-ROI chapters that deliver 55%+ of total Physics marks.',
    date: '2026-05-09',
    readTime: '9 min',
    category: 'JEE Main',
    tags: ['Physics Weightage', 'JEE Main Physics', 'PYQ Analysis', 'High Yield'],
    featured: false,
    keyTakeaway:
      'Modern Physics, Current Electricity, Electrostatics & Capacitors, Optics, and Thermodynamics together contribute ~55% of all JEE Main Physics questions.',
    sections: [
      {
        heading: '1. Complete JEE Main Physics Chapter-Wise Weightage Table',
        paragraphs: [
          'Instead of spending equal weeks on low-yield chapters, allocate revision energy proportionally to shift-frequency data across recent NTA papers.'
        ],
        table: {
          caption: 'Multi-Year JEE Main Physics Weightage Breakdown',
          headers: ['Unit / Chapter Group', 'Avg Qs per Shift', 'Approx. Marks Share', 'Difficulty Profile'],
          rows: [
            ['Modern Physics, Atoms & Semiconductors', '3 – 4 Qs', '~14%', 'High-scoring & direct formula'],
            ['Current Electricity & Circuits', '2 – 3 Qs', '~10%', 'Kirchhoff, Meter Bridge, Power'],
            ['Electrostatics & Capacitance', '2 – 3 Qs', '~10%', 'Gauss Law & RC dielectric loops'],
            ['Ray Optics & Wave Optics (YDSE)', '2 – 3 Qs', '~9%', 'Sign conventions & fringe width'],
            ['Thermodynamics & Kinetic Theory', '2 Qs', '~8%', 'First law, Carnot, v_rms ratios'],
            ['Rotational Motion & Gravitation', '2 – 3 Qs', '~9%', 'MOI, angular momentum, satellites'],
            ['Magnetism, EMI & Alternating Current', '2 – 3 Qs', '~9%', 'Biot-Savart, Lenz law, LCR resonance'],
          ],
        },
      },
      {
        heading: '2. Fast-Win Chapters for 65+ Marks in 30 Days',
        paragraphs: [
          'If you need rapid score improvement, lock Modern Physics, Semiconductors & Logic Gates, Units & Errors, Current Electricity, Gravitation, and KTG first—every single one rewards concise formula recall with minimal calculus tricks.'
        ],
      },
    ],
    faqs: [
      {
        question: 'Which Physics chapter has the highest ROI in JEE Main?',
        answer: 'Modern Physics (Photoelectric effect, Bohr model, de Broglie, Nuclear binding energy) consistently delivers 2–4 clean questions per shift with the shortest syllabus footprint.',
      },
      {
        question: 'Can I skip Rotational Motion completely for JEE Main?',
        answer: 'Do not skip it completely—learn standard Moment of Inertia formulas, Parallel/Perpendicular axis theorems, and basic rolling acceleration, which cover 70% of JEE Main Rotational questions.',
      },
    ],
  },

  {
    slug: 'ncert-books-enough-for-neet-2026',
    title: 'Are NCERT Books Enough for NEET UG? Data-Backed Subject Verdict',
    excerpt:
      'Detailed subject-by-subject breakdown of how many NEET UG questions trace verbatim to NCERT lines vs where MCQ numerical drills are mandatory.',
    date: '2026-05-08',
    readTime: '8 min',
    category: 'NEET',
    tags: ['NCERT for NEET', 'NEET Books', 'Biology NCERT', 'NCERT Exemplar'],
    featured: false,
    keyTakeaway:
      'NCERT covers ~95–98% of NEET Biology and Inorganic/Organic Chemistry concepts verbatim, while Physics and Physical Chemistry require pairing NCERT with 45+ timed MCQs per chapter.',
    sections: [
      {
        heading: '1. Subject-by-Subject NCERT Coverage Reality Check',
        paragraphs: [
          'Every year students debate whether coaching modules are mandatory for NEET UG. Analyzing recent NTA NEET papers gives a crystal-clear answer based on subject type rather than guesswork.'
        ],
        table: {
          caption: 'How Sufficient Is NCERT Across Each NEET Subject?',
          headers: ['NEET Section', 'Direct NCERT Match', 'Is NCERT Alone Enough?', 'What to Add Beside NCERT'],
          rows: [
            ['Botany & Zoology', '95 – 98%', 'Almost yes (for theory)', 'Statement/Assertion-Reason MCQ bank + Exemplar'],
            ['Inorganic Chemistry', '95%+', 'Yes', '15-year NTA PYQs + exception flashcards'],
            ['Organic Chemistry', '88 – 92%', 'Theory yes', 'Multi-step conversion drills & named reactions'],
            ['Physical Chemistry', '70 – 75%', 'Needs MCQ volume', '60–80 numericals per chapter + formula cards'],
            ['Physics', '65 – 75%', 'Needs speed drills', 'H.C. Verma examples + 100 timed MCQs/chapter'],
          ],
        },
      },
      {
        heading: '2. Why Many Students Still Miss "NCERT-Only" Questions',
        paragraphs: [
          'Reading NCERT passively makes students gloss over words like "usually", "exclusively", "all", and "except". Practicing NCERT Exemplar unit PDFs and statement-based CBT tests trains your eye to spot deliberate NTA single-word twists.'
        ],
      },
    ],
    faqs: [
      {
        question: 'Can I score 340+ in NEET Biology using only NCERT textbooks?',
        answer: 'Yes—if you master every NCERT Class 11 & 12 Biology paragraph, summary, diagram label, and scientist table alongside statement-type PYQs.',
      },
      {
        question: 'Should NEET aspirants solve NCERT Back Exercises and In-Text questions?',
        answer: 'Yes, especially in Physics and Physical Chemistry, because NTA frequently modifies numerical data directly from NCERT in-text examples.',
      },
    ],
  },

  {
    slug: 'how-to-crack-jee-main-in-3-months',
    title: 'How to Crack JEE Main in 3 Months: Realistic 90-Day Sprint Blueprint',
    excerpt:
      'Week-by-week 90-day rescue plan using the 80/20 chapter rule, 5-year shift PYQs, and alternate-day CBT mock testing for strong percentile gains.',
    date: '2026-05-05',
    readTime: '10 min',
    category: 'JEE Main',
    tags: ['90 Day Plan', 'JEE Main Crash Plan', 'Revision Strategy', 'CBT Mocks'],
    featured: false,
    keyTakeaway:
      'In a 90-day sprint, ruthlessly prioritize the top 15 chapters per subject (70%+ of total marks) plus last 5 years of JEE Main shifts instead of chasing full-depth coverage of low-weightage chapters.',
    sections: [
      {
        heading: '1. The 3-Phase 90-Day Calendar (Days 1–45, 46–75, 76–90)',
        paragraphs: [
          'Trying to watch 1,200 hours of full-length lectures with 90 days left guarantees failure. Switch immediately to concise theory notes + active PYQ solving.'
        ],
        table: {
          caption: '90-Day High-ROI Execution Schedule',
          headers: ['Window', 'Primary Objective', 'Daily Practice Volume', 'Mock Cadence'],
          rows: [
            ['Days 1–45', 'High-weightage 15 chapters/subject', '75–90 PYQs/day + 1-page notes', '1 Full CBT every Sunday'],
            ['Days 46–75', 'Moderate chapters + weak error repair', '100 mixed MCQs/day', '2 Full CBTs per week'],
            ['Days 76–90', 'Pure speed, accuracy & shift calibration', 'Formula sheet sweep + Error Log', '3–4 Full Shift CBTs/week'],
          ],
        },
      },
      {
        heading: '2. High-ROI Topic Selection Across Physics, Chemistry & Maths',
        paragraphs: [
          'Lock Chemistry first (GOC, Chemical Bonding, Coordination, Electrochemistry, Biomolecules, Thermodynamics), then formula-direct Physics (Modern, Current, Electrostatics, Optics, KTG), and high-repeat Maths (Vectors & 3D, Matrices, Definite Integration, Sequences, Binomial).'
        ],
      },
    ],
    faqs: [
      {
        question: 'What percentile can I realistically reach in 3 months of focused JEE Main prep?',
        answer: 'Students starting with basic board readiness can jump from ~75–85 percentile to 96–99 percentile in 90 days by strictly locking high-weightage chapters and avoiding negative marking.',
      },
      {
        question: 'Should I take 2024 JEE Main shift papers as full mocks in the last month?',
        answer: 'Yes. Using actual 2023–2024 shift papers in NTA CBT mode exposes you to authentic difficulty variation and numerical integer patterns.',
      },
    ],
  },

  {
    slug: 'neet-biology-high-weightage-chapters-2026',
    title: 'NEET Biology High-Weightage Chapters & Unit Analysis (Botany + Zoology)',
    excerpt:
      'Genetics, Biotechnology, Human Physiology, Cell Biology, and Ecology drive over 65% of NEET Biology—see exact question distribution and revision order.',
    date: '2026-05-03',
    readTime: '8 min',
    category: 'NEET',
    tags: ['NEET Biology', 'Genetics', 'Biotechnology', 'Human Physiology', 'Weightage'],
    featured: false,
    keyTakeaway:
      'Genetics & Evolution, Biotechnology, Cell Cycle/Unit of Life, and Human Physiology deliver 45+ direct questions in NEET Biology—master these chapters first for 330+.',
    sections: [
      {
        heading: '1. Complete NEET Biology Unit-Wise Weightage Distribution',
        paragraphs: [
          'Knowing which units carry the highest question density lets you sequence revisions strategically instead of spending weeks disproportionately on minor taxonomy lists.'
        ],
        table: {
          caption: 'Approximate NEET UG Biology Question Split (Out of 90–100 Questions)',
          headers: ['Biology Unit', 'Typical Question Count', 'Core NCERT Anchors'],
          rows: [
            ['Genetics & Evolution', '14 – 18 Qs', 'Mendelian ratios, Lac Operon, DNA pitch/packaging, Hardy-Weinberg'],
            ['Human Physiology', '13 – 16 Qs', 'Cardiac cycle, ECG waves, Nephron counter-current, Neural synapse'],
            ['Biotechnology & Applications', '8 – 11 Qs', 'EcoRI palindrome, pBR322 selection, PCR steps, Bt toxin, RNAi'],
            ['Cell Structure & Division', '8 – 10 Qs', 'Prophase I substages, non-membrane organelles, Biomolecule graphs'],
            ['Ecology & Environment', '8 – 10 Qs', 'Population interactions (+,0,-), Biodiversity hotspots, Pyramids'],
            ['Plant Physiology & Reproduction', '12 – 15 Qs', 'C3 vs C4 pathway, Glycolysis/ETS, Embryo sac 7-celled 8-nucleate'],
          ],
        },
      },
      {
        heading: '2. Active Recall Method for NCERT Biology Diagrams',
        paragraphs: [
          'Photocopy or cover labels of key NCERT diagrams—pBR322 cloning vector, nephron tubules, sarcomere bands, and lac operon—and label them cleanly from memory every two weeks.'
        ],
      },
    ],
    faqs: [
      {
        question: 'Which single chapter has the maximum weightage in NEET Biology?',
        answer: 'Molecular Basis of Inheritance and Biotechnology: Principles & Processes consistently contribute the highest question yield per page of NCERT text.',
      },
      {
        question: 'Are Class 11 or Class 12 Biology chapters heavier in NEET?',
        answer: 'Both classes stay closely balanced (roughly 48–52% split), though Class 12 Genetics, Biotech, Reproduction, and Ecology are exceptionally crisp and scoring.',
      },
    ],
  },

  {
    slug: 'best-free-jee-neet-resources-2025',
    title: 'Complete Directory of 100% Free JEE, NEET & Class 9–12 Study Resources',
    excerpt:
      'Zero-cost curated directory of official NCERT chapter PDFs, NTA PYQ archives, CBSE SQPs, YouTube full-syllabus playlists, and CBT mock simulators.',
    date: '2026-04-28',
    readTime: '9 min',
    category: 'Resources',
    tags: ['Free Study Material', 'NCERT PDF', 'Free JEE Prep', 'Open Educational Resources'],
    featured: false,
    keyTakeaway:
      'You do not need expensive subscriptions to prepare effectively: combining official NCERT PDFs, NIOS & OpenStax textbooks, NTA Past Papers, curated YouTube playlists, and CrazyLearners CBT mode covers 100% of the syllabus free.',
    sections: [
      {
        heading: '1. Complete Zero-Cost Preparation Stack',
        paragraphs: [
          'Every resource below is legal, open-access, and built directly into the CrazyLearners study workspace so students do not waste hours hunting broken links or pop-up sites.'
        ],
        table: {
          caption: '100% Free Resource Mapping by Preparation Need',
          headers: ['Study Need', 'Free Primary Source', 'Where Inside CrazyLearners'],
          rows: [
            ['Core Textbooks (Cl 9–12)', 'Official NCERT PDFs (ncert.nic.in)', 'NCERT Hub → Chapter Reader'],
            ['Exemplar & Merged Volumes', 'gadepall/ncert-exemplar & avallark mirrors', 'NCERT Hub → Exemplars / Merged'],
            ['Open Reference Textbooks', 'NIOS Senior Sec & OpenStax (CC-BY 4.0)', 'Library → Open-Access Books'],
            ['Video Lectures', 'Physics Galaxy, Mohit Tyagi, PW, Biomentors', 'YouTube Educators Hub'],
            ['NTA CBT Simulation & PYQs', 'CrazyLearners CBT + NTA Downloads Archive', 'CBT Mock & PYQ Bank'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'Can I crack JEE Main or NEET without paid coaching?',
        answer: 'Yes. Thousands of qualifiers study independently using free full-course YouTube playlists, official NCERT/Exemplar PDFs, and strict timed PYQ CBT practice.',
      },
      {
        question: 'Are NCERT chapter PDFs on CrazyLearners official?',
        answer: 'Yes—every official textbook reader link streams directly from ncert.nic.in chapter PDFs and links back to the official NCERT portal.',
      },
    ],
  },

  {
    slug: 'jee-advanced-vs-jee-main-difference',
    title: 'JEE Advanced vs JEE Main: Pattern, Difficulty & Preparation Strategy Compared',
    excerpt:
      'Complete breakdown of syllabus differences, multiple-correct partial marking, matrix match strategy, and transitioning smoothly after Session 1.',
    date: '2026-04-22',
    readTime: '8 min',
    category: 'JEE Advanced',
    tags: ['JEE Advanced', 'JEE Main vs Advanced', 'IIT Preparation', 'Marking Scheme'],
    featured: false,
    keyTakeaway:
      'JEE Main rewards breadth and formula speed across 90 questions; JEE Advanced tests multi-concept synthesis, partial-marking precision, and calm elimination across two 3-hour papers.',
    sections: [
      {
        heading: '1. Structural Differences Between JEE Main and JEE Advanced',
        paragraphs: [
          'Students who treat JEE Advanced as merely "harder JEE Main" lose marks to partial-marking traps in multiple-correct MCQs and multi-concept stems combining two or three chapters at once.'
        ],
        table: {
          caption: 'JEE Main vs JEE Advanced Exam Comparison',
          headers: ['Feature', 'JEE Main (NTA)', 'JEE Advanced (IIT)'],
          rows: [
            ['Duration & Papers', 'Single 3-hour CBT paper', 'Paper 1 (3 hr) + Paper 2 (3 hr) mandatory'],
            ['Total Marks', 'Fixed 300 Marks', 'Dynamic (typically 360 marks across P1+P2)'],
            ['Question Formats', 'Single Choice MCQ + Numerical Integer', 'Single, Multiple-Correct, Matrix, Paragraph, Decimal'],
            ['Speed vs Depth', 'High speed, standard NCERT/PYQ twists', 'Deep derivation & multi-chapter blending'],
          ],
        },
      },
      {
        heading: '2. Partial Marking Rules in One-or-More-Than-One Correct MCQs',
        paragraphs: [
          'In JEE Advanced multiple-correct questions, choosing even one wrong option triggers -2 negative marking, whereas marking 2 out of 3 correct options safely earns +2 partial marks. Never gamble blindly on uncertain options in multi-correct sections.'
        ],
      },
    ],
    faqs: [
      {
        question: 'How much time is needed after JEE Main January to prepare for JEE Advanced?',
        answer: 'Roughly 4 full months (February to May) are available if you lock your qualifying percentile in Session 1.',
      },
      {
        question: 'Does JEE Advanced ask rote Chemistry questions outside NCERT?',
        answer: 'While Advanced goes deeper into mechanisms and derivations, NCERT Inorganic Chemistry and core Physical equations remain essential baseline knowledge.',
      },
    ],
  },

  {
    slug: 'neet-ug-application-form-2026-guide',
    title: 'NEET UG Application Form Checklist: Documents, Photos & Avoiding Rejections',
    excerpt:
      'Step-by-step NTA NEET UG registration guide covering Aadhaar name matching, white-background photo specs, OBC-NCL/EWS certificate rules, and correction checks.',
    date: '2026-04-18',
    readTime: '7 min',
    category: 'NEET',
    tags: ['NEET Application', 'NTA Registration', 'Document Checklist', 'Admit Card'],
    featured: false,
    keyTakeaway:
      'Verify exact letter-by-letter name matching across Class 10 marksheet and Aadhaar, prepare fresh 80% face-visibility white-background photos, and keep valid category certificates ready before portal launch.',
    sections: [
      {
        heading: '1. Pre-Registration Document & Image Specification Checklist',
        paragraphs: [
          'Most NTA correction-window panics come from blurred postcard photos, mismatched date-of-birth formatting, or outdated category certificates. Prepare clean scans in advance using these exact checks.'
        ],
        table: {
          caption: 'Essential NEET UG Registration Upload Specifications',
          headers: ['Document / Scan', 'Required Format & Spec', 'Common Error to Avoid'],
          rows: [
            ['Passport & Postcard Photo', 'JPG, white background, 80% face clear (ears visible)', 'Filtered selfies, dark backgrounds, glasses glare'],
            ['Candidate Signature', 'Black ink on clean white unlined paper (JPG)', 'Signing in capital letters instead of running script'],
            ['Thumb & Finger Impression', 'Left & right hand impressions cleanly scanned', 'Smudged ink overlapping fingers'],
            ['Class 10 Certificate & Aadhaar', 'Name, DOB, Parent spelling identical across both', 'Middle-name mismatch without gazette note'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'Do I need date & name printed on the NEET passport photo?',
        answer: 'Always follow the latest year’s NTA Information Bulletin instructions—typically clear white background without caps/goggles and 80% visible face with optional name/date stamp as notified.',
      },
      {
        question: 'Can I edit mistakes after submitting the NEET form?',
        answer: 'NTA opens a limited one-time Correction Window for select fields, but fee refunds are unavailable and not every field stays editable—double-check everything on preview before final payment.',
      },
    ],
  },

  {
    slug: 'class-11-study-plan-for-jee-neet',
    title: 'Class 11 Study Plan for JEE & NEET 2028: Mastering the Transition Smoothly',
    excerpt:
      'How to survive the steep jump from Class 10 to Class 11 without backlogs—covering the first 60 days bridge, weekly revision rules, and smart chapter pacing.',
    date: '2026-04-12',
    readTime: '10 min',
    category: 'Study Plans',
    tags: ['Class 11', 'JEE 2028', 'NEET 2028', 'Backlog Control', 'Beginners Guide'],
    featured: false,
    keyTakeaway:
      'Every Class 11 aspirant faces an intensity jump in June–July; focus 100% on Vectors, Calculus basics, Mole Concept, and General Organic Chemistry before moving to advanced chapters.',
    sections: [
      {
        heading: '1. Surviving the Class 10 to Class 11 Conceptual Leap',
        paragraphs: [
          'Class 10 Science covers roughly 200 pages of introductory chapters; Class 11 Physics, Chemistry, and Maths/Biology expand nearly 5× in depth and mathematical rigor. Falling from 95% in Class 10 to 55% in your first Class 11 mock test is completely normal—do not panic.',
          'Use those early scores strictly to identify gaps in basic algebra, trigonometry, unit conversions, and mole stoichiometry.'
        ],
      },
      {
        heading: '2. Zero-Backlog Rules for Class 11 Students',
        paragraphs: [
          'Never let missed coaching classes pile past 7 days. If a backlog forms, pause optional side-books and summarize missed topics via concise notes + NCERT worked examples over the weekend so live classes stay synced.'
        ],
        bullets: [
          'Keep a dedicated Formula Notebook from Week 1 rather than waiting until Class 12.',
          'Finish Rotational Motion, Equilibrium, GOC, and Straight Lines/Cell Biology solidly before entering Class 12.',
          'Log every finished chapter inside the CrazyLearners Syllabus Planner.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What if I wasted half of Class 11—can I still crack JEE/NEET?',
        answer: 'Yes. Focus on fixing core Class 11 prerequisite chapters (Vectors, Work-Energy, Equilibrium, GOC, Quadratics, Plant/Human Physiology basics) alongside Class 12 syllabus using weekends.',
      },
      {
        question: 'How many questions should a Class 11 student solve daily?',
        answer: 'Aim for 35–45 quality questions per day across 2 active subjects rather than rushing 150 mechanical easy problems.',
      },
    ],
  },

  {
    slug: 'jee-physics-complete-formula-and-trap-compendium',
    title: 'JEE & NEET Physics Formula & Conceptual Trap Compendium',
    excerpt:
      'Comprehensive cheat sheet of Electrostatics, Gauss Law, Circuits, Ray Optics, Bohr Model, and Thermodynamics equations alongside classic exam traps.',
    date: '2026-12-01',
    readTime: '12 min',
    category: 'JEE Main',
    tags: ['Physics Formulas', 'Gauss Law', 'Modern Physics', 'Optics', 'Physics Traps'],
    featured: true,
    keyTakeaway:
      'Over 40% of JEE Main and NEET Physics errors arise from inverted mirror/lens sign conventions, energy units (eV vs J), and battery-connected vs disconnected capacitor rules.',
    sections: [
      {
        heading: '1. Electrostatics, Gauss Law & Capacitor Sign Rules',
        paragraphs: [
          'Remember electric field inside a hollow uniformly charged conductor is zero everywhere, while electric potential equals surface potential kQ/R throughout the interior.',
          'Always distinguish battery-connected capacitors (constant V, Q scales by K, energy increases) from isolated battery-disconnected capacitors (constant Q, V drops by K, energy decreases).'
        ],
        table: {
          caption: 'High-Frequency Electrostatics & Circuit Reference',
          headers: ['System', 'Governing Formula', 'Classic Exam Trap'],
          rows: [
            ['Infinite Charged Wire', 'E = lambda / (2*pi*epsilon_0*r)', 'Depends as 1/r, NOT 1/r^2'],
            ['Non-Conducting Solid Sphere (r < R)', 'E = kQr / R^3', 'Grows linearly inside, peaks at surface'],
            ['Dielectric Inserted (Isolated Q fixed)', 'C\' = KC, V\' = V/K, U\' = U/K', 'Students wrongly think energy always rises'],
            ['RC Transient Time Constant', 'tau = R_th * C', 'Use Thevenin R_eq across capacitor terminals'],
          ],
        },
      },
      {
        heading: '2. Modern Physics & Optics Fast Shortcuts',
        paragraphs: [
          'Use hc ≈ 1240 eV·nm to convert wavelength straight to electron-volt energy without multiplying 6.626 × 10^-34 × 3 × 10^8 in exam halls, and keep Cartesian optical signs strict (+ along incident light direction).'
        ],
        bullets: [
          'Bohr Orbit Radius: r_n = 0.529 × (n^2 / Z) Angstrom; Energy E_n = -13.6 × (Z^2 / n^2) eV.',
          'de Broglie Electron Wavelength: lambda ≈ 12.27 / sqrt(V) Angstrom.',
          'Mirror formula: 1/v + 1/u = 1/f; Lens formula: 1/v - 1/u = 1/f.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What happens to photoelectric stopping potential if intensity is doubled?',
        answer: 'Stopping potential depends only on incident photon frequency and work function (eVs = hν - Φ0), so doubling intensity increases photocurrent while stopping potential remains unchanged.',
      },
      {
        question: 'Does the perpendicular axis theorem apply to a solid sphere?',
        answer: 'No. Perpendicular axis theorem (Iz = Ix + Iy) works only for flat 2D planar laminas; for 3D solids like spheres or cylinders, use parallel axis theorem (I = Icm + Md^2).',
      },
    ],
  },

  {
    slug: 'organic-chemistry-named-reactions-cheat-sheet',
    title: 'Organic Chemistry Named Reactions & Reagents Master Cheat Sheet (JEE & NEET)',
    excerpt:
      'Complete mechanistic reference for Aldol, Cannizzaro, Reimer-Tiemann, Hoffmann Bromamide, Kolbe, Grignard, and selective oxidizing/reducing reagents.',
    date: '2026-11-28',
    readTime: '11 min',
    category: 'JEE Main',
    tags: ['Organic Chemistry', 'Named Reactions', 'Reagents', 'Aldol vs Cannizzaro'],
    featured: false,
    keyTakeaway:
      'Nearly every multi-step Organic conversion tests two filters: alpha-hydrogen availability (Aldol vs Cannizzaro) and chemoselective oxidizing/reducing strength (PCC vs Jones, NaBH4 vs LiAlH4).',
    sections: [
      {
        heading: '1. Essential Named Reactions Matrix (CBSE, JEE & NEET)',
        paragraphs: [
          'Grouping reactions by mechanism and functional group output lets you predict products effortlessly in multi-step A -> B -> C chains.'
        ],
        table: {
          caption: 'Quick Revision Named Reactions Reference',
          headers: ['Reaction Name', 'Reactant & Reagent', 'Major Product / Key Intermediate'],
          rows: [
            ['Aldol Condensation', 'Aldehyde/Ketone WITH alpha-H + dil. NaOH', 'alpha,beta-unsaturated carbonyl on heating'],
            ['Cannizzaro Reaction', 'Aldehyde WITHOUT alpha-H + conc. NaOH', 'Alcohol + Carboxylate salt (disproportionation)'],
            ['Reimer-Tiemann', 'Phenol + CHCl3 + aq. NaOH', 'Salicylaldehyde via :CCl2 electrophile'],
            ['Hoffmann Bromamide', 'RCONH2 + Br2 + 4KOH', 'Primary amine RNH2 (1 carbon fewer)'],
            ['Gabriel Phthalimide', 'Phthalimide + KOH + R-X (1° alkyl)', 'Pure 1° aliphatic amine (fails for Ar-X)'],
          ],
        },
      },
      {
        heading: '2. Selective Oxidizing & Reducing Agents Contrast',
        paragraphs: [
          'Distinguishing PCC from KMnO4 and NaBH4 from LiAlH4 prevents the highest frequency reagent mistakes across Organic MCQs.'
        ],
        bullets: [
          'PCC / CrO3 (anhydrous): Stops 1° alcohol oxidation cleanly at the Aldehyde stage.',
          'NaBH4 (mild reducer): Reduces Aldehydes, Ketones & Acyl chlorides; leaves Esters, Amides & Acids untouched.',
          'LiAlH4 (strong reducer): Reduces Aldehydes, Ketones, Carboxylic acids, Esters & Amides (never run in protic water!).',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why does formaldehyde undergo Cannizzaro reaction instead of Aldol?',
        answer: 'HCHO contains zero alpha-hydrogen atoms, so enolate formation for Aldol is impossible; in conc. NaOH it undergoes hydride-transfer disproportionation into CH3OH and HCOO-.',
      },
      {
        question: 'Can Gabriel Phthalimide synthesis prepare aniline (C6H5NH2)?',
        answer: 'No. Aryl halides like chlorobenzene do not undergo easy nucleophilic SN2 attack by phthalimide anion due to partial double-bond C-X resonance character.',
      },
    ],
  },

  {
    slug: 'inorganic-chemistry-ncert-tables-and-exceptions',
    title: 'Inorganic Chemistry NCERT Tables, Colors & Exceptions Master Guide',
    excerpt:
      'Essential coordination complexes, CFT hybridization rules, amphoteric oxide list, and p/d-block anomalies extracted cleanly from Class 11–12 NCERT.',
    date: '2026-11-24',
    readTime: '9 min',
    category: 'NEET',
    tags: ['Inorganic Chemistry', 'Coordination Compounds', 'CFT', 'Amphoteric Oxides'],
    featured: false,
    keyTakeaway:
      'NTA extracts exact statement, color, magnetic moment, and hybrid-geometry questions from NCERT d & f-Block and Coordination Chemistry tables.',
    sections: [
      {
        heading: '1. Coordination Geometry & Crystal Field Splitting Shortcuts',
        paragraphs: [
          'Always compute central metal d-electron count after oxidation state first, then classify ligands using the spectrochemical series (I- < Br- < Cl- < F- < OH- < H2O < NH3 < en < CN- < CO).'
        ],
        table: {
          caption: 'Most Repeated NCERT Coordination Complexes',
          headers: ['Complex Ion', 'Metal Config', 'Hybridization & Shape', 'Magnetic Behavior'],
          rows: [
            ['[Ni(CN)4]^2-', 'Ni2+ (3d8, strong ligand)', 'dsp2 · Square Planar', 'Diamagnetic (0 unpaired e-)'],
            ['[NiCl4]^2-', 'Ni2+ (3d8, weak ligand)', 'sp3 · Tetrahedral', 'Paramagnetic (2 unpaired e-, ~2.83 BM)'],
            ['[Ni(CO)4]', 'Ni0 (3d8 4s2 -> 3d10)', 'sp3 · Tetrahedral', 'Diamagnetic (0 unpaired e-)'],
            ['[Co(NH3)6]^3+', 'Co3+ (3d6, NH3 pairs)', 'd2sp3 · Inner Octahedral', 'Diamagnetic'],
            ['[CoF6]^3-', 'Co3+ (3d6, F- weak)', 'sp3d2 · Outer Octahedral', 'Paramagnetic (4 unpaired e-)'],
          ],
        },
      },
      {
        heading: '2. High-Yield Amphoteric Oxides & Disproportionation Checks',
        paragraphs: [
          'Memorize the complete NCERT amphoteric oxides list—BeO, Al2O3, Ga2O3, ZnO, SnO, SnO2, PbO, PbO2, Cr2O3, and V2O5—which frequently appear as integer-count questions in JEE Main.'
        ],
      },
    ],
    faqs: [
      {
        question: 'Why is [Ni(CN)4]^2- diamagnetic while [NiCl4]^2- is paramagnetic?',
        answer: 'Strong-field CN- creates large crystal field energy that forces Ni2+ d8 electrons to pair, leaving one empty d-orbital for dsp2 square planar geometry with zero unpaired electrons; Cl- is weak-field so two electrons remain unpaired in sp3 tetrahedral geometry.',
      },
    ],
  },

  {
    slug: 'jee-maths-vectors-3d-matrices-blueprint',
    title: 'JEE Main Maths Blueprint: Mastering Vectors, 3D Geometry & Matrices Fast',
    excerpt:
      'Complete formula & execution toolkit for the 4 highest-scoring JEE Main Mathematics chapters—cutting time per question under 2 minutes.',
    date: '2026-11-20',
    readTime: '9 min',
    category: 'JEE Main',
    tags: ['JEE Maths', 'Vectors 3D', 'Matrices Determinants', 'Definite Integration'],
    featured: false,
    keyTakeaway:
      'Vectors, 3D Geometry, Matrices & Determinants, and Definite Integration together deliver 9–11 predictable questions in almost every JEE Main paper.',
    sections: [
      {
        heading: '1. Skew Lines, Point-to-Plane Distance & Matrix Identities',
        paragraphs: [
          'While JEE Calculus can introduce intimidating algebraic manipulations, Vectors, 3D Geometry, and Matrices rely on standardized linear steps where determinant accuracy turns directly into +4 marks.'
        ],
        table: {
          caption: 'Fastest Formula Anchors in Vectors, 3D & Matrices',
          headers: ['Topic', 'Key Formula / Identity', 'Speed Verification Check'],
          rows: [
            ['Skew Lines Shortest Dist.', 'd = |(a2 - a1) · (b1 × b2)| / |b1 × b2|', 'If b1 || b2, use |(a2 - a1) × b| / |b|'],
            ['Adjoint Determinants', '|adj(A)| = |A|^(n-1)', '|adj(adj(A))| = |A|^((n-1)^2)'],
            ['Cayley-Hamilton', 'Matrix A satisfies det(A - lambda I) = 0', 'Finds A^-1 and high powers in seconds'],
            ['Coplanarity of 3 Vectors', 'Scalar Triple Product [a b c] = 0', '3×3 determinant equals zero'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'How should an aspirant target 45–60 marks in JEE Main Maths efficiently?',
        answer: 'Lock Vectors & 3D Geometry, Matrices & Determinants, Sequences & Series, Binomial Theorem, Statistics, and standard Definite Integration before chasing tricky Conic or complex Calculus proofs.',
      },
    ],
  },

  {
    slug: 'cbse-class-10-board-95-percent-masterplan',
    title: 'CBSE Class 10 Board 95%+ Masterplan: Science, Maths & Answer Presentation',
    excerpt:
      'Stepwise CBSE presentation rules, NCERT Exemplar units, ray diagram sign checks, balanced chemical equations, and revision checklists for Class 10 toppers.',
    date: '2026-11-16',
    readTime: '8 min',
    category: 'Resources',
    tags: ['Class 10 Boards', 'CBSE Class 10', 'Science Notes', 'Maths Standard'],
    featured: false,
    keyTakeaway:
      'Solving NCERT back exercises twice, covering NCERT Exemplar problems, labeling Science diagrams with arrows, and writing stepwise Maths derivations reliably secures 95%+ in Class 10.',
    sections: [
      {
        heading: '1. Presentation & Step-Marking Rules Examiners Look For',
        paragraphs: [
          'In CBSE Class 10 Board evaluations, marks are awarded stepwise—missing units, unlabeled arrows on ray diagrams, or unbalanced states in Chemistry cost easy half-marks.'
        ],
        bullets: [
          'Science Chemistry: Always balance equations and indicate physical states (s, l, g, aq) and reaction conditions above the arrow.',
          'Science Physics: Show ray arrows cleanly on all concave mirror / convex lens cases and clearly substitute Cartesian signs.',
          'Mathematics: State the exact theorem used (e.g., Thales / BPT, quadratic discriminant b^2 - 4ac, or trigonometric identity) before boxing final answers with units.',
        ],
      },
      {
        heading: '2. Using CrazyLearners Free Class 10 Study Hub',
        paragraphs: [
          'Explore the NCERT Hub tabs for Official Class 10 Science & Maths PDFs, Class 9–10 Exemplar units, and 30 concise Class 10 Markdown notes from Physics, Chemistry, Biology, Maths, and English.'
        ],
      },
    ],
    faqs: [
      {
        question: 'Are NCERT Exemplar problems important for CBSE Class 10 Maths Standard?',
        answer: 'Yes—many Class 10 Maths Standard case-study and 3-mark/5-mark questions adapt concepts straight from NCERT Exemplar units.',
      },
    ],
  },

  {
    slug: 'beat-negative-marking-nta-cbt-triage',
    title: 'How to Cut Negative Marking by 50% in NTA CBT Exams (3-Round Protocol)',
    excerpt:
      'Eliminate decision fatigue and -1 blunders using a structured 3-Round CBT question pass strategy inside timed 180-minute mocks.',
    date: '2026-11-10',
    readTime: '7 min',
    category: 'Study Plans',
    tags: ['Negative Marking', 'NTA CBT', 'Mock Test Analysis', 'Exam Temperament'],
    featured: false,
    keyTakeaway:
      'Never spend over 150 seconds stuck on a first-pass question: use NTA Mark for Review aggressively, secure all fast certainty marks in Round 1, and review borderline options only under elimination rules.',
    sections: [
      {
        heading: '1. The 3-Round NTA CBT Attempt Protocol',
        paragraphs: [
          'Treating Questions 1 to 90 sequentially creates ego battles on a tough Round-1 problem that starve easy final-section questions of time. Use explicit time-boxed rounds instead.'
        ],
        table: {
          caption: '3-Round CBT Attempt Breakdown (180-Minute Exam)',
          headers: ['Round', 'Clock Window', 'Question Target', 'Decision Rule'],
          rows: [
            ['Round 1: Fast Sweep', '0 – 65 mins', 'Single-step & direct NCERT/formula Qs', 'If stuck > 90s, Mark for Review & move on'],
            ['Round 2: Core Solve', '65 – 145 mins', 'Marked moderate calculation problems', 'Solve cleanly; verify SI units before Save'],
            ['Round 3: Triage & Verify', '145 – 180 mins', 'Borderline 50/50 & unchecked Marked Qs', 'Guess ONLY if 2 options are firmly eliminated'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'Should I guess on a question with +4/-1 negative marking?',
        answer: 'Mathematically, random guessing has zero expected gain; guess only when you have confidently eliminated at least 2 of the 4 options using physics/unit constraints or edge-case substitution.',
      },
    ],
  },
];
