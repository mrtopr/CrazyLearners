export interface NCERTBook {
  id: string;
  bookCode: string;
  classGrade: 9 | 10 | 11 | 12;
  subject: 'Physics' | 'Chemistry' | 'Maths' | 'Biology' | 'Science' | 'English';
  title: string;
  parts: number;
  chapters: number;
  link: string;
  officialLink: string;
  tag: 'Foundation' | 'JEE & NEET' | 'JEE' | 'NEET';
}

export const NCERT_BOOKS: NCERTBook[] = [
  { id: 'ncert-9-sci', bookCode: 'iesc1', classGrade: 9, subject: 'Science', title: 'Science (Class 9)', parts: 1, chapters: 13, link: 'https://ncert.nic.in/textbook/pdf/iesc101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?iesc1=1-13', tag: 'Foundation' },
  { id: 'ncert-9-math', bookCode: 'iemh1', classGrade: 9, subject: 'Maths', title: 'Mathematics (Class 9)', parts: 1, chapters: 8, link: 'https://ncert.nic.in/textbook/pdf/iemh101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?iemh1=1-12', tag: 'Foundation' },
  { id: 'ncert-9-eng', bookCode: 'iebe1', classGrade: 9, subject: 'English', title: 'Beehive English (Class 9)', parts: 1, chapters: 8, link: 'https://ncert.nic.in/textbook/pdf/iebe101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?iebe1=1-8', tag: 'Foundation' },
  { id: 'ncert-10-sci', bookCode: 'jesc1', classGrade: 10, subject: 'Science', title: 'Science (Class 10)', parts: 1, chapters: 13, link: 'https://ncert.nic.in/textbook/pdf/jesc101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?jesc1=1-13', tag: 'Foundation' },
  { id: 'ncert-10-math', bookCode: 'jemh1', classGrade: 10, subject: 'Maths', title: 'Mathematics (Class 10)', parts: 1, chapters: 14, link: 'https://ncert.nic.in/textbook/pdf/jemh101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?jemh1=1-14', tag: 'Foundation' },
  { id: 'ncert-10-eng', bookCode: 'jeff1', classGrade: 10, subject: 'English', title: 'First Flight English (Class 10)', parts: 1, chapters: 9, link: 'https://ncert.nic.in/textbook/pdf/jeff101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?jeff1=1-9', tag: 'Foundation' },
  { id: 'ncert-11-phy-1', bookCode: 'keph1', classGrade: 11, subject: 'Physics', title: 'Physics Part I (Class 11)', parts: 1, chapters: 7, link: 'https://ncert.nic.in/textbook/pdf/keph101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?keph1=1-7', tag: 'JEE & NEET' },
  { id: 'ncert-11-phy-2', bookCode: 'keph2', classGrade: 11, subject: 'Physics', title: 'Physics Part II (Class 11)', parts: 2, chapters: 7, link: 'https://ncert.nic.in/textbook/pdf/keph201.pdf', officialLink: 'https://ncert.nic.in/textbook.php?keph2=1-7', tag: 'JEE & NEET' },
  { id: 'ncert-11-chem-1', bookCode: 'kech1', classGrade: 11, subject: 'Chemistry', title: 'Chemistry Part I (Class 11)', parts: 1, chapters: 6, link: 'https://ncert.nic.in/textbook/pdf/kech101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?kech1=1-6', tag: 'JEE & NEET' },
  { id: 'ncert-11-chem-2', bookCode: 'kech2', classGrade: 11, subject: 'Chemistry', title: 'Chemistry Part II (Class 11)', parts: 2, chapters: 3, link: 'https://ncert.nic.in/textbook/pdf/kech201.pdf', officialLink: 'https://ncert.nic.in/textbook.php?kech2=1-3', tag: 'JEE & NEET' },
  { id: 'ncert-11-math-1', bookCode: 'kemh1', classGrade: 11, subject: 'Maths', title: 'Mathematics (Class 11 — Complete)', parts: 1, chapters: 14, link: 'https://ncert.nic.in/textbook/pdf/kemh101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?kemh1=1-14', tag: 'JEE' },
  { id: 'ncert-11-bio', bookCode: 'kebo1', classGrade: 11, subject: 'Biology', title: 'Biology (Class 11)', parts: 1, chapters: 19, link: 'https://ncert.nic.in/textbook/pdf/kebo101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?kebo1=1-19', tag: 'NEET' },
  { id: 'ncert-12-phy-1', bookCode: 'leph1', classGrade: 12, subject: 'Physics', title: 'Physics Part I (Class 12)', parts: 1, chapters: 8, link: 'https://ncert.nic.in/textbook/pdf/leph101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?leph1=1-8', tag: 'JEE & NEET' },
  { id: 'ncert-12-phy-2', bookCode: 'leph2', classGrade: 12, subject: 'Physics', title: 'Physics Part II (Class 12)', parts: 2, chapters: 6, link: 'https://ncert.nic.in/textbook/pdf/leph201.pdf', officialLink: 'https://ncert.nic.in/textbook.php?leph2=1-6', tag: 'JEE & NEET' },
  { id: 'ncert-12-chem-1', bookCode: 'lech1', classGrade: 12, subject: 'Chemistry', title: 'Chemistry Part I (Class 12)', parts: 1, chapters: 5, link: 'https://ncert.nic.in/textbook/pdf/lech101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?lech1=1-5', tag: 'JEE & NEET' },
  { id: 'ncert-12-chem-2', bookCode: 'lech2', classGrade: 12, subject: 'Chemistry', title: 'Chemistry Part II (Class 12)', parts: 2, chapters: 5, link: 'https://ncert.nic.in/textbook/pdf/lech201.pdf', officialLink: 'https://ncert.nic.in/textbook.php?lech2=1-5', tag: 'JEE & NEET' },
  { id: 'ncert-12-math-1', bookCode: 'lemh1', classGrade: 12, subject: 'Maths', title: 'Mathematics Part I (Class 12)', parts: 1, chapters: 6, link: 'https://ncert.nic.in/textbook/pdf/lemh101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?lemh1=1-6', tag: 'JEE' },
  { id: 'ncert-12-math-2', bookCode: 'lemh2', classGrade: 12, subject: 'Maths', title: 'Mathematics Part II (Class 12)', parts: 2, chapters: 7, link: 'https://ncert.nic.in/textbook/pdf/lemh201.pdf', officialLink: 'https://ncert.nic.in/textbook.php?lemh2=1-7', tag: 'JEE' },
  { id: 'ncert-12-bio', bookCode: 'lebo1', classGrade: 12, subject: 'Biology', title: 'Biology (Class 12)', parts: 1, chapters: 13, link: 'https://ncert.nic.in/textbook/pdf/lebo101.pdf', officialLink: 'https://ncert.nic.in/textbook.php?lebo1=1-13', tag: 'NEET' },
];

export interface PYQPaper {
  id: string;
  title: string;
  date: string;
  year: number;
  type: 'JEE Main' | 'JEE Adv.' | 'NEET' | 'Boards';
  questions: number;
  duration: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Very Hard';
  pdfUrl: string;
}

export const PYQ_PAPERS: PYQPaper[] = [
  { id: 'jee-2024-s1', title: 'JEE Main 2024 — Session 1 (Jan 27)', date: '27 Jan 2024', year: 2024, type: 'JEE Main', questions: 90, duration: '180 min', difficulty: 'Hard', pdfUrl: 'https://nta.ac.in/Downloads' },
  { id: 'jee-2023-s2', title: 'JEE Main 2023 — Session 2 (Apr 06)', date: '06 Apr 2023', year: 2023, type: 'JEE Main', questions: 90, duration: '180 min', difficulty: 'Medium', pdfUrl: 'https://nta.ac.in/Downloads' },
  { id: 'neet-2023', title: 'NEET UG 2023 Official Paper', date: '07 May 2023', year: 2023, type: 'NEET', questions: 200, duration: '200 min', difficulty: 'Medium', pdfUrl: 'https://nta.ac.in/Downloads' },
  { id: 'jee-adv-2023-p1', title: 'JEE Advanced 2023 — Paper 1', date: '04 Jun 2023', year: 2023, type: 'JEE Adv.', questions: 54, duration: '180 min', difficulty: 'Very Hard', pdfUrl: 'https://jeeadv.ac.in/archive.html' },
  { id: 'jee-adv-2023-p2', title: 'JEE Advanced 2023 — Paper 2', date: '04 Jun 2023', year: 2023, type: 'JEE Adv.', questions: 54, duration: '180 min', difficulty: 'Very Hard', pdfUrl: 'https://jeeadv.ac.in/archive.html' },
  { id: 'cbse-12-phy-2023', title: 'CBSE Class 12 Physics Official SQP (2023–24)', date: 'Mar 2024', year: 2024, type: 'Boards', questions: 33, duration: '180 min', difficulty: 'Medium', pdfUrl: 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2023_24/Physics-SQP.pdf' },
  { id: 'cbse-12-chem-2024', title: 'CBSE Class 12 Chemistry Official SQP (2023–24)', date: 'Mar 2024', year: 2024, type: 'Boards', questions: 33, duration: '180 min', difficulty: 'Medium', pdfUrl: 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2023_24/Chemistry-SQP.pdf' },
  { id: 'cbse-12-math-2024', title: 'CBSE Class 12 Mathematics Official SQP (2023–24)', date: 'Mar 2024', year: 2024, type: 'Boards', questions: 38, duration: '180 min', difficulty: 'Medium', pdfUrl: 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2023_24/Maths-SQP.pdf' },
  { id: 'cbse-12-bio-2024', title: 'CBSE Class 12 Biology Official SQP (2023–24)', date: 'Mar 2024', year: 2024, type: 'Boards', questions: 33, duration: '180 min', difficulty: 'Easy', pdfUrl: 'https://cbseacademic.nic.in/web_material/SQP/ClassXII_2023_24/Biology-SQP.pdf' },
  { id: 'cbse-10-sci-2024', title: 'CBSE Class 10 Science Official SQP (2023–24)', date: 'Mar 2024', year: 2024, type: 'Boards', questions: 39, duration: '180 min', difficulty: 'Easy', pdfUrl: 'https://cbseacademic.nic.in/web_material/SQP/ClassX_2023_24/Science-SQP.pdf' },
  { id: 'cbse-10-math-2024', title: 'CBSE Class 10 Maths Standard Official SQP (2023–24)', date: 'Mar 2024', year: 2024, type: 'Boards', questions: 38, duration: '180 min', difficulty: 'Medium', pdfUrl: 'https://cbseacademic.nic.in/web_material/SQP/ClassX_2023_24/MathsStandard-SQP.pdf' },
  { id: 'jee-2022-s1', title: 'JEE Main 2022 — Session 1 (Jun 24)', date: '24 Jun 2022', year: 2022, type: 'JEE Main', questions: 90, duration: '180 min', difficulty: 'Hard', pdfUrl: 'https://nta.ac.in/Downloads' },
  { id: 'neet-2022', title: 'NEET UG 2022 Official Paper', date: '17 Jul 2022', year: 2022, type: 'NEET', questions: 200, duration: '200 min', difficulty: 'Hard', pdfUrl: 'https://nta.ac.in/Downloads' },
  { id: 'jee-2021-s1', title: 'JEE Main 2021 — Session 1 (Feb 23)', date: '23 Feb 2021', year: 2021, type: 'JEE Main', questions: 90, duration: '180 min', difficulty: 'Medium', pdfUrl: 'https://nta.ac.in/Downloads' },
  { id: 'neet-2021', title: 'NEET UG 2021 Official Paper', date: '12 Sep 2021', year: 2021, type: 'NEET', questions: 200, duration: '200 min', difficulty: 'Medium', pdfUrl: 'https://nta.ac.in/Downloads' },
];

export const PYQ_DNA_HIGH_YIELD = [
  { subject: 'Physics', chapter: 'Modern Physics & Semiconductors', exam: 'JEE & NEET', sharePct: 14.2, avgQuestions: '3–4 Qs/paper' },
  { subject: 'Physics', chapter: 'Current Electricity & Electrostatics', exam: 'JEE & NEET', sharePct: 13.5, avgQuestions: '3–4 Qs/paper' },
  { subject: 'Chemistry', chapter: 'Coordination Compounds & Chemical Bonding', exam: 'JEE & NEET', sharePct: 12.8, avgQuestions: '3 Qs/paper' },
  { subject: 'Chemistry', chapter: 'Aldehydes, Ketones & GOC', exam: 'JEE & NEET', sharePct: 11.6, avgQuestions: '3 Qs/paper' },
  { subject: 'Maths', chapter: 'Vectors, 3D Geometry & Matrices', exam: 'JEE Main', sharePct: 16.4, avgQuestions: '4–5 Qs/paper' },
  { subject: 'Biology', chapter: 'Molecular Basis of Inheritance & Biotech', exam: 'NEET', sharePct: 18.0, avgQuestions: '16–18 Qs/paper' },
];

export interface LibraryItem {
  id: string;
  type: 'book' | 'notes';
  title: string;
  subject: 'Physics' | 'Chemistry' | 'Maths' | 'Biology';
  author: string;
  rating: number;
  target: 'Class 9-10 Foundation' | 'Class 11' | 'Class 12' | 'JEE Prep' | 'NEET Prep';
  isExternal: boolean;
  link: string;
  keyChapters: string;
  trustScore: number;
  lastVerified: string;
}

export const LIBRARY_ITEMS: LibraryItem[] = [
  {
    id: 'lib-hcv-1',
    type: 'book',
    title: 'Concepts of Physics — Volume 1',
    subject: 'Physics',
    author: 'H.C. Verma',
    rating: 4.9,
    target: 'JEE Prep',
    isExternal: true,
    link: 'https://www.amazon.in/Concepts-Physics-1-H-C-Verma/dp/8177091875',
    keyChapters: 'Kinematics, Rotational Dynamics, SHM, Gravitation',
    trustScore: 99,
    lastVerified: 'Nov 2026',
  },
  {
    id: 'lib-ncert-phy-11',
    type: 'book',
    title: 'NCERT Physics Class 11 (Part I & II)',
    subject: 'Physics',
    author: 'NCERT Official',
    rating: 4.9,
    target: 'Class 11',
    isExternal: false,
    link: '/reader?book=keph1&ch=1&chapters=7&title=NCERT%20Physics%20Class%2011',
    keyChapters: 'Laws of Motion, Thermodynamics, Oscillations & Waves',
    trustScore: 100,
    lastVerified: 'Dec 2026',
  },
  {
    id: 'lib-mtg-bio',
    type: 'book',
    title: 'Objective NCERT at your Fingertips — Biology',
    subject: 'Biology',
    author: 'MTG Editorial Board',
    rating: 4.8,
    target: 'NEET Prep',
    isExternal: true,
    link: 'https://www.amazon.in/MTG-Objective-NCERT-your-Fingertips/dp/9355663185',
    keyChapters: 'Human Physiology, Genetics, Plant Kingdom, Ecology',
    trustScore: 97,
    lastVerified: 'Nov 2026',
  },
  {
    id: 'lib-cengage-calc',
    type: 'book',
    title: 'Cengage Mathematics — Calculus for JEE Advanced',
    subject: 'Maths',
    author: 'G. Tewani',
    rating: 4.8,
    target: 'JEE Prep',
    isExternal: true,
    link: 'https://www.amazon.in/Mathematics-JEE-Advanced-Calculus-3e/dp/9355734295',
    keyChapters: 'Limits, Continuity, Definite Integrals, Differential Eqns',
    trustScore: 96,
    lastVerified: 'Nov 2026',
  },
  {
    id: 'lib-cl-rotational',
    type: 'notes',
    title: 'Rotational Motion — 1-Page Formula & Moment Sheet',
    subject: 'Physics',
    author: 'Sachin Kumar · CrazyLearners',
    rating: 4.9,
    target: 'JEE Prep',
    isExternal: false,
    link: '/blog/jee-main-chapter-wise-weightage-physics-2025',
    keyChapters: 'Parallel Axis, Rolling Without Slipping, Angular Momentum',
    trustScore: 100,
    lastVerified: 'Dec 2026',
  },
  {
    id: 'lib-hcv-9',
    type: 'book',
    title: 'Foundation Science Physics for Class 9',
    subject: 'Physics',
    author: 'H.C. Verma',
    rating: 4.7,
    target: 'Class 9-10 Foundation',
    isExternal: true,
    link: 'https://www.amazon.in/Foundation-Science-Physics-Class-9/dp/817709386X',
    keyChapters: 'Motion, Force, Gravitation, Work & Energy, Sound',
    trustScore: 98,
    lastVerified: 'Nov 2026',
  },
  {
    id: 'lib-irodov',
    type: 'book',
    title: 'Problems in General Physics',
    subject: 'Physics',
    author: 'I.E. Irodov',
    rating: 4.6,
    target: 'JEE Prep',
    isExternal: true,
    link: 'https://www.amazon.in/Problems-General-Physics-I-Irodov/dp/8183552153',
    keyChapters: 'Selected Mechanics, Electrodynamics & Optics Challenges',
    trustScore: 95,
    lastVerified: 'Oct 2026',
  },
  {
    id: 'lib-cl-physiology',
    type: 'notes',
    title: 'Human Physiology NCERT High-Yield Revision Guide',
    subject: 'Biology',
    author: 'Sachin Kumar · CrazyLearners',
    rating: 4.9,
    target: 'NEET Prep',
    isExternal: false,
    link: '/blog/neet-biology-high-weightage-chapters-2026',
    keyChapters: 'Cardiac Cycle, Nephron Counter-Current, Neural Conduction',
    trustScore: 100,
    lastVerified: 'Dec 2026',
  },
  {
    id: 'lib-ncert-chem-12',
    type: 'book',
    title: 'NCERT Chemistry Class 12 (Organic & Inorganic)',
    subject: 'Chemistry',
    author: 'NCERT Official',
    rating: 4.9,
    target: 'Class 12',
    isExternal: false,
    link: '/reader?book=lech2&ch=1&chapters=5&title=NCERT%20Chemistry%20Class%2012',
    keyChapters: 'd & f Block, Coordination Compounds, Carbonyls, Biomolecules',
    trustScore: 100,
    lastVerified: 'Dec 2026',
  },
  {
    id: 'lib-ncert-bio-11',
    type: 'book',
    title: 'NCERT Biology Class 11 (Complete 19 Chapters)',
    subject: 'Biology',
    author: 'NCERT Official',
    rating: 5.0,
    target: 'NEET Prep',
    isExternal: false,
    link: '/reader?book=kebo1&ch=1&chapters=19&title=NCERT%20Biology%20Class%2011',
    keyChapters: 'Biological Classification, Cell Cycle, Plant & Human Physiology',
    trustScore: 100,
    lastVerified: 'Dec 2026',
  },
  {
    id: 'lib-ncert-bio-12',
    type: 'book',
    title: 'NCERT Biology Class 12 (Genetics & Biotech)',
    subject: 'Biology',
    author: 'NCERT Official',
    rating: 5.0,
    target: 'NEET Prep',
    isExternal: false,
    link: '/reader?book=lebo1&ch=1&chapters=13&title=NCERT%20Biology%20Class%2012',
    keyChapters: 'Reproduction, Molecular Inheritance, Biotechnology, Ecology',
    trustScore: 100,
    lastVerified: 'Dec 2026',
  },
  {
    id: 'lib-ncert-math-11',
    type: 'book',
    title: 'NCERT Mathematics Class 11 (Chapters 1–14)',
    subject: 'Maths',
    author: 'NCERT Official',
    rating: 4.9,
    target: 'Class 11',
    isExternal: false,
    link: '/reader?book=kemh1&ch=1&chapters=14&title=NCERT%20Mathematics%20Class%2011',
    keyChapters: 'Trigonometry, Permutations, Binomial, Conic Sections, Limits',
    trustScore: 100,
    lastVerified: 'Dec 2026',
  },
  {
    id: 'lib-ncert-sci-10',
    type: 'book',
    title: 'NCERT Science Class 10 (Foundation PDF)',
    subject: 'Physics',
    author: 'NCERT Official',
    rating: 4.9,
    target: 'Class 9-10 Foundation',
    isExternal: false,
    link: '/reader?book=jesc1&ch=1&chapters=13&title=NCERT%20Science%20Class%2010',
    keyChapters: 'Chemical Reactions, Carbon Compounds, Light Optics, Electricity',
    trustScore: 100,
    lastVerified: 'Dec 2026',
  },
  {
    id: 'lib-ms-chouhan',
    type: 'book',
    title: 'Advanced Problems in Organic Chemistry for JEE',
    subject: 'Chemistry',
    author: 'M.S. Chouhan',
    rating: 4.8,
    target: 'JEE Prep',
    isExternal: true,
    link: 'https://www.amazon.in/Advanced-Problems-Organic-Chemistry-JEE/dp/9389167241',
    keyChapters: 'GOC, Isomerism, Carbonyl Mechanisms, Named Reactions',
    trustScore: 98,
    lastVerified: 'Nov 2026',
  },
  {
    id: 'lib-n-avasthi',
    type: 'book',
    title: 'Problems in Physical Chemistry for JEE & NEET',
    subject: 'Chemistry',
    author: 'Narendra Avasthi',
    rating: 4.8,
    target: 'JEE Prep',
    isExternal: true,
    link: 'https://www.amazon.in/Problems-Physical-Chemistry-JEE-Main/dp/938916725X',
    keyChapters: 'Stoichiometry, Thermodynamics, Ionic Equilibrium, Kinetics',
    trustScore: 98,
    lastVerified: 'Nov 2026',
  },
  {
    id: 'lib-cl-organic-reactions',
    type: 'notes',
    title: 'Organic Chemistry Named Reactions & Reagents Compendium',
    subject: 'Chemistry',
    author: 'Sachin Kumar · CrazyLearners',
    rating: 4.9,
    target: 'JEE Prep',
    isExternal: false,
    link: '/blog/organic-chemistry-named-reactions-cheat-sheet',
    keyChapters: 'Aldol, Cannizzaro, Hoffmann, Reimer-Tiemann, Grignard, Oxidation',
    trustScore: 100,
    lastVerified: 'Dec 2026',
  },
  {
    id: 'lib-cl-physics-formulas',
    type: 'notes',
    title: 'JEE & NEET Complete Physics Formula & Trap Compendium',
    subject: 'Physics',
    author: 'Sachin Kumar · CrazyLearners',
    rating: 4.9,
    target: 'JEE Prep',
    isExternal: false,
    link: '/blog/jee-physics-complete-formula-and-trap-compendium',
    keyChapters: 'Gauss Law, Circuits, Ray Optics, Bohr Model, Thermodynamics',
    trustScore: 100,
    lastVerified: 'Dec 2026',
  },
];

export interface YouTubeChannel {
  id: string;
  name: string;
  handle: string;
  subject: string;
  target: ('JEE' | 'NEET' | 'Foundation')[];
  subs: string;
  desc: string;
  link: string;
  isCL?: boolean;
}

export const YOUTUBE_CHANNELS: YouTubeChannel[] = [
  { id: 'yt-cl', name: 'CrazyLearners Official', handle: '@CrazyLearnersofficial', subject: 'Notes, Roadmaps & Mindmaps', target: ['JEE', 'NEET', 'Foundation'], subs: 'Official Hub', desc: 'Curated study plans, handwritten mindmaps, and verified resource roundups by CrazyLearners.', link: 'https://youtube.com/@CrazyLearnersofficial', isCL: true },
  { id: 'yt-pw', name: 'Physics Wallah — Alakh Pandey', handle: '@PhysicsWallah', subject: 'Physics & Chemistry', target: ['JEE', 'NEET', 'Foundation'], subs: '10M+', desc: 'Complete Class 11–12 foundational playlists, board revision, and JEE/NEET one-shots.', link: 'https://youtube.com/@PhysicsWallah' },
  { id: 'yt-pg', name: 'Physics Galaxy — Ashish Arora', handle: '@PhysicsGalaxy', subject: 'JEE Advanced Physics', target: ['JEE'], subs: '750K+', desc: 'Deep concept checklists, Olympiad/Advanced illustrations, and rapid revision series.', link: 'https://youtube.com/@PhysicsGalaxy' },
  { id: 'yt-mt', name: 'Mohit Tyagi', handle: '@MohitTyagi', subject: 'JEE Mathematics', target: ['JEE'], subs: '1.2M+', desc: 'Structured full-length Kota-grade Calculus, Algebra, and Coordinate Geometry sequences.', link: 'https://youtube.com/@MohitTyagi' },
  { id: 'yt-atp-j', name: 'ATP Star JEE — Vineet Khatri', handle: '@atpstarjee', subject: 'Organic & Inorganic Chem', target: ['JEE'], subs: '900K+', desc: 'Mechanism-driven Organic Chemistry and rank-booster problem sprints.', link: 'https://youtube.com/@atpstarjee' },
  { id: 'yt-unac-j', name: 'Unacademy JEE', handle: '@unacademyjee', subject: 'All JEE Subjects', target: ['JEE'], subs: '3.5M+', desc: 'JEE Main & Advanced live marathons, PYQ solving sessions, and formula reviews.', link: 'https://youtube.com/@unacademyjee' },
  { id: 'yt-bio', name: 'Biomentors — Dr. Geetendra', handle: '@Biomentors', subject: 'NEET Biology', target: ['NEET'], subs: '1.4M+', desc: 'Line-by-line NCERT Biology mastery and clinical concept clarity for NEET UG.', link: 'https://youtube.com/@Biomentors' },
  { id: 'yt-neetprep', name: 'NEETprep', handle: '@NEETprep', subject: 'NCERT Biology & Chemistry', target: ['NEET'], subs: '950K+', desc: 'NCERT assertion-reason drills, high-yield Biology breakdowns, and test strategy.', link: 'https://youtube.com/@NEETprep' },
  { id: 'yt-pw-neet', name: 'Competition Wallah (PW NEET)', handle: '@PWNeetWallah', subject: 'Full NEET Syllabus', target: ['NEET'], subs: '2.8M+', desc: 'Prachand & Umeed full-syllabus Biology, Physics, and Chemistry marathons.', link: 'https://youtube.com/@PWNeetWallah' },
  { id: 'yt-magnet', name: 'Magnet Brains (Class 9–12 NCERT)', handle: '@MagnetBrainsEducation', subject: 'Full NCERT Cl 9–12', target: ['Foundation'], subs: '11M+', desc: 'Free full chapter-by-chapter NCERT Science, Maths, English, and Social Science lectures for CBSE Class 9–12.', link: 'https://youtube.com/@MagnetBrainsEducation' },
  { id: 'yt-dearsir', name: 'Dear Sir (Class 9–10 Maths & Eng)', handle: '@DearSir', subject: 'Maths & English Grammar', target: ['Foundation'], subs: '18M+', desc: 'Fast conceptual tricks, Class 9–10 NCERT Maths proofs, and CBSE English writing skills.', link: 'https://youtube.com/@DearSir' },
  { id: 'yt-pw-found', name: 'Physics Wallah Foundation', handle: '@PW-Foundation', subject: 'Class 9 & 10 Science/Maths', target: ['Foundation'], subs: '4.5M+', desc: 'Class 9–10 CBSE Board sprints, Udaan/Neev playlists, and Science Olympiad foundations.', link: 'https://youtube.com/@PW-Foundation' },
];

export interface TelegramChannel {
  id: string;
  name: string;
  handle: string;
  members: string;
  desc: string;
  link: string;
  tags: string[];
  category: 'CrazyLearners' | 'Partner';
  isCL?: boolean;
  scrapeKey?: string;
}

export const TELEGRAM_CHANNELS: TelegramChannel[] = [
  { id: 'tg-main', name: 'CrazyLearners Main (Official)', handle: 'xCrazyLearners', members: '10K+', desc: 'Primary hub for daily study material, NTA alerts, motivation, and PDF releases.', link: 'https://t.me/xCrazyLearners', tags: ['All', 'JEE', 'NEET'], category: 'CrazyLearners', isCL: true, scrapeKey: 'xCrazyLearners' },
  { id: 'tg-backup', name: 'CrazyLearners Backup', handle: 'RoyalBenchers', members: 'Official backup', desc: 'Backup channel mirroring CrazyLearners updates — join here too so announcements always reach you.', link: 'https://t.me/RoyalBenchers', tags: ['All', 'JEE', 'NEET'], category: 'CrazyLearners', isCL: true, scrapeKey: 'RoyalBenchers' },
  { id: 'tg-jee', name: 'JEE Study Material', handle: 'JEE_Study_Material', members: '25K+', desc: 'Chapter-wise DPPs, PYQ booklets, formula sheets, and Kota test papers for JEE.', link: 'https://t.me/JEE_Study_Material', tags: ['JEE'], category: 'CrazyLearners', isCL: true, scrapeKey: 'JEE_Study_Material' },
  { id: 'tg-neet', name: 'NEET AIIMS eBooks', handle: 'NEET_AIIMS_eBooks', members: '15K+', desc: 'NCERT Biology highlights, mindmaps, mock tests, and PYQs tailored for NEET UG.', link: 'https://t.me/NEET_AIIMS_eBooks', tags: ['NEET'], category: 'CrazyLearners', isCL: true, scrapeKey: 'NEET_AIIMS_eBooks' },
  { id: 'tg-notes', name: 'Notes & Mindmaps Vault', handle: 'CrazyLearnersNotes', members: '8K+', desc: 'Handwritten short notes, mnemonics, and quick revision sheets across Classes 9–12.', link: 'https://t.me/+3F9RYUEvFkM5YzFl', tags: ['All', 'JEE', 'NEET'], category: 'CrazyLearners', isCL: true },
  { id: 'tg-owner', name: 'Owner Desk — Sachin Kumar', handle: 'about_mrtopr', members: 'Direct', desc: 'Reach out directly for collaborations, mentorship queries, or resource requests.', link: 'https://t.me/about_mrtopr', tags: ['All'], category: 'CrazyLearners', isCL: true },
  { id: 'tg-motion', name: 'Motion Institute Lectures', handle: 'Motion_Institute_Lectures', members: 'Partner', desc: 'NV Sir & Kota faculty concept lectures and study pointers for JEE and NEET.', link: 'https://t.me/Motion_Institute_Lectures', tags: ['JEE', 'NEET'], category: 'Partner', scrapeKey: 'Motion_Institute_Lectures' },
];

export interface SyllabusChapter {
  id: string;
  subject:
    | 'Physics'
    | 'Chemistry'
    | 'Maths'
    | 'Biology'
    | 'Science'
    | 'Social Science'
    | 'English'
    | 'History'
    | 'Political Science'
    | 'Geography'
    | 'Economics'
    | 'Psychology'
    | 'Sociology'
    | 'Accountancy'
    | 'Business Studies'
    | 'Hindi'
    | 'Sanskrit';
  classGrade: 9 | 10 | 11 | 12;
  title: string;
  weightage: 'High' | 'Medium' | 'Foundation';
  estHours: number;
  slug: string;
  subjectSlug: string;
  href: string;
}

// Planner syllabus is generated from the notes manifest (157 real chapters,
// Class 9-12) so tracker, notes and dashboard always agree.
import { SUBJECT_BUNDLES } from '@/scripts/notes-manifest.mjs';

const SYLLABUS_SUBJECT_LABEL: Record<string, SyllabusChapter['subject']> = {
  Physics: 'Physics',
  Chemistry: 'Chemistry',
  Mathematics: 'Maths',
  Maths: 'Maths',
  Biology: 'Biology',
  Science: 'Science',
  'Social Science': 'Social Science',
  English: 'English',
  History: 'History',
  'Political Science': 'Political Science',
  Geography: 'Geography',
  Economics: 'Economics',
  Psychology: 'Psychology',
  Sociology: 'Sociology',
  Accountancy: 'Accountancy',
  'Business Studies': 'Business Studies',
  Hindi: 'Hindi',
  Sanskrit: 'Sanskrit',
};

const SYLLABUS_EST_HOURS: Record<SyllabusChapter['weightage'], number> = {
  High: 10,
  Medium: 7,
  Foundation: 5,
};

export const SYLLABUS_CHAPTERS: SyllabusChapter[] = (
  SUBJECT_BUNDLES as Array<{
    bundleKey: string;
    classGrade: 9 | 10 | 11 | 12;
    subjectSlug: string;
    chapters: Array<{
      id: string;
      slug: string;
      classGrade: 9 | 10 | 11 | 12;
      subjectSlug: string;
      subject: string;
      title: string;
      weightage: 'High' | 'Medium' | 'Foundation';
    }>;
  }>
)
  // ICSE/ISC bundles are separate tracks; keep the planner on the main
  // CBSE/JEE/NEET syllabus so its denominator stays meaningful.
  .filter((bundle) => !bundle.bundleKey.includes('icse') && !bundle.bundleKey.startsWith('class-12-isc-') && !bundle.bundleKey.startsWith('class-10-up-') && !bundle.bundleKey.startsWith('class-10-mh-'))
  .flatMap((bundle) =>
    bundle.chapters.map((ch) => ({
      id: ch.id,
      subject: SYLLABUS_SUBJECT_LABEL[ch.subject] ?? 'Science',
      classGrade: ch.classGrade,
      title: ch.title,
      weightage: ch.weightage,
      estHours: SYLLABUS_EST_HOURS[ch.weightage] ?? 6,
      slug: ch.slug,
      subjectSlug: ch.subjectSlug,
      href: `/notes/class-${ch.classGrade}/${ch.subjectSlug}/${ch.slug}`,
    })),
  );

/** Old condensed planner ids (pre-expansion syllabus) → real chapter ids.
 *  Used to migrate progress already saved in students' browsers. */
export const LEGACY_CHAPTER_MAP: Record<string, string> = {
  'phy-kinematics': 'c11-physics-2-motion-in-a-straight-line',
  'phy-laws': 'c11-physics-4-laws-of-motion',
  'phy-wep': 'c11-physics-5-work-energy-and-power',
  'phy-rotational': 'c11-physics-6-system-of-particles-and-rotational-motion',
  'phy-gravitation': 'c11-physics-7-gravitation',
  'phy-thermo': 'c11-physics-11-thermodynamics',
  'phy-shm-waves': 'c11-physics-13-oscillations',
  'phy-electro': 'c12-physics-2-electrostatic-potential-and-capacitance',
  'phy-current': 'c12-physics-3-current-electricity',
  'phy-magnetism': 'c12-physics-4-moving-charges-and-magnetism',
  'phy-emi-ac': 'c12-physics-6-electromagnetic-induction',
  'phy-optics': 'c12-physics-9-ray-optics-and-optical-instruments',
  'phy-modern': 'c12-physics-11-dual-nature-of-radiation-and-matter',
  'chem-mole': 'c11-chemistry-1-some-basic-concepts-of-chemistry',
  'chem-atomic': 'c11-chemistry-2-structure-of-atom',
  'chem-bonding': 'c11-chemistry-4-chemical-bonding-and-molecular-structure',
  'chem-thermo': 'c11-chemistry-5-thermodynamics-chemistry',
  'chem-equil': 'c11-chemistry-6-equilibrium',
  'chem-goc': 'c11-chemistry-8-organic-chemistry-basic-principles-and-techniques',
  'chem-hydrocarbons': 'c11-chemistry-9-hydrocarbons',
  'chem-solutions': 'c12-chemistry-1-solutions',
  'chem-electrochem': 'c12-chemistry-2-electrochemistry',
  'chem-kinetics': 'c12-chemistry-3-chemical-kinetics',
  'chem-dfblock': 'c12-chemistry-4-the-d-and-f-block-elements',
  'chem-coord': 'c12-chemistry-5-coordination-compounds',
  'chem-carbonyl': 'c12-chemistry-8-aldehydes-ketones-and-carboxylic-acids',
  'chem-amines-bio': 'c12-chemistry-9-amines',
  'math-quad': 'c11-mathematics-4-complex-numbers-and-quadratic-equations',
  'math-trig': 'c11-mathematics-3-trigonometric-functions',
  'math-pnc-bin': 'c11-mathematics-6-permutations-and-combinations',
  'math-conic': 'c11-mathematics-10-conic-sections',
  'math-limits': 'c12-mathematics-5-continuity-and-differentiability',
  'math-aod': 'c12-mathematics-6-application-of-derivatives',
  'math-matrices': 'c12-mathematics-3-matrices',
  'math-calculus': 'c12-mathematics-7-integrals',
  'math-vectors': 'c12-mathematics-10-vector-algebra',
  'math-prob': 'c12-mathematics-13-probability-class-12',
  'bio-class': 'c11-biology-2-biological-classification',
  'bio-cell': 'c11-biology-8-cell-the-unit-of-life',
  'bio-plant': 'c11-biology-11-photosynthesis-in-higher-plants',
  'bio-human': 'c11-biology-18-neural-control-and-coordination',
  'bio-repro': 'c12-biology-2-human-reproduction',
  'bio-genetics': 'c12-biology-5-molecular-basis-of-inheritance',
  'bio-health': 'c12-biology-7-human-health-and-disease',
  'bio-biotech': 'c12-biology-9-biotechnology-principles-and-processes',
  'bio-ecology': 'c12-biology-11-organisms-and-populations',
};

export interface BlogArticleTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface BlogArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: BlogArticleTable;
}

export interface BlogFAQItem {
  question: string;
  answer: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category:
    | 'JEE Main'
    | 'NEET'
    | 'JEE Advanced'
    | 'Resources'
    | 'Study Plans'
    | 'Board Exams'
    | 'Study Habits'
    | 'Mindset & Future';
  tags: string[];
  featured: boolean;
  keyTakeaway: string;
  sections: BlogArticleSection[];
  faqs?: BlogFAQItem[];
}

import { BLOG_POSTS_DATA } from './blog-posts-data';

export const BLOG_POSTS: BlogPost[] = BLOG_POSTS_DATA;
export interface GitHubMergedPDF {
  id: string;
  classGrade: 9 | 10 | 11;
  subject: string;
  title: string;
  url: string;
  sourceRepo: string;
}

export const GITHUB_MERGED_NCERT_PDFS: GitHubMergedPDF[] = [
  { id: 'gh-9-sci', classGrade: 9, subject: 'Science', title: 'Class 9 Science — Complete Merged Textbook', url: 'https://raw.githubusercontent.com/avallark/NCERT-TextBooks/master/9/9th-Science.pdf', sourceRepo: 'avallark/NCERT-TextBooks' },
  { id: 'gh-9-sci-ex', classGrade: 9, subject: 'Science', title: 'Class 9 Science — NCERT Exemplar Problems', url: 'https://raw.githubusercontent.com/avallark/NCERT-TextBooks/master/9/9th-Science-Problems.pdf', sourceRepo: 'avallark/NCERT-TextBooks' },
  { id: 'gh-9-math', classGrade: 9, subject: 'Maths', title: 'Class 9 Mathematics — Complete Merged Textbook', url: 'https://raw.githubusercontent.com/avallark/NCERT-TextBooks/master/9/9th-Mathematics.pdf', sourceRepo: 'avallark/NCERT-TextBooks' },
  { id: 'gh-9-geo', classGrade: 9, subject: 'Social Science', title: 'Class 9 Contemporary India (Geography)', url: 'https://raw.githubusercontent.com/avallark/NCERT-TextBooks/master/9/9th-Contemporary-India.pdf', sourceRepo: 'avallark/NCERT-TextBooks' },
  { id: 'gh-9-pol', classGrade: 9, subject: 'Social Science', title: 'Class 9 Democratic Politics', url: 'https://raw.githubusercontent.com/avallark/NCERT-TextBooks/master/9/9th-Democratic-Politics.pdf', sourceRepo: 'avallark/NCERT-TextBooks' },
  { id: 'gh-9-eco', classGrade: 9, subject: 'Social Science', title: 'Class 9 Economics', url: 'https://raw.githubusercontent.com/avallark/NCERT-TextBooks/master/9/9th-Economics.pdf', sourceRepo: 'avallark/NCERT-TextBooks' },
  { id: 'gh-10-sci', classGrade: 10, subject: 'Science', title: 'Class 10 Science — Complete Merged Textbook', url: 'https://raw.githubusercontent.com/avallark/NCERT-TextBooks/master/10/10th-Science.pdf', sourceRepo: 'avallark/NCERT-TextBooks' },
  { id: 'gh-10-math', classGrade: 10, subject: 'Maths', title: 'Class 10 Mathematics — Complete Merged Textbook', url: 'https://raw.githubusercontent.com/avallark/NCERT-TextBooks/master/10/10th-Mathematics.pdf', sourceRepo: 'avallark/NCERT-TextBooks' },
  { id: 'gh-10-math-ex', classGrade: 10, subject: 'Maths', title: 'Class 10 Mathematics — NCERT Exemplar Problems', url: 'https://raw.githubusercontent.com/avallark/NCERT-TextBooks/master/10/10th-Mathematics-Problems.pdf', sourceRepo: 'avallark/NCERT-TextBooks' },
  { id: 'gh-10-geo', classGrade: 10, subject: 'Social Science', title: 'Class 10 Contemporary India II (Geography)', url: 'https://raw.githubusercontent.com/avallark/NCERT-TextBooks/master/10/10th-Contemporary-India-2.pdf', sourceRepo: 'avallark/NCERT-TextBooks' },
  { id: 'gh-10-pol', classGrade: 10, subject: 'Social Science', title: 'Class 10 Democratic Politics II', url: 'https://raw.githubusercontent.com/avallark/NCERT-TextBooks/master/10/10th-Democratic-Politics-2.pdf', sourceRepo: 'avallark/NCERT-TextBooks' },
  { id: 'gh-10-eco', classGrade: 10, subject: 'Social Science', title: 'Class 10 Understanding Economic Development', url: 'https://raw.githubusercontent.com/avallark/NCERT-TextBooks/master/10/10th-Understanding-Economic-Development.pdf', sourceRepo: 'avallark/NCERT-TextBooks' },
];

export interface GitHubChapterSet {
  id: string;
  classGrade: 9 | 10 | 11 | 12;
  subject: 'Physics' | 'Chemistry' | 'Maths' | 'Science';
  title: string;
  chapterCount: number;
  buildChapterUrl: (chapterNum: number) => string;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

export const GITHUB_NCERT_CHAPTER_SETS: GitHubChapterSet[] = [
  {
    id: 'ch-9-sci',
    classGrade: 9,
    subject: 'Science',
    title: 'Class 9 Science (Chapters 1–15)',
    chapterCount: 15,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-textbooks/main/physics/9/iesc1${pad2(n)}.pdf`,
  },
  {
    id: 'ch-9-math',
    classGrade: 9,
    subject: 'Maths',
    title: 'Class 9 Mathematics (Chapters 1–15)',
    chapterCount: 15,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-textbooks/main/math/9/iemh1${pad2(n)}.pdf`,
  },
  {
    id: 'ch-10-sci',
    classGrade: 10,
    subject: 'Science',
    title: 'Class 10 Science (Chapters 1–16)',
    chapterCount: 16,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-textbooks/main/physics/10/jesc1${pad2(n)}.pdf`,
  },
  {
    id: 'ch-10-math',
    classGrade: 10,
    subject: 'Maths',
    title: 'Class 10 Mathematics (Chapters 1–15)',
    chapterCount: 15,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-textbooks/main/math/10/jemh1${pad2(n)}.pdf`,
  },
  {
    id: 'ch-11-phy-1',
    classGrade: 11,
    subject: 'Physics',
    title: 'Class 11 Physics Part I (Chapters 1–8)',
    chapterCount: 8,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-textbooks/main/physics/11-1/keph1${pad2(n)}.pdf`,
  },
  {
    id: 'ch-11-phy-2',
    classGrade: 11,
    subject: 'Physics',
    title: 'Class 11 Physics Part II (Chapters 1–7)',
    chapterCount: 7,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-textbooks/main/physics/11-2/keph2${pad2(n)}.pdf`,
  },
  {
    id: 'ch-11-chem-2',
    classGrade: 11,
    subject: 'Chemistry',
    title: 'Class 11 Chemistry Part II (Chapters 1–7)',
    chapterCount: 7,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-textbooks/main/chemistry/11-2/kech2${pad2(n)}.pdf`,
  },
  {
    id: 'ch-11-math',
    classGrade: 11,
    subject: 'Maths',
    title: 'Class 11 Mathematics (Chapters 1–16)',
    chapterCount: 16,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-textbooks/main/math/11/kemh1${pad2(n)}.pdf`,
  },
  {
    id: 'ch-12-phy-1',
    classGrade: 12,
    subject: 'Physics',
    title: 'Class 12 Physics Part I (Chapters 1–8)',
    chapterCount: 8,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-textbooks/main/physics/12-1/leph1${pad2(n)}.pdf`,
  },
  {
    id: 'ch-12-phy-2',
    classGrade: 12,
    subject: 'Physics',
    title: 'Class 12 Physics Part II (Chapters 1–7)',
    chapterCount: 7,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-textbooks/main/physics/12-2/leph2${pad2(n)}.pdf`,
  },
  {
    id: 'ch-12-math-1',
    classGrade: 12,
    subject: 'Maths',
    title: 'Class 12 Mathematics Part I (Chapters 1–6)',
    chapterCount: 6,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-textbooks/main/math/12-1/lemh1${pad2(n)}.pdf`,
  },
  {
    id: 'ch-12-math-2',
    classGrade: 12,
    subject: 'Maths',
    title: 'Class 12 Mathematics Part II (Chapters 1–7)',
    chapterCount: 7,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-textbooks/main/math/12-2/lemh2${pad2(n)}.pdf`,
  },
];

export interface FullShiftPaper {
  slug: string;
  title: string;
  exam: 'JEE Main 2024' | 'JEE Main 2025' | 'JEE Main 2023' | 'JEE Main 2022' | 'JEE Main 2021' | 'JEE Main 2020' | 'JEE Advanced' | 'NEET UG' | 'BITSAT' | 'COMEDK' | 'MHT-CET' | 'CBSE Boards';
  shiftLabel: string;
  durationMin: number;
}

export const JEEHUB_SHIFT_PAPERS: FullShiftPaper[] = [
{ slug: 'jm23-10aprs2', title: 'JEE Main 2023 — 10 Apr Evening (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Evening Shift', durationMin: 120 },
{ slug: 'jm22-24juns2', title: 'JEE Main 2022 — 24 Jun Evening (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm22-24juns1', title: 'JEE Main 2022 — 24 Jun Morning (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm22-25juls2', title: 'JEE Main 2022 — 25 Jul Evening (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm22-25juls1', title: 'JEE Main 2022 — 25 Jul Morning (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm22-25juns2', title: 'JEE Main 2022 — 25 Jun Evening (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm22-25juns1', title: 'JEE Main 2022 — 25 Jun Morning (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm22-26juls2', title: 'JEE Main 2022 — 26 Jul Evening (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm22-26juls1', title: 'JEE Main 2022 — 26 Jul Morning (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm22-26juns2', title: 'JEE Main 2022 — 26 Jun Evening (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm22-26juns1', title: 'JEE Main 2022 — 26 Jun Morning (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm22-27juls2', title: 'JEE Main 2022 — 27 Jul Evening (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm22-27juls1', title: 'JEE Main 2022 — 27 Jul Morning (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm22-27juns2', title: 'JEE Main 2022 — 27 Jun Evening (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm22-27juns1', title: 'JEE Main 2022 — 27 Jun Morning (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm22-28juls2', title: 'JEE Main 2022 — 28 Jul Evening (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm22-28juls1', title: 'JEE Main 2022 — 28 Jul Morning (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm22-28juns2', title: 'JEE Main 2022 — 28 Jun Evening (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm22-28juns1', title: 'JEE Main 2022 — 28 Jun Morning (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm22-29juls2', title: 'JEE Main 2022 — 29 Jul Evening (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm22-29juls1', title: 'JEE Main 2022 — 29 Jul Morning (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm22-29juns2', title: 'JEE Main 2022 — 29 Jun Evening (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm22-29juns1', title: 'JEE Main 2022 — 29 Jun Morning (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm22-30juns1', title: 'JEE Main 2022 — 30 Jun Morning (MCQ Section)', exam: 'JEE Main 2022', shiftLabel: 'Morning Shift', durationMin: 120 },
{ slug: 'jm21-16mars2', title: 'JEE Main 2021 — 16 Mar Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
{ slug: 'jm20-2seps2', title: 'JEE Main 2020 — 2 Sep Evening (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm20-2seps1', title: 'JEE Main 2020 — 2 Sep Morning (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm20-3seps2', title: 'JEE Main 2020 — 3 Sep Evening (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm20-3seps1', title: 'JEE Main 2020 — 3 Sep Morning (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm20-4seps2', title: 'JEE Main 2020 — 4 Sep Evening (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm20-4seps1', title: 'JEE Main 2020 — 4 Sep Morning (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm20-5seps2', title: 'JEE Main 2020 — 5 Sep Evening (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm20-5seps1', title: 'JEE Main 2020 — 5 Sep Morning (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm20-6seps2', title: 'JEE Main 2020 — 6 Sep Evening (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm20-6seps1', title: 'JEE Main 2020 — 6 Sep Morning (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm20-7jans2', title: 'JEE Main 2020 — 7 Jan Evening (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm20-7jans1', title: 'JEE Main 2020 — 7 Jan Morning (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm20-8jans2', title: 'JEE Main 2020 — 8 Jan Evening (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm20-8jans1', title: 'JEE Main 2020 — 8 Jan Morning (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm20-9jans2', title: 'JEE Main 2020 — 9 Jan Evening (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm20-9jans1', title: 'JEE Main 2020 — 9 Jan Morning (MCQ Section)', exam: 'JEE Main 2020', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm21-16mars1', title: 'JEE Main 2021 — 16 Mar Morning (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm21-17mars2', title: 'JEE Main 2021 — 17 Mar Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm21-17mars1', title: 'JEE Main 2021 — 17 Mar Morning (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm21-18mars2', title: 'JEE Main 2021 — 18 Mar Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm21-18mars1', title: 'JEE Main 2021 — 18 Mar Morning (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm21-1seps2', title: 'JEE Main 2021 — 1 Sep Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm21-20juls2', title: 'JEE Main 2021 — 20 Jul Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm21-20juls1', title: 'JEE Main 2021 — 20 Jul Morning (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm21-22juls2', title: 'JEE Main 2021 — 22 Jul Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm21-24febs2', title: 'JEE Main 2021 — 24 Feb Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm21-24febs1', title: 'JEE Main 2021 — 24 Feb Morning (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm21-25febs2', title: 'JEE Main 2021 — 25 Feb Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm21-25febs1', title: 'JEE Main 2021 — 25 Feb Morning (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm21-25juls2', title: 'JEE Main 2021 — 25 Jul Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm21-25juls1', title: 'JEE Main 2021 — 25 Jul Morning (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm21-26augs2', title: 'JEE Main 2021 — 26 Aug Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm21-26augs1', title: 'JEE Main 2021 — 26 Aug Morning (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm21-26febs2', title: 'JEE Main 2021 — 26 Feb Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm21-26febs1', title: 'JEE Main 2021 — 26 Feb Morning (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm21-27augs2', title: 'JEE Main 2021 — 27 Aug Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm21-27augs1', title: 'JEE Main 2021 — 27 Aug Morning (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm21-27juls2', title: 'JEE Main 2021 — 27 Jul Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm21-27juls1', title: 'JEE Main 2021 — 27 Jul Morning (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm21-31augs2', title: 'JEE Main 2021 — 31 Aug Evening (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm21-31augs1', title: 'JEE Main 2021 — 31 Aug Morning (MCQ Section)', exam: 'JEE Main 2021', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm23-10aprs1', title: 'JEE Main 2023 — 10 Apr Morning (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm23-11aprs2', title: 'JEE Main 2023 — 11 Apr Evening (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm23-11aprs1', title: 'JEE Main 2023 — 11 Apr Morning (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm23-12aprs1', title: 'JEE Main 2023 — 12 Apr Morning (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm23-13aprs2', title: 'JEE Main 2023 — 13 Apr Evening (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm23-13aprs1', title: 'JEE Main 2023 — 13 Apr Morning (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm23-15aprs1', title: 'JEE Main 2023 — 15 Apr Morning (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm23-1febs2', title: 'JEE Main 2023 — 1 Feb Evening (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm23-1febs1', title: 'JEE Main 2023 — 1 Feb Morning (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm23-24jans2', title: 'JEE Main 2023 — 24 Jan Evening (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm23-24jans1', title: 'JEE Main 2023 — 24 Jan Morning (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm23-25jans2', title: 'JEE Main 2023 — 25 Jan Evening (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm23-25jans1', title: 'JEE Main 2023 — 25 Jan Morning (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm23-29jans2', title: 'JEE Main 2023 — 29 Jan Evening (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm23-29jans1', title: 'JEE Main 2023 — 29 Jan Morning (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm23-30jans2', title: 'JEE Main 2023 — 30 Jan Evening (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm23-30jans1', title: 'JEE Main 2023 — 30 Jan Morning (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm23-31jans2', title: 'JEE Main 2023 — 31 Jan Evening (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm23-31jans1', title: 'JEE Main 2023 — 31 Jan Morning (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm23-6aprs2', title: 'JEE Main 2023 — 6 Apr Evening (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm23-6aprs1', title: 'JEE Main 2023 — 6 Apr Morning (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm23-8aprs2', title: 'JEE Main 2023 — 8 Apr Evening (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm23-8aprs1', title: 'JEE Main 2023 — 8 Apr Morning (MCQ Section)', exam: 'JEE Main 2023', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: '27s1', title: 'JEE Main 2024 — 27 Jan Shift 1', exam: 'JEE Main 2024', shiftLabel: 'Morning Shift', durationMin: 180 },
  { slug: '27s2', title: 'JEE Main 2024 — 27 Jan Shift 2', exam: 'JEE Main 2024', shiftLabel: 'Evening Shift', durationMin: 180 },
  { slug: '29s1', title: 'JEE Main 2024 — 29 Jan Shift 1', exam: 'JEE Main 2024', shiftLabel: 'Morning Shift', durationMin: 180 },
  { slug: '29s2', title: 'JEE Main 2024 — 29 Jan Shift 2', exam: 'JEE Main 2024', shiftLabel: 'Evening Shift', durationMin: 180 },
  { slug: '30s1', title: 'JEE Main 2024 — 30 Jan Shift 1', exam: 'JEE Main 2024', shiftLabel: 'Morning Shift', durationMin: 180 },
  { slug: '30s2', title: 'JEE Main 2024 — 30 Jan Shift 2', exam: 'JEE Main 2024', shiftLabel: 'Evening Shift', durationMin: 180 },
  { slug: '31s1', title: 'JEE Main 2024 — 31 Jan Shift 1', exam: 'JEE Main 2024', shiftLabel: 'Morning Shift', durationMin: 180 },
  { slug: '31s2', title: 'JEE Main 2024 — 31 Jan Shift 2', exam: 'JEE Main 2024', shiftLabel: 'Evening Shift', durationMin: 180 },
  { slug: '1s1', title: 'JEE Main 2024 — 01 Feb Shift 1', exam: 'JEE Main 2024', shiftLabel: 'Morning Shift', durationMin: 180 },
  { slug: '1s2', title: 'JEE Main 2024 — 01 Feb Shift 2', exam: 'JEE Main 2024', shiftLabel: 'Evening Shift', durationMin: 180 },
{ slug: 'jm25-22jans2', title: 'JEE Main 2025 — 22 Jan Evening (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm25-22jans1', title: 'JEE Main 2025 — 22 Jan Morning (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm25-23jans2', title: 'JEE Main 2025 — 23 Jan Evening (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm25-23jans1', title: 'JEE Main 2025 — 23 Jan Morning (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm25-24jans2', title: 'JEE Main 2025 — 24 Jan Evening (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm25-24jans1', title: 'JEE Main 2025 — 24 Jan Morning (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm25-28jans2', title: 'JEE Main 2025 — 28 Jan Evening (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm25-28jans1', title: 'JEE Main 2025 — 28 Jan Morning (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm25-29jans2', title: 'JEE Main 2025 — 29 Jan Evening (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm25-29jans1', title: 'JEE Main 2025 — 29 Jan Morning (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm25-2aprs2', title: 'JEE Main 2025 — 2 Apr Evening (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm25-2aprs1', title: 'JEE Main 2025 — 2 Apr Morning (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm25-3aprs2', title: 'JEE Main 2025 — 3 Apr Evening (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm25-3aprs1', title: 'JEE Main 2025 — 3 Apr Morning (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm25-4aprs2', title: 'JEE Main 2025 — 4 Apr Evening (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm25-4aprs1', title: 'JEE Main 2025 — 4 Apr Morning (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm25-7aprs2', title: 'JEE Main 2025 — 7 Apr Evening (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'jm25-7aprs1', title: 'JEE Main 2025 — 7 Apr Morning (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Morning Shift', durationMin: 120 },
  { slug: 'jm25-8aprs2', title: 'JEE Main 2025 — 8 Apr Evening (MCQ Section)', exam: 'JEE Main 2025', shiftLabel: 'Evening Shift', durationMin: 120 },
  { slug: 'adv2025p1', title: 'JEE Advanced 2025 Paper 1 (39 Qs: MCQ+Numerical; multi-correct excluded)', exam: 'JEE Advanced', shiftLabel: 'IIT Paper 1', durationMin: 180 },
  { slug: 'adv2025p2', title: 'JEE Advanced 2025 Paper 2 (35 Qs: MCQ+Numerical; multi-correct + 1 bonus excluded)', exam: 'JEE Advanced', shiftLabel: 'IIT Paper 2', durationMin: 180 },
  { slug: 'jee-advance-2023', title: 'JEE Advanced 2023 — Practice Set (35 Qs)', exam: 'JEE Advanced', shiftLabel: 'IIT Paper', durationMin: 180 },
  { slug: 'neet-2023', title: 'NEET UG Official Question Set', exam: 'NEET UG', shiftLabel: 'Medical Entrance', durationMin: 200 },
  { slug: 'bitsat-2022', title: 'BITSAT 2022 Full Paper', exam: 'BITSAT', shiftLabel: 'BITS Pilani', durationMin: 180 },
  { slug: 'comedk-2023', title: 'COMEDK UGET 2023 Paper', exam: 'COMEDK', shiftLabel: 'Engineering', durationMin: 180 },
  { slug: 'mht-cet-2023', title: 'MHT-CET 2023 Full Paper', exam: 'MHT-CET', shiftLabel: 'State CET', durationMin: 180 },
  { slug: 'cbse10-sci-sqp2025', title: 'CBSE Class X Science — SQP 2025-26 MCQs (16 extracted)', exam: 'CBSE Boards', shiftLabel: 'Official Sample Paper', durationMin: 45 },
  { slug: 'cbse10-math-sqp2025', title: 'CBSE Class X Maths Std — SQP 2025-26 MCQs (11 extracted)', exam: 'CBSE Boards', shiftLabel: 'Official Sample Paper', durationMin: 45 },
  { slug: 'cbse10-sci-prev2025', title: 'CBSE Class X Science — Board Paper 2025 Set 31/1/1 MCQs (17 extracted, MS-verified)', exam: 'CBSE Boards', shiftLabel: 'Official Previous Paper', durationMin: 30 },
  { slug: 'cbse10-math-prev2024', title: 'CBSE Class X Maths Std — Board Paper 2024 Set 30/2/1 MCQs (7 extracted, MS-verified)', exam: 'CBSE Boards', shiftLabel: 'Official Previous Paper', durationMin: 20 },
// CBSE Class XII SQP 2025-26 candidate catalog entries (generated by scripts/extract-board-sqp12.py; paste into lib/catalog.ts SQP array)
  { slug: 'cbse12-phy-sqp2025', title: 'CBSE Class XII Physics — SQP 2025-26 MCQs (10 extracted)', exam: 'CBSE Boards', shiftLabel: 'Official Sample Paper', durationMin: 45 },
  { slug: 'cbse12-chem-sqp2025', title: 'CBSE Class XII Chemistry — SQP 2025-26 MCQs (12 extracted)', exam: 'CBSE Boards', shiftLabel: 'Official Sample Paper', durationMin: 45 },
  { slug: 'cbse12-bio-sqp2025', title: 'CBSE Class XII Biology — SQP 2025-26 MCQs (15 extracted)', exam: 'CBSE Boards', shiftLabel: 'Official Sample Paper', durationMin: 45 },
  { slug: 'cbse12-math-sqp2025', title: 'CBSE Class XII Mathematics — SQP 2025-26 MCQs (6 extracted)', exam: 'CBSE Boards', shiftLabel: 'Official Sample Paper', durationMin: 45 },
];

export interface TenthNoteEntry {
  title: string;
  subject: 'Physics' | 'Chemistry' | 'Biology' | 'Maths' | 'English';
  rawUrl: string;
}

export const TENTHNOTES_CURATED: TenthNoteEntry[] = [
  { title: 'Light — Reflection and Refraction', subject: 'Physics', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Physics/Light%20-%20Reflection%20and%20Refraction.md' },
  { title: 'Mirror Formula & Spherical Mirrors', subject: 'Physics', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Physics/Mirror%20Formula.md' },
  { title: 'Lens Formula & Magnification', subject: 'Physics', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Physics/Lens%20Formula.md' },
  { title: 'Electricity & Ohm’s Law', subject: 'Physics', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Physics/Electricity.md' },
  { title: 'Combination of Resistors & Power', subject: 'Physics', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Physics/Combination%20of%20Resistors.md' },
  { title: 'Heating Effect of Electric Current', subject: 'Physics', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Physics/Heating%20Effect%20of%20Electric%20Current.md' },
  { title: 'Magnetic Effects of Electric Current', subject: 'Physics', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Physics/Magnetic%20Effect%20of%20Electric%20Current.md' },
  { title: 'Fleming’s Left Hand Rule', subject: 'Physics', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Physics/Fleming%27s%20Left%20Hand%20Rule.md' },
  { title: 'The Human Eye and Colourful World', subject: 'Physics', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Physics/The%20Human%20Eye%20and%20The%20Colorful%20World.md' },
  { title: 'Defects of Vision (Myopia & Hypermetropia)', subject: 'Physics', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Physics/Defects%20of%20Vision.md' },
  { title: 'Types of Chemical Reactions', subject: 'Chemistry', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Chemistry/Types%20of%20Chemical%20Reactions.md' },
  { title: 'Acids, Bases and Salts', subject: 'Chemistry', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Chemistry/Acids%2C%20Bases%20and%20Salts.md' },
  { title: 'pH Scale & Important Salts', subject: 'Chemistry', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Chemistry/pH.md' },
  { title: 'Metals and Non-Metals', subject: 'Chemistry', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Chemistry/Metals%20and%20Non-Metals.md' },
  { title: 'Reactivity Series & Extraction of Metals', subject: 'Chemistry', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Chemistry/Reactivity%20Series.md' },
  { title: 'Functional Groups & Hydrocarbons', subject: 'Chemistry', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Chemistry/Functional%20Groups%20of%20Carbon%20Compounds.md' },
  { title: 'Esterification, Saponification & Soaps', subject: 'Chemistry', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Chemistry/Esterification.md' },
  { title: 'Life Processes & Nutrition Overview', subject: 'Biology', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Biology/Life%20Processes.md' },
  { title: 'Photosynthesis & Autotrophic Nutrition', subject: 'Biology', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Biology/Photosynthesis.md' },
  { title: 'Heart & Transportation in Humans', subject: 'Biology', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Biology/Heart.md' },
  { title: 'Nephron & Human Excretion', subject: 'Biology', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Biology/Nephron.md' },
  { title: 'Human Brain & Control & Coordination', subject: 'Biology', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Biology/Human%20Brain.md' },
  { title: 'Mendel’s Laws of Inheritance', subject: 'Biology', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Science/Biology/Mendel%27s%20Laws%20of%20Inheritance.md' },
  { title: 'Real Numbers & Fundamental Theorem', subject: 'Maths', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Math/Real%20Numbers.md' },
  { title: 'Quadratic Equations & Nature of Roots', subject: 'Maths', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Math/Quadratic%20Equations.md' },
  { title: 'Trigonometric Identities', subject: 'Maths', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Math/Trigonometric%20Identities.md' },
  { title: 'Arithmetic Progressions', subject: 'Maths', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Math/Arithmetic%20Progressions.md' },
  { title: 'Coordinate Geometry', subject: 'Maths', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/Math/Coordinate%20Geometry.md' },
  { title: 'Poetic Devices & Literary Figures', subject: 'English', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/English/Poetic%20Devices.md' },
  { title: 'Letter to the Editor (Board Format)', subject: 'English', rawUrl: 'https://raw.githubusercontent.com/moiSentineL/tenthnotes/v4/content/English/Letter%20to%20Editor.md' },
];

export interface ExemplarSet {
  id: string;
  classGrade: 9 | 10 | 11 | 12;
  subject: 'Science & Maths' | 'Physics';
  title: string;
  chapterCount: number;
  buildChapterUrl: (chapterNum: number) => string;
}

export const GITHUB_EXEMPLAR_SETS: ExemplarSet[] = [
  {
    id: 'ex-9',
    classGrade: 9,
    subject: 'Science & Maths',
    title: 'Class 9 NCERT Exemplar Problems (Units 1–17)',
    chapterCount: 17,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-exemplar/main/9/ieep2${pad2(n)}.pdf`,
  },
  {
    id: 'ex-10',
    classGrade: 10,
    subject: 'Science & Maths',
    title: 'Class 10 NCERT Exemplar Problems (Units 1–16)',
    chapterCount: 16,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-exemplar/main/10/jeep2${pad2(n)}.pdf`,
  },
  {
    id: 'ex-11',
    classGrade: 11,
    subject: 'Physics',
    title: 'Class 11 NCERT Exemplar Problems (Units 1–18)',
    chapterCount: 18,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-exemplar/main/11/keep2${pad2(n)}.pdf`,
  },
  {
    id: 'ex-12',
    classGrade: 12,
    subject: 'Physics',
    title: 'Class 12 NCERT Exemplar Problems (Units 1–17)',
    chapterCount: 17,
    buildChapterUrl: (n) => `https://raw.githubusercontent.com/gadepall/ncert-exemplar/main/12/leep2${pad2(n)}.pdf`,
  },
];

export interface OpenTextbook {
  id: string;
  provider: 'NIOS Official' | 'OpenStax (CC BY-NC-SA 4.0)';
  subject: 'Physics' | 'Chemistry' | 'Maths' | 'Biology';
  title: string;
  desc: string;
  url: string;
  inlinePdf: boolean;
  /** Which CrazyLearners track/chapters this open textbook supports (link-out only). */
  mapsTo?: string;
}

export const OPEN_REFERENCE_TEXTBOOKS: OpenTextbook[] = [
  {
    id: 'nios-phy-1',
    provider: 'NIOS Official',
    subject: 'Physics',
    title: 'NIOS Senior Secondary Physics — Book 1 (Code 312)',
    desc: 'Govt. of India self-study Class 11–12 Physics covering Mechanics, Properties of Matter, and Thermodynamics.',
    url: 'https://www.nios.ac.in/media/documents/SrSec312NEW/312_E_book1.pdf',
    inlinePdf: true,
  },
  {
    id: 'nios-phy-2',
    provider: 'NIOS Official',
    subject: 'Physics',
    title: 'NIOS Senior Secondary Physics — Book 2 (Code 312)',
    desc: 'Electricity, Magnetism, Optics, and Dual Nature of Matter explained clearly for independent learners.',
    url: 'https://www.nios.ac.in/media/documents/SrSec312NEW/312_E_book2.pdf',
    inlinePdf: true,
  },
  {
    id: 'nios-chem-1',
    provider: 'NIOS Official',
    subject: 'Chemistry',
    title: 'NIOS Senior Secondary Chemistry — Book 1 (Code 313)',
    desc: 'Atomic Structure, Chemical Bonding, States of Matter, Thermodynamics, and Equilibrium.',
    url: 'https://www.nios.ac.in/media/documents/SrSec313NEW/313_E_book1.pdf',
    inlinePdf: true,
  },
  {
    id: 'nios-chem-2',
    provider: 'NIOS Official',
    subject: 'Chemistry',
    title: 'NIOS Senior Secondary Chemistry — Book 2 (Code 313)',
    desc: 'Electrochemistry, Coordination Compounds, Organic Functional Groups, and Biomolecules.',
    url: 'https://www.nios.ac.in/media/documents/SrSec313NEW/313_E_book2.pdf',
    inlinePdf: true,
  },
  {
    id: 'nios-math-1',
    provider: 'NIOS Official',
    subject: 'Maths',
    title: 'NIOS Senior Secondary Mathematics — Book 1 (Code 311)',
    desc: 'Sets, Relations, Trigonometry, Complex Numbers, Sequences, and Straight Lines.',
    url: 'https://www.nios.ac.in/media/documents/SrSec311NEW/311_E_book1.pdf',
    inlinePdf: true,
  },
  {
    id: 'nios-math-2',
    provider: 'NIOS Official',
    subject: 'Maths',
    title: 'NIOS Senior Secondary Mathematics — Book 2 (Code 311)',
    desc: 'Limits, Continuity, Differentiation, Integration, Vectors & Differential Equations.',
    url: 'https://www.nios.ac.in/media/documents/SrSec311NEW/311_E_book2.pdf',
    inlinePdf: true,
  },
  {
    id: 'openstax-phy-1',
    provider: 'OpenStax (CC BY-NC-SA 4.0)',
    subject: 'Physics',
    title: 'University Physics Volume 1 — Mechanics, Sound & Thermo',
    desc: 'Peer-reviewed open textbook (Rice University) — deep calculus-based Physics supplement for JEE Advanced. Read free at OpenStax; content stays under its licence.',
    url: 'https://openstax.org/books/university-physics-volume-1',
    inlinePdf: false,
    mapsTo: 'JEE track · Class 11 Physics (Mechanics, SHM, Thermo)',
  },
  {
    id: 'openstax-calc-1',
    provider: 'OpenStax (CC BY-NC-SA 4.0)',
    subject: 'Maths',
    title: 'Calculus Volume 1 — OpenStax Complete Reference',
    desc: 'Peer-reviewed Limits, Derivatives, Applications & Definite Integration textbook — read free at OpenStax under its licence.',
    url: 'https://openstax.org/books/calculus-volume-1',
    inlinePdf: false,
    mapsTo: 'JEE track · Class 12 Maths (Limits, AOD, Integrals)',
  },
  {
    id: 'openstax-chem-2e',
    provider: 'OpenStax (CC BY-NC-SA 4.0)',
    subject: 'Chemistry',
    title: 'Chemistry 2e — OpenStax Complete Reference',
    desc: 'Peer-reviewed General & Physical Chemistry textbook with worked examples — read free at OpenStax under its licence.',
    url: 'https://openstax.org/books/chemistry-2e',
    inlinePdf: false,
    mapsTo: 'JEE/NEET tracks · Physical Chemistry (Mole, Equilibrium, Thermo)',
  },
  {
    id: 'openstax-bio-2e',
    provider: 'OpenStax (CC BY-NC-SA 4.0)',
    subject: 'Biology',
    title: 'Biology 2e — OpenStax Cell, Genetics & Physiology',
    desc: 'High-clarity diagrams complementing NCERT Class 11–12 Biology for NEET — read free at OpenStax under its licence.',
    url: 'https://openstax.org/books/biology-2e',
    inlinePdf: false,
    mapsTo: 'NEET track · Class 11–12 Biology (Cell, Genetics, Physiology)',
  },
];

export interface FormulaSheet {
  id: string;
  subject: 'Physics' | 'Chemistry' | 'Maths' | 'Biology';
  title: string;
  examFocus: string;
  formulas: string[];
  examTrap: string;
}

export const FORMULA_SHEETS: FormulaSheet[] = [
  {
    id: 'fs-electro',
    subject: 'Physics',
    title: 'Electrostatics, Gauss Law & Capacitors',
    examFocus: 'JEE Main & NEET (3–4 Qs)',
    formulas: [
      'Point charge field E = kq / r^2  |  Potential V = kq / r',
      'Electric flux Phi = E · A = q_enclosed / epsilon_0',
      'Infinite line charge E = lambda / (2 * pi * epsilon_0 * r)',
      'Infinite plane sheet E = sigma / (2 * epsilon_0)  (conductor surface: sigma / epsilon_0)',
      'Parallel plate capacitor C = K * epsilon_0 * A / d  |  U = 1/2 C V^2',
    ],
    examTrap: 'With battery disconnected, Q stays fixed (V decreases by K); with battery connected, V stays fixed (Q increases by K).',
  },
  {
    id: 'fs-rotational',
    subject: 'Physics',
    title: 'Rotational Motion, MOI & Rolling',
    examFocus: 'JEE Main & Advanced (2–3 Qs)',
    formulas: [
      'Parallel axis: I = I_cm + M d^2  |  Perpendicular axis (planar): I_z = I_x + I_y',
      'Solid sphere I_d = 2/5 MR^2  |  Hollow sphere I_d = 2/3 MR^2',
      'Solid cylinder/disc I = 1/2 MR^2  |  Ring I = MR^2  |  Rod (center) I = 1/12 ML^2',
      'Rolling acceleration down incline: a = g sin(theta) / (1 + k^2 / R^2)',
      'Angular momentum L = I * omega + r × (M v_cm)',
    ],
    examTrap: 'Perpendicular axis theorem ONLY applies to flat planar laminas, never to 3D solids like spheres or cylinders.',
  },
  {
    id: 'fs-modern-phy',
    subject: 'Physics',
    title: 'Modern Physics & Nuclear Physics',
    examFocus: 'JEE & NEET High-ROI (3 Qs)',
    formulas: [
      'Photon energy E(eV) ≈ 1240 / lambda(nm)',
      'Einstein Photoelectric Eq: K_max = e V_s = h nu - Phi_0',
      'Bohr radius r_n = 0.529 * n^2 / Z Angstrom  |  E_n = -13.6 * Z^2 / n^2 eV',
      'de Broglie electron lambda ≈ 12.27 / sqrt(V) Angstrom',
      'Radioactivity: N = N_0 e^(-lambda t),  T_(1/2) = ln(2) / lambda',
    ],
    examTrap: 'Doubling incident light intensity increases photocurrent, NOT stopping potential V_s or K_max.',
  },
  {
    id: 'fs-optics',
    subject: 'Physics',
    title: 'Ray Optics, Lenses & YDSE Wave Optics',
    examFocus: 'JEE & NEET (2–3 Qs)',
    formulas: [
      'Mirror: 1/v + 1/u = 1/f,  m = -v/u  |  Lens: 1/v - 1/u = 1/f,  m = v/u',
      'Lens maker: 1/f = (mu_rel - 1) * (1/R_1 - 1/R_2)',
      'Prism minimum deviation: mu = sin((A + delta_m)/2) / sin(A/2)',
      'YDSE fringe width: beta = lambda D / d  |  Max intensity I_max = (sqrt(I_1) + sqrt(I_2))^2',
    ],
    examTrap: 'Immersing a glass lens (mu = 1.5) in carbon disulphide (mu = 1.65) reverses its converging/diverging behavior.',
  },
  {
    id: 'fs-chem-equil',
    subject: 'Chemistry',
    title: 'Thermodynamics, Equilibrium & Electrochemistry',
    examFocus: 'JEE & NEET Physical Chem',
    formulas: [
      'Delta G = Delta H - T Delta S = -R T ln(K_eq) = -n F E°_cell',
      'Nernst Eq (298 K): E_cell = E°_cell - (0.0591 / n) * log10(Q)',
      'K_p = K_c (R T)^(Delta n_g)  |  pH + pOH = 14 (at 298 K)',
      'Buffer Henderson: pH = pK_a + log10([Salt] / [Acid])',
      'First-order kinetics: k = (2.303 / t) * log10(A_0 / A_t),  t_(1/2) = 0.693 / k',
    ],
    examTrap: 'For dilute strong acids around 10^-8 M, always include water H+ contribution (10^-7 M) so acid pH remains < 7 (~6.98).',
  },
  {
    id: 'fs-chem-goc',
    subject: 'Chemistry',
    title: 'GOC Stability, Carbocations & Substitution Rules',
    examFocus: 'JEE & NEET Organic Backbone',
    formulas: [
      'Carbocation & Free radical stability: 3° > 2° > 1° > CH3+ (Resonance > Hyperconjugation > Inductive)',
      'SN1 rate ∝ Carbocation stability (polar protic solvent, racemization)',
      'SN2 rate ∝ 1 / Steric hindrance: CH3 > 1° > 2° >> 3° (polar aprotic DMSO/acetone, Walden inversion)',
      'Aromaticity (Huckel): Planar, conjugated, cyclic, (4n + 2) pi electrons',
    ],
    examTrap: 'Bridgehead bicyclic halides resist BOTH SN1 (planar carbocation impossible) and SN2 (backside attack blocked).',
  },
  {
    id: 'fs-math-calculus',
    subject: 'Maths',
    title: 'Definite Integration & Differential Equations',
    examFocus: 'JEE Main & Adv (4–5 Qs)',
    formulas: [
      'King Property: int_a^b f(x) dx = int_a^b f(a + b - x) dx',
      'Leibniz Differentiation under Integral: d/dx int_g(x)^h(x) f(t) dt = f(h) h\' - f(g) g\'',
      'Wallis Formula int_0^(pi/2) sin^n(x) dx = [(n-1)(n-3)... / n(n-2)...] * (pi/2 if n even, else 1)',
      'Linear ODE dy/dx + Py = Q: Integrating Factor IF = e^(int P dx), Soln: y*IF = int (Q*IF) dx + C',
    ],
    examTrap: 'When applying King’s property with even/odd symmetry around pi/2, verify continuity across the interval before collapsing limits.',
  },
  {
    id: 'fs-math-vectors',
    subject: 'Maths',
    title: 'Vectors, 3D Lines, Planes & Matrices',
    examFocus: 'JEE Main Highest Weightage (4–5 Qs)',
    formulas: [
      'Skew lines shortest distance: d = |(a_2 - a_1) · (b_1 × b_2)| / |b_1 × b_2|',
      'Point P(x_1, y_1, z_1) to plane ax + by + cz + d = 0: |ax_1 + by_1 + cz_1 + d| / sqrt(a^2 + b^2 + c^2)',
      'Vector triple product: a × (b × c) = (a · c) b - (a · b) c',
      '|adj(A)| = |A|^(n - 1)  |  A * adj(A) = |A| I_n',
    ],
    examTrap: 'For parallel lines (b_1 × b_2 = 0), switch to |(a_2 - a_1) × b| / |b| instead of dividing by zero.',
  },
  {
    id: 'fs-bio-physio',
    subject: 'Biology',
    title: 'NEET Human Physiology Constants & NCERT Facts',
    examFocus: 'NEET Biology (12–14 Qs)',
    formulas: [
      'Cardiac cycle = 0.8 s (72 bpm)  |  Stroke Volume ≈ 70 mL  |  Cardiac Output ≈ 5040 mL/min',
      'ECG: P-wave = Atrial depolarization; QRS = Ventricular depolarization; T-wave = Repolarization',
      'GFR = 125 mL/min (180 L/day); ~99% filtrate reabsorbed; Counter-current creates 300 -> 1200 mOsmol/L gradient',
      'Tidal Volume = 500 mL  |  Residual Volume = 1100–1200 mL  |  Vital Capacity = IRV + TV + ERV',
    ],
    examTrap: 'Second heart sound "dub" marks closure of semilunar valves at onset of ventricular diastole, NOT AV valves ("lub").',
  },
  {
    id: 'fs-bio-genetics',
    subject: 'Biology',
    title: 'Molecular Genetics & Biotechnology Reference',
    examFocus: 'NEET Top Unit (14–16 Qs)',
    formulas: [
      'DNA pitch = 3.4 nm (10 bp/turn, 0.34 nm rise); Histone core octamer wraps ~200 bp in a nucleosome',
      'Start codon: AUG (Methionine)  |  Stop codons: UAA, UAG, UGA',
      'Lac Operon: lacZ -> beta-galactosidase; lacY -> permease; lacA -> transacetylase; Inducer = Allolactose',
      'EcoRI cuts 5\'-G|AATTC-3\'; pBR322 selection markers: ampR & tetR',
    ],
    examTrap: 'In transcription, template strand is read 3\'->5\' so mRNA synthesizes 5\'->3\' matching the coding strand (with U instead of T).',
  },
];


