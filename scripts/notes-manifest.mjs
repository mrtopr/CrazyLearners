/**
 * Official Verified Rationalized NCERT Class 9-12 Syllabus Manifest (251 Chapters)
 * Used by both runtime UI (`lib/chapter-notes.ts`) and batch generator/validator scripts.
 */

export const TRACK_CONFIG = [
  {
    slug: 'class-9',
    title: 'Class 9 Foundation',
    shortTitle: 'Class 9',
    description: 'Complete NCERT Class 9 Science, Mathematics, Social Science and English (Beehive prose + poetry) detailed readable notes, key formulas, solved examples, and 5-minute rapid revision sheets.',
    subjects: ['science', 'mathematics', 'socialscience', 'english'],
  },
  {
    slug: 'class-10',
    title: 'Class 10 Boards & Foundation',
    shortTitle: 'Class 10',
    description: 'Board-aligned NCERT Class 10 Science, Mathematics, Social Science and English (First Flight prose) complete readable notes, equations, diagrams-in-text, and rapid revision summaries.',
    subjects: ['science', 'mathematics', 'socialscience', 'english'],
  },
  {
    slug: 'class-11',
    title: 'Class 11 (Boards + JEE / NEET Core)',
    shortTitle: 'Class 11',
    description: 'Full NCERT Class 11 Physics, Chemistry, Mathematics, and Biology readable chapter notes with derivations, KaTeX formula sheets, and exam traps.',
    subjects: ['physics', 'chemistry', 'mathematics', 'biology'],
  },
  {
    slug: 'class-12',
    title: 'Class 12 (Boards + Entrance Mastery)',
    shortTitle: 'Class 12',
    description: 'Complete NCERT Class 12 Physics, Chemistry, Mathematics, and Biology readable notes, formulas, named reactions, and rapid revision cards.',
    subjects: ['physics', 'chemistry', 'mathematics', 'biology'],
  },
  {
    slug: 'jee',
    title: 'JEE Main & Advanced Track',
    shortTitle: 'JEE Track',
    description: 'High-weightage Class 11 & 12 Physics, Chemistry, and Mathematics chapter notes, formula compendiums, and JEE problem strategies.',
    subjects: ['physics', 'chemistry', 'mathematics'],
  },
  {
    slug: 'neet',
    title: 'NEET UG Medical Track',
    shortTitle: 'NEET Track',
    description: 'NCERT-first Class 11 & 12 Biology, Chemistry, and Physics chapter notes highlighting verbatim NTA lines, constants, and rapid recall sheets.',
    subjects: ['biology', 'chemistry', 'physics'],
  },
];

export const SUBJECT_LABELS = {
  science: 'Science',
  mathematics: 'Mathematics',
  physics: 'Physics',
  chemistry: 'Chemistry',
  biology: 'Biology',
  socialscience: 'Social Science',
  english: 'English',
};

const pad2 = (n) => String(n).padStart(2, '0');

function chEntry(bundleKey, classGrade, subjectSlug, chapterNumber, title, ncertBookCode, ncertChNum, weightage, examTags, extraPdfs = []) {
  const slug = title
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

  const additionalPdfs = [];
  if (ncertBookCode && ncertChNum) {
    additionalPdfs.push({
      label: `Official NCERT Chapter ${chapterNumber} PDF (${ncertBookCode})`,
      readerHref: `/reader?book=${ncertBookCode}&ch=${ncertChNum}&title=${encodeURIComponent(`Class ${classGrade} ${SUBJECT_LABELS[subjectSlug]} — ${title}`)}`,
      externalUrl: `https://ncert.nic.in/textbook/pdf/${ncertBookCode}${pad2(ncertChNum)}.pdf`,
    });
  }
  for (const p of extraPdfs) {
    additionalPdfs.push(p);
  }

  return {
    bundleKey,
    id: `c${classGrade}-${subjectSlug}-${chapterNumber}-${slug}`,
    slug,
    classGrade,
    subjectSlug,
    subject: SUBJECT_LABELS[subjectSlug],
    chapterNumber,
    title,
    weightage,
    examTags,
    ncertBookCode: ncertBookCode || null,
    ncertChNum: ncertChNum || null,
    additionalPdfs,
  };
}

export const SUBJECT_BUNDLES = [
  // ── CLASS 9 ──
  {
    bundleKey: 'class-9-science',
    classGrade: 9,
    subjectSlug: 'science',
    chapters: [
      chEntry('class-9-science', 9, 'science', 1, 'Matter in Our Surroundings', 'iesc1', 1, 'Foundation', ['CBSE', 'Foundation']),
      chEntry('class-9-science', 9, 'science', 2, 'Is Matter Around Us Pure', 'iesc1', 2, 'Foundation', ['CBSE', 'Foundation']),
      chEntry('class-9-science', 9, 'science', 3, 'Atoms and Molecules', 'iesc1', 3, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-science', 9, 'science', 4, 'Structure of the Atom', 'iesc1', 4, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-science', 9, 'science', 5, 'The Fundamental Unit of Life', 'iesc1', 5, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-science', 9, 'science', 6, 'Tissues', 'iesc1', 6, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-science', 9, 'science', 7, 'Motion', 'iesc1', 7, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-science', 9, 'science', 8, 'Force and Laws of Motion', 'iesc1', 8, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-science', 9, 'science', 9, 'Gravitation', 'iesc1', 9, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-science', 9, 'science', 10, 'Work and Energy', 'iesc1', 10, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-science', 9, 'science', 11, 'Sound', 'iesc1', 11, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-science', 9, 'science', 12, 'Improvement in Food Resources', 'iesc1', 12, 'Foundation', ['CBSE', 'Foundation']),
    ],
  },
  {
    bundleKey: 'class-9-mathematics',
    classGrade: 9,
    subjectSlug: 'mathematics',
    chapters: [
      chEntry('class-9-mathematics', 9, 'mathematics', 1, 'Number Systems', 'iemh1', 1, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-mathematics', 9, 'mathematics', 2, 'Polynomials', 'iemh1', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-mathematics', 9, 'mathematics', 3, 'Coordinate Geometry', 'iemh1', 3, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-mathematics', 9, 'mathematics', 4, 'Linear Equations in Two Variables', 'iemh1', 4, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-mathematics', 9, 'mathematics', 5, 'Introduction to Euclids Geometry', 'iemh1', 5, 'Foundation', ['CBSE', 'Foundation']),
      chEntry('class-9-mathematics', 9, 'mathematics', 6, 'Lines and Angles', 'iemh1', 6, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-mathematics', 9, 'mathematics', 7, 'Triangles', 'iemh1', 7, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-mathematics', 9, 'mathematics', 8, 'Quadrilaterals', 'iemh1', 8, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-mathematics', 9, 'mathematics', 9, 'Circles', null, null, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-mathematics', 9, 'mathematics', 10, 'Herons Formula', null, null, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-mathematics', 9, 'mathematics', 11, 'Surface Areas and Volumes', null, null, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-mathematics', 9, 'mathematics', 12, 'Statistics', null, null, 'Medium', ['CBSE', 'Foundation']),
    ],
  },
  {
    bundleKey: 'class-9-socialscience',
    classGrade: 9,
    subjectSlug: 'socialscience',
    chapters: [
      // History — India and the Contemporary World I (jess1)
      chEntry('class-9-socialscience', 9, 'socialscience', 1, 'The French Revolution', 'jess1', 1, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 2, 'Socialism in Europe and the Russian Revolution', 'jess1', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 3, 'Nazism and the Rise of Hitler', 'jess1', 3, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 4, 'Forest Society and Colonialism', 'jess1', 4, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 5, 'Pastoralists in the Modern World', 'jess1', 5, 'Foundation', ['CBSE', 'Foundation']),
      // Geography — Contemporary India I (jess2)
      chEntry('class-9-socialscience', 9, 'socialscience', 6, 'India Size and Location', 'jess2', 1, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 7, 'Physical Features of India', 'jess2', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 8, 'Drainage', 'jess2', 3, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 9, 'Climate', 'jess2', 4, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 10, 'Natural Vegetation and Wildlife', 'jess2', 5, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 11, 'Population', 'jess2', 6, 'Medium', ['CBSE', 'Foundation']),
      // Civics — Democratic Politics I (jess3)
      chEntry('class-9-socialscience', 9, 'socialscience', 12, 'What is Democracy Why Democracy', 'jess3', 1, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 13, 'Constitutional Design', 'jess3', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 14, 'Electoral Politics', 'jess3', 3, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 15, 'Working of Institutions', 'jess3', 4, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 16, 'Democratic Rights', 'jess3', 5, 'Medium', ['CBSE', 'Foundation']),
      // Economics — Economics I (jess4)
      chEntry('class-9-socialscience', 9, 'socialscience', 17, 'The Story of Village Palampur', 'jess4', 1, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 18, 'People as Resource', 'jess4', 2, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 19, 'Poverty as a Challenge', 'jess4', 3, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-socialscience', 9, 'socialscience', 20, 'Food Security in India', 'jess4', 4, 'High', ['CBSE', 'Foundation']),
    ],
  },

  {
    bundleKey: 'class-9-english',
    classGrade: 9,
    subjectSlug: 'english',
    chapters: [
      // Beehive prose units (iebe1 PDFs align unit-wise; CBSE Item Bank links iebe102 to The Sound of Music)
      chEntry('class-9-english', 9, 'english', 1, 'The Fun They Had', 'iebe1', 1, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 2, 'The Sound of Music', 'iebe1', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 3, 'The Little Girl', 'iebe1', 3, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 4, 'A Truly Beautiful Mind', 'iebe1', 4, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 5, 'The Snake and the Mirror', 'iebe1', 5, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 6, 'My Childhood', 'iebe1', 6, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 7, 'Reach for the Top', 'iebe1', 7, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 8, 'Kathmandu', 'iebe1', 8, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 9, 'If I Were You', 'iebe1', 9, 'Medium', ['CBSE', 'Foundation']),
      // Beehive poems (rationalised list), paired to prose-unit PDFs
      chEntry('class-9-english', 9, 'english', 10, 'The Road Not Taken (Poem)', 'iebe1', 1, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 11, 'Wind (Poem)', 'iebe1', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 12, 'Rain on the Roof (Poem)', 'iebe1', 3, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 13, 'The Lake Isle of Innisfree (Poem)', 'iebe1', 4, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 14, 'A Legend of the Northland (Poem)', 'iebe1', 5, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 15, 'No Men Are Foreign (Poem)', 'iebe1', 6, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 16, 'On Killing a Tree (Poem)', 'iebe1', 7, 'High', ['CBSE', 'Foundation']),
      chEntry('class-9-english', 9, 'english', 17, 'A Slumber Did My Spirit Seal (Poem)', 'iebe1', 8, 'Medium', ['CBSE', 'Foundation']),
      // Moments supplementary reader (no verified per-chapter NCERT PDF code; link to official book page)
      chEntry('class-9-english', 9, 'english', 18, 'The Lost Child', null, null, 'High', ['CBSE', 'Foundation'], [
        { label: 'Official NCERT Class 9 English Books', readerHref: '/ncert', externalUrl: 'https://ncert.nic.in/textbook.php?iebe1=1-8' },
      ]),
      chEntry('class-9-english', 9, 'english', 19, 'The Adventures of Toto', null, null, 'Medium', ['CBSE', 'Foundation'], [
        { label: 'Official NCERT Class 9 English Books', readerHref: '/ncert', externalUrl: 'https://ncert.nic.in/textbook.php?iebe1=1-8' },
      ]),
      chEntry('class-9-english', 9, 'english', 20, 'Iswaran the Storyteller', null, null, 'High', ['CBSE', 'Foundation'], [
        { label: 'Official NCERT Class 9 English Books', readerHref: '/ncert', externalUrl: 'https://ncert.nic.in/textbook.php?iebe1=1-8' },
      ]),
      chEntry('class-9-english', 9, 'english', 21, 'In the Kingdom of Fools', null, null, 'High', ['CBSE', 'Foundation'], [
        { label: 'Official NCERT Class 9 English Books', readerHref: '/ncert', externalUrl: 'https://ncert.nic.in/textbook.php?iebe1=1-8' },
      ]),
      chEntry('class-9-english', 9, 'english', 22, 'The Happy Prince', null, null, 'Medium', ['CBSE', 'Foundation'], [
        { label: 'Official NCERT Class 9 English Books', readerHref: '/ncert', externalUrl: 'https://ncert.nic.in/textbook.php?iebe1=1-8' },
      ]),
      chEntry('class-9-english', 9, 'english', 23, 'The Last Leaf', null, null, 'High', ['CBSE', 'Foundation'], [
        { label: 'Official NCERT Class 9 English Books', readerHref: '/ncert', externalUrl: 'https://ncert.nic.in/textbook.php?iebe1=1-8' },
      ]),
      chEntry('class-9-english', 9, 'english', 24, 'A House Is Not a Home', null, null, 'Medium', ['CBSE', 'Foundation'], [
        { label: 'Official NCERT Class 9 English Books', readerHref: '/ncert', externalUrl: 'https://ncert.nic.in/textbook.php?iebe1=1-8' },
      ]),
      chEntry('class-9-english', 9, 'english', 25, 'The Beggar', null, null, 'Medium', ['CBSE', 'Foundation'], [
        { label: 'Official NCERT Class 9 English Books', readerHref: '/ncert', externalUrl: 'https://ncert.nic.in/textbook.php?iebe1=1-8' },
      ]),
      chEntry('class-9-english', 9, 'english', 26, 'The Eyes Are Not Here', null, null, 'High', ['CBSE', 'Foundation'], [
        { label: 'Official NCERT Class 9 English Books', readerHref: '/ncert', externalUrl: 'https://ncert.nic.in/textbook.php?iebe1=1-8' },
      ]),
    ],
  },

  // ── CLASS 10 ──
  {
    bundleKey: 'class-10-science',
    classGrade: 10,
    subjectSlug: 'science',
    chapters: [
      chEntry('class-10-science', 10, 'science', 1, 'Chemical Reactions and Equations', 'jesc1', 1, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-science', 10, 'science', 2, 'Acids Bases and Salts', 'jesc1', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-science', 10, 'science', 3, 'Metals and Non-Metals', 'jesc1', 3, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-science', 10, 'science', 4, 'Carbon and Its Compounds', 'jesc1', 4, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-science', 10, 'science', 5, 'Life Processes', 'jesc1', 5, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-science', 10, 'science', 6, 'Control and Coordination', 'jesc1', 6, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-science', 10, 'science', 7, 'How Do Organisms Reproduce', 'jesc1', 7, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-science', 10, 'science', 8, 'Heredity', 'jesc1', 8, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-science', 10, 'science', 9, 'Light Reflection and Refraction', 'jesc1', 9, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-science', 10, 'science', 10, 'The Human Eye and Colourful World', 'jesc1', 10, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-science', 10, 'science', 11, 'Electricity', 'jesc1', 11, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-science', 10, 'science', 12, 'Magnetic Effects of Electric Current', 'jesc1', 12, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-science', 10, 'science', 13, 'Our Environment', 'jesc1', 13, 'Foundation', ['CBSE', 'Foundation']),
    ],
  },
  {
    bundleKey: 'class-10-mathematics',
    classGrade: 10,
    subjectSlug: 'mathematics',
    chapters: [
      chEntry('class-10-mathematics', 10, 'mathematics', 1, 'Real Numbers', 'jemh1', 1, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-mathematics', 10, 'mathematics', 2, 'Polynomials', 'jemh1', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-mathematics', 10, 'mathematics', 3, 'Pair of Linear Equations in Two Variables', 'jemh1', 3, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-mathematics', 10, 'mathematics', 4, 'Quadratic Equations', 'jemh1', 4, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-mathematics', 10, 'mathematics', 5, 'Arithmetic Progressions', 'jemh1', 5, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-mathematics', 10, 'mathematics', 6, 'Triangles', 'jemh1', 6, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-mathematics', 10, 'mathematics', 7, 'Coordinate Geometry', 'jemh1', 7, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-mathematics', 10, 'mathematics', 8, 'Introduction to Trigonometry', 'jemh1', 8, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-mathematics', 10, 'mathematics', 9, 'Some Applications of Trigonometry', 'jemh1', 9, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-mathematics', 10, 'mathematics', 10, 'Circles', 'jemh1', 10, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-mathematics', 10, 'mathematics', 11, 'Areas Related to Circles', 'jemh1', 11, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-mathematics', 10, 'mathematics', 12, 'Surface Areas and Volumes', 'jemh1', 12, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-mathematics', 10, 'mathematics', 13, 'Statistics', 'jemh1', 13, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-mathematics', 10, 'mathematics', 14, 'Probability', 'jemh1', 14, 'Medium', ['CBSE', 'Foundation']),
    ],
  },
  {
    bundleKey: 'class-10-socialscience',
    classGrade: 10,
    subjectSlug: 'socialscience',
    chapters: [
      // History — India and the Contemporary World II (kess1)
      chEntry('class-10-socialscience', 10, 'socialscience', 1, 'Nationalism in India', 'kess1', 1, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 2, 'The Rise of Nationalism in Europe', 'kess1', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 3, 'The Making of a Global World', 'kess1', 3, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 4, 'The Age of Industrialisation', 'kess1', 4, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 5, 'Work Life and Leisure', 'kess1', 5, 'Foundation', ['CBSE', 'Foundation']),
      // Geography — Contemporary India II (kess2)
      chEntry('class-10-socialscience', 10, 'socialscience', 6, 'Resources and Development', 'kess2', 1, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 7, 'Forest and Wildlife Resources', 'kess2', 2, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 8, 'Water Resources', 'kess2', 3, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 9, 'Agriculture', 'kess2', 4, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 10, 'Industries', 'kess2', 5, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 11, 'Lifelines of National Economy', 'kess2', 6, 'Medium', ['CBSE', 'Foundation']),
      // Civics — Democratic Politics II (kess3)
      chEntry('class-10-socialscience', 10, 'socialscience', 12, 'Power Sharing', 'kess3', 1, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 13, 'Federalism', 'kess3', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 14, 'Gender Religion and Caste', 'kess3', 3, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 15, 'Political Parties', 'kess3', 4, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 16, 'Outcomes of Democracy', 'kess3', 5, 'Medium', ['CBSE', 'Foundation']),
      // Economics — Understanding Economic Development (kess4)
      chEntry('class-10-socialscience', 10, 'socialscience', 17, 'Sectors of the Indian Economy', 'kess4', 1, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 18, 'Money and Credit', 'kess4', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 19, 'Globalisation and the Indian Economy', 'kess4', 3, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-socialscience', 10, 'socialscience', 20, 'Sustainability of Development', 'kess4', 4, 'Medium', ['CBSE', 'Foundation']),
    ],
  },
  {
    bundleKey: 'class-10-english',
    classGrade: 10,
    subjectSlug: 'english',
    chapters: [
      // First Flight (prose units) — jeff1 chapter PDFs align 1:1 with prose order (verified: jeff106 = Mijbil the Otter)
      chEntry('class-10-english', 10, 'english', 1, 'A Letter to God', 'jeff1', 1, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 2, 'Nelson Mandela Long Walk to Freedom', 'jeff1', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 3, 'Two Stories About Flying', 'jeff1', 3, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 4, 'From the Diary of Anne Frank', 'jeff1', 4, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 5, 'Glimpses of India', 'jeff1', 5, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 6, 'Mijbil the Otter', 'jeff1', 6, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 7, 'Madam Rides the Bus', 'jeff1', 7, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 8, 'The Sermon at Benares', 'jeff1', 8, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 9, 'The Proposal', 'jeff1', 9, 'Medium', ['CBSE', 'Foundation']),
      // First Flight poems (CBSE 2025-26 prescribed list, paired to prose-unit PDFs)
      chEntry('class-10-english', 10, 'english', 10, 'Dust of Snow (Poem)', 'jeff1', 1, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 11, 'Fire and Ice (Poem)', 'jeff1', 1, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 12, 'A Tiger in the Zoo (Poem)', 'jeff1', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 13, 'How to Tell Wild Animals (Poem)', 'jeff1', 3, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 14, 'The Ball Poem (Poem)', 'jeff1', 3, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 15, 'Amanda (Poem)', 'jeff1', 4, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 16, 'The Trees (Poem)', 'jeff1', 5, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 17, 'Fog (Poem)', 'jeff1', 6, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 18, 'The Tale of Custard the Dragon (Poem)', 'jeff1', 7, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 19, 'For Anne Gregory (Poem)', 'jeff1', 8, 'Medium', ['CBSE', 'Foundation']),
      // Footprints Without Feet supplementary reader (jefp1 PDFs verified live)
      chEntry('class-10-english', 10, 'english', 20, 'A Triumph of Surgery', 'jefp1', 1, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 21, "The Thief's Story", 'jefp1', 2, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 22, 'The Midnight Visitor', 'jefp1', 3, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 23, 'A Question of Trust', 'jefp1', 4, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 24, 'Footprints Without Feet', 'jefp1', 5, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 25, 'The Making of a Scientist', 'jefp1', 6, 'Medium', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 26, 'The Necklace', 'jefp1', 7, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 27, 'Bholi', 'jefp1', 8, 'High', ['CBSE', 'Foundation']),
      chEntry('class-10-english', 10, 'english', 28, 'The Book that Saved the Earth', 'jefp1', 9, 'Medium', ['CBSE', 'Foundation']),
    ],
  },

  // ── CLASS 11 ──
  {
    bundleKey: 'class-11-physics',
    classGrade: 11,
    subjectSlug: 'physics',
    chapters: [
      chEntry('class-11-physics', 11, 'physics', 1, 'Units and Measurements', 'keph1', 1, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-11-physics', 11, 'physics', 2, 'Motion in a Straight Line', 'keph1', 2, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-11-physics', 11, 'physics', 3, 'Motion in a Plane', 'keph1', 3, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-11-physics', 11, 'physics', 4, 'Laws of Motion', 'keph1', 4, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-11-physics', 11, 'physics', 5, 'Work Energy and Power', 'keph1', 5, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-11-physics', 11, 'physics', 6, 'System of Particles and Rotational Motion', 'keph1', 6, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-11-physics', 11, 'physics', 7, 'Gravitation', 'keph1', 7, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-11-physics', 11, 'physics', 8, 'Mechanical Properties of Solids', 'keph2', 1, 'Medium', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-11-physics', 11, 'physics', 9, 'Mechanical Properties of Fluids', 'keph2', 2, 'Medium', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-11-physics', 11, 'physics', 10, 'Thermal Properties of Matter', 'keph2', 3, 'Medium', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-11-physics', 11, 'physics', 11, 'Thermodynamics', 'keph2', 4, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-11-physics', 11, 'physics', 12, 'Kinetic Theory', 'keph2', 5, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-11-physics', 11, 'physics', 13, 'Oscillations', 'keph2', 6, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-11-physics', 11, 'physics', 14, 'Waves', 'keph2', 7, 'Medium', ['CBSE', 'JEE Main', 'NEET UG']),
    ],
  },
  {
    bundleKey: 'class-11-chemistry',
    classGrade: 11,
    subjectSlug: 'chemistry',
    chapters: [
      chEntry('class-11-chemistry', 11, 'chemistry', 1, 'Some Basic Concepts of Chemistry', 'kech1', 1, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-11-chemistry', 11, 'chemistry', 2, 'Structure of Atom', 'kech1', 2, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-11-chemistry', 11, 'chemistry', 3, 'Classification of Elements and Periodicity', 'kech1', 3, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-11-chemistry', 11, 'chemistry', 4, 'Chemical Bonding and Molecular Structure', 'kech1', 4, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-11-chemistry', 11, 'chemistry', 5, 'Thermodynamics Chemistry', 'kech1', 5, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-11-chemistry', 11, 'chemistry', 6, 'Equilibrium', 'kech1', 6, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-11-chemistry', 11, 'chemistry', 7, 'Redox Reactions', 'kech2', 1, 'Medium', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-11-chemistry', 11, 'chemistry', 8, 'Organic Chemistry Basic Principles and Techniques', 'kech2', 2, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-11-chemistry', 11, 'chemistry', 9, 'Hydrocarbons', 'kech2', 3, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
    ],
  },
  {
    bundleKey: 'class-11-mathematics',
    classGrade: 11,
    subjectSlug: 'mathematics',
    chapters: [
      chEntry('class-11-mathematics', 11, 'mathematics', 1, 'Sets', 'kemh1', 1, 'Medium', ['CBSE', 'JEE Main']),
      chEntry('class-11-mathematics', 11, 'mathematics', 2, 'Relations and Functions', 'kemh1', 2, 'High', ['CBSE', 'JEE Main']),
      chEntry('class-11-mathematics', 11, 'mathematics', 3, 'Trigonometric Functions', 'kemh1', 3, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-11-mathematics', 11, 'mathematics', 4, 'Complex Numbers and Quadratic Equations', 'kemh1', 4, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-11-mathematics', 11, 'mathematics', 5, 'Linear Inequalities', 'kemh1', 5, 'Foundation', ['CBSE', 'JEE Main']),
      chEntry('class-11-mathematics', 11, 'mathematics', 6, 'Permutations and Combinations', 'kemh1', 6, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-11-mathematics', 11, 'mathematics', 7, 'Binomial Theorem', 'kemh1', 7, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-11-mathematics', 11, 'mathematics', 8, 'Sequences and Series', 'kemh1', 8, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-11-mathematics', 11, 'mathematics', 9, 'Straight Lines', 'kemh1', 9, 'High', ['CBSE', 'JEE Main']),
      chEntry('class-11-mathematics', 11, 'mathematics', 10, 'Conic Sections', 'kemh1', 10, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-11-mathematics', 11, 'mathematics', 11, 'Introduction to Three Dimensional Geometry', 'kemh1', 11, 'Medium', ['CBSE', 'JEE Main']),
      chEntry('class-11-mathematics', 11, 'mathematics', 12, 'Limits and Derivatives', 'kemh1', 12, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-11-mathematics', 11, 'mathematics', 13, 'Statistics', 'kemh1', 13, 'High', ['CBSE', 'JEE Main']),
      chEntry('class-11-mathematics', 11, 'mathematics', 14, 'Probability', 'kemh1', 14, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
    ],
  },
  {
    bundleKey: 'class-11-biology',
    classGrade: 11,
    subjectSlug: 'biology',
    chapters: [
      chEntry('class-11-biology', 11, 'biology', 1, 'The Living World', 'kebo1', 1, 'Foundation', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 2, 'Biological Classification', 'kebo1', 2, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 3, 'Plant Kingdom', 'kebo1', 3, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 4, 'Animal Kingdom', 'kebo1', 4, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 5, 'Morphology of Flowering Plants', 'kebo1', 5, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 6, 'Anatomy of Flowering Plants', 'kebo1', 6, 'Medium', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 7, 'Structural Organisation in Animals', 'kebo1', 7, 'Medium', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 8, 'Cell The Unit of Life', 'kebo1', 8, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 9, 'Biomolecules', 'kebo1', 9, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 10, 'Cell Cycle and Cell Division', 'kebo1', 10, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 11, 'Photosynthesis in Higher Plants', 'kebo1', 11, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 12, 'Respiration in Plants', 'kebo1', 12, 'Medium', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 13, 'Plant Growth and Development', 'kebo1', 13, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 14, 'Breathing and Exchange of Gases', 'kebo1', 14, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 15, 'Body Fluids and Circulation', 'kebo1', 15, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 16, 'Excretory Products and Their Elimination', 'kebo1', 16, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 17, 'Locomotion and Movement', 'kebo1', 17, 'Medium', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 18, 'Neural Control and Coordination', 'kebo1', 18, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-11-biology', 11, 'biology', 19, 'Chemical Coordination and Integration', 'kebo1', 19, 'High', ['CBSE', 'NEET UG']),
    ],
  },

  // ── CLASS 12 ──
  {
    bundleKey: 'class-12-physics',
    classGrade: 12,
    subjectSlug: 'physics',
    chapters: [
      chEntry('class-12-physics', 12, 'physics', 1, 'Electric Charges and Fields', 'leph1', 1, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-12-physics', 12, 'physics', 2, 'Electrostatic Potential and Capacitance', 'leph1', 2, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-12-physics', 12, 'physics', 3, 'Current Electricity', 'leph1', 3, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-12-physics', 12, 'physics', 4, 'Moving Charges and Magnetism', 'leph1', 4, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-12-physics', 12, 'physics', 5, 'Magnetism and Matter', 'leph1', 5, 'Medium', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-12-physics', 12, 'physics', 6, 'Electromagnetic Induction', 'leph1', 6, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-12-physics', 12, 'physics', 7, 'Alternating Current', 'leph1', 7, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-12-physics', 12, 'physics', 8, 'Electromagnetic Waves', 'leph1', 8, 'Medium', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-12-physics', 12, 'physics', 9, 'Ray Optics and Optical Instruments', 'leph2', 1, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-12-physics', 12, 'physics', 10, 'Wave Optics', 'leph2', 2, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-12-physics', 12, 'physics', 11, 'Dual Nature of Radiation and Matter', 'leph2', 3, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-12-physics', 12, 'physics', 12, 'Atoms', 'leph2', 4, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-12-physics', 12, 'physics', 13, 'Nuclei', 'leph2', 5, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-12-physics', 12, 'physics', 14, 'Semiconductor Electronics', 'leph2', 6, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
    ],
  },
  {
    bundleKey: 'class-12-chemistry',
    classGrade: 12,
    subjectSlug: 'chemistry',
    chapters: [
      chEntry('class-12-chemistry', 12, 'chemistry', 1, 'Solutions', 'lech1', 1, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-12-chemistry', 12, 'chemistry', 2, 'Electrochemistry', 'lech1', 2, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-12-chemistry', 12, 'chemistry', 3, 'Chemical Kinetics', 'lech1', 3, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-12-chemistry', 12, 'chemistry', 4, 'The d and f Block Elements', 'lech1', 4, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-12-chemistry', 12, 'chemistry', 5, 'Coordination Compounds', 'lech1', 5, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-12-chemistry', 12, 'chemistry', 6, 'Haloalkanes and Haloarenes', 'lech2', 1, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-12-chemistry', 12, 'chemistry', 7, 'Alcohols Phenols and Ethers', 'lech2', 2, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-12-chemistry', 12, 'chemistry', 8, 'Aldehydes Ketones and Carboxylic Acids', 'lech2', 3, 'High', ['CBSE', 'JEE Main', 'JEE Advanced', 'NEET UG']),
      chEntry('class-12-chemistry', 12, 'chemistry', 9, 'Amines', 'lech2', 4, 'High', ['CBSE', 'JEE Main', 'NEET UG']),
      chEntry('class-12-chemistry', 12, 'chemistry', 10, 'Biomolecules Chemistry', 'lech2', 5, 'Medium', ['CBSE', 'JEE Main', 'NEET UG']),
    ],
  },
  {
    bundleKey: 'class-12-mathematics',
    classGrade: 12,
    subjectSlug: 'mathematics',
    chapters: [
      chEntry('class-12-mathematics', 12, 'mathematics', 1, 'Relations and Functions Class 12', 'lemh1', 1, 'Medium', ['CBSE', 'JEE Main']),
      chEntry('class-12-mathematics', 12, 'mathematics', 2, 'Inverse Trigonometric Functions', 'lemh1', 2, 'Medium', ['CBSE', 'JEE Main']),
      chEntry('class-12-mathematics', 12, 'mathematics', 3, 'Matrices', 'lemh1', 3, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-12-mathematics', 12, 'mathematics', 4, 'Determinants', 'lemh1', 4, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-12-mathematics', 12, 'mathematics', 5, 'Continuity and Differentiability', 'lemh1', 5, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-12-mathematics', 12, 'mathematics', 6, 'Application of Derivatives', 'lemh1', 6, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-12-mathematics', 12, 'mathematics', 7, 'Integrals', 'lemh2', 1, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-12-mathematics', 12, 'mathematics', 8, 'Application of Integrals', 'lemh2', 2, 'High', ['CBSE', 'JEE Main']),
      chEntry('class-12-mathematics', 12, 'mathematics', 9, 'Differential Equations', 'lemh2', 3, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-12-mathematics', 12, 'mathematics', 10, 'Vector Algebra', 'lemh2', 4, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-12-mathematics', 12, 'mathematics', 11, 'Three Dimensional Geometry', 'lemh2', 5, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
      chEntry('class-12-mathematics', 12, 'mathematics', 12, 'Linear Programming', 'lemh2', 6, 'Foundation', ['CBSE']),
      chEntry('class-12-mathematics', 12, 'mathematics', 13, 'Probability Class 12', 'lemh2', 7, 'High', ['CBSE', 'JEE Main', 'JEE Advanced']),
    ],
  },
  {
    bundleKey: 'class-12-biology',
    classGrade: 12,
    subjectSlug: 'biology',
    chapters: [
      chEntry('class-12-biology', 12, 'biology', 1, 'Sexual Reproduction in Flowering Plants', 'lebo1', 1, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-12-biology', 12, 'biology', 2, 'Human Reproduction', 'lebo1', 2, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-12-biology', 12, 'biology', 3, 'Reproductive Health', 'lebo1', 3, 'Medium', ['CBSE', 'NEET UG']),
      chEntry('class-12-biology', 12, 'biology', 4, 'Principles of Inheritance and Variation', 'lebo1', 4, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-12-biology', 12, 'biology', 5, 'Molecular Basis of Inheritance', 'lebo1', 5, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-12-biology', 12, 'biology', 6, 'Evolution', 'lebo1', 6, 'Medium', ['CBSE', 'NEET UG']),
      chEntry('class-12-biology', 12, 'biology', 7, 'Human Health and Disease', 'lebo1', 7, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-12-biology', 12, 'biology', 8, 'Microbes in Human Welfare', 'lebo1', 8, 'Medium', ['CBSE', 'NEET UG']),
      chEntry('class-12-biology', 12, 'biology', 9, 'Biotechnology Principles and Processes', 'lebo1', 9, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-12-biology', 12, 'biology', 10, 'Biotechnology and Its Applications', 'lebo1', 10, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-12-biology', 12, 'biology', 11, 'Organisms and Populations', 'lebo1', 11, 'High', ['CBSE', 'NEET UG']),
      chEntry('class-12-biology', 12, 'biology', 12, 'Ecosystem', 'lebo1', 12, 'Medium', ['CBSE', 'NEET UG']),
      chEntry('class-12-biology', 12, 'biology', 13, 'Biodiversity and Conservation', 'lebo1', 13, 'High', ['CBSE', 'NEET UG']),
    ],
  },
];

export function getAllManifestChapters() {
  return SUBJECT_BUNDLES.flatMap((b) => b.chapters);
}
