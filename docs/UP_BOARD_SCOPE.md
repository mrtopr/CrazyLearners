# UP Board (UPMSP) Class 10 — Syllabus Overlap vs Our NCERT Bundles

- **Date probed:** 2026-12-10
- **Syllabus session:** 2026–27 (header on all three syllabus PDFs)
- **Research only:** no UP notes were authored in this pass. This file is the
  scope judgement for a later authoring pass.
- **Prior research:** `docs/BOARDS_SCOPE_RESEARCH.md` §3 verified UPMSP *model*
  papers only and found no official syllabus page. This pass closes that gap:
  the syllabus index is linked from the UPMSP homepage nav as
  `/Board_Syllabus.aspx` (found by fresh homepage inspection, not guessed).
- **Bundles compared:**
  `db/notes/class-10-science.json` (13 chapters, NCERT `jesc1`),
  `db/notes/class-10-mathematics.json` (14 chapters, NCERT `jemh1`), and —
  for the optional Hindi check — `db/notes/class-10-hindi.json` (17 entries,
  NCERT Sparsh/Sanchayan `jhks1`/`jhkr1`).

## Verdict summary

| Subject | UP syllabus topics | Map to our bundle | Verdict |
| --- | --- | --- | --- |
| **Science (931)** | 5 units, 13 sub-topics (i)–(xiii), 70 marks | 13/13 NCERT chapters, 1:1 in the same order | **reuse + deltas** — no new theory chapter needed; deltas are trims of bundle excess, a few small “add/verify a box” items, UP weightage/tags, and (separately) the practical/project lists |
| **Mathematics (928)** | 7 units (I–VII), 70 marks | 14/14 NCERT chapters; UP is a *narrowed subset* of each | **reuse + deltas** — no new chapter needed; deltas are mostly scope trims/restrictions already stated in the UP text, plus UP tags/weightage |
| **Hindi (901)** | Gadya, Padya, Sanskrit khand, Khand Kavya, vyakaran, patra/nibandh | Our bundle is NCERT Sparsh/Sanchayan texts — different prescribed passages | **fresh authoring needed** (if UP Hindi is offered at all) |

Science is the closest to “reuse-as-is” of the three, but it is **not**
literally reuse-as-is: Chapter 12 of our bundle teaches electric motor,
generator and electromagnetic induction, which the UP syllabus stops short
of, and a few explicitly-listed UP items (washing soda by name, domestic
circuit, reproductive-health/HIV wording) are not named in the bundle text
(keyword-checked, §3 notes). Those are box-level fixes, not a re-authoring.

---

## 1. Verified source URLs

Probed 2026-12-10 via `execute` → `fetch`, Mozilla UA
(`Mozilla/5.0 … Chrome/124.0 Safari/537.36`), HEAD (all 200, so no GET
fallback needed for these). The syllabus index was discovered from
`https://upmsp.edu.in/` nav (`/Board_Syllabus.aspx`, labelled
“पाठ्यक्रम / Syllabus”); the PDFs below were harvested from that page’s
Class-10 table and re-probed individually.

| URL | Status | Content-Type | Content-Length | Pages |
| --- | --- | --- | --- | --- |
| `https://upmsp.edu.in/Board_Syllabus.aspx` | 200 | `text/html; charset=utf-8` | — (HTML, no length) | — |
| `https://upmsp.edu.in/Downloads/Syllabus/Class10/931-Science-Class-10.pdf` | 200 HEAD | `application/pdf` | 589,788 | 4 |
| `https://upmsp.edu.in/Downloads/Syllabus/Class10/928-Maths-Class-10.pdf` | 200 HEAD | `application/pdf` | 306,622 | 3 |
| `https://upmsp.edu.in/Downloads/Syllabus/Class10/901-Hindi-Class-10.pdf` | 200 HEAD | `application/pdf` | 286,079 | 3 |
| `https://upmsp.edu.in/Board_ModelPaper.aspx` | 200 | `text/html; charset=utf-8` | — | — |
| `https://upmsp.edu.in/Downloads/ModelPaper/class10/931-Science.pdf` | 200 HEAD | `application/pdf` | 994,205 | 7 |
| `https://upmsp.edu.in/Downloads/ModelPaper/class10/928-Math.pdf` | 200 HEAD | `application/pdf` | 632,618 | 6 |
| `https://upmsp.edu.in/Downloads/ModelPaper/class10/901-Hindi.pdf` | 200 HEAD | `application/pdf` | 240,430 | 7 |

All six PDFs are small (<1 MB) and were downloaded to
`.cache/upboard/` (scratch only; not a deliverable):

```
.cache/upboard/931-Science-Class-10.pdf   (589,788)   931-Science-model.pdf (994,205)
.cache/upboard/928-Maths-Class-10.pdf     (306,622)   928-Math-model.pdf    (632,618)
.cache/upboard/901-Hindi-Class-10.pdf     (286,079)   901-Hindi-model.pdf   (240,430)
```

### Extraction method (and its caveat)

- `pdftotext`: **not found** on this machine.
- Python: bare `python` is the WindowsApps stub (not usable); the working
  interpreter is `py` (Python 3.14). `fitz` (PyMuPDF) imports OK;
  `pypdf`/`PyPDF2`/`pdfminer`/`pdfplumber` do not.
- The syllabus PDFs’ text layer is a legacy Devanagari font (Kruti-Dev
  style encoding): PyMuPDF extracts Latin-1 gibberish for Hindi words
  (English/formula tokens survive). The topic lists in §2–§4 were therefore
  transcribed from **200 dpi page renders** (`.cache/upboard/img/*.png`,
  read visually), cross-checked against the extracted text and the model
  papers. English renderings below are translations of the Hindi syllabus
  headings; quoted restrictions (“derivation not required”, “only 30°/45°/
  60°”, “maximum two solids”, …) are translated from the printed text.
- Maths model paper text is partly proper Unicode Devanagari, which
  corroborates several syllabus items (e.g. HCF/LCM — see §4, Unit I note).

### Exam pattern common to Science/Maths/Hindi (syllabus PDFs)

70-marks written paper + 30-marks internal/practical assessment; minimum
passing 23 (written) + 10 (internal) = 33. Four school-level unit tests
(re-scaled, not added to the board result except through the internal
30). The 2026–27 model papers split the written 70 into **Khand-A: 20
MCQs × 1 (OMR)** and **Khand-B: 50 descriptive** — our bundles’ CBSE
`examTags`/weightage fields do not encode this, so retagging is required
whichever verdict is acted on (content ≠ metadata).

---

## 2. UP Class 10 Science (931) — topic list as printed

Written 70 = Unit 1 (20) + Unit 2 (20) + Unit 3 (12) + Unit 4 (13) +
Unit 5 (5). Practical/internal 30 (see §5).

- **Unit 1 — Chemical substances: nature and behaviour (20)**
  - (i) Chemical reactions and equations — balanced equations and their
    meaning; types: combination, decomposition (dissociation),
    displacement, double displacement, precipitation, neutralization,
    oxidation and reduction.
  - (ii) Acids, bases and salts — definitions on the basis of H⁺/OH⁻ ions,
    general properties, examples and uses; **pH scale concept (the
    logarithmic definition is explicitly “not required”)**; importance of
    pH in daily life; preparation and uses of sodium hydroxide, bleaching
    powder, baking soda, **washing soda**, plaster of Paris.
  - (iii) Metals and non-metals — properties; formation and properties of
    ionic compounds; reactivity series; basic extraction methods;
    corrosion and its prevention.
  - (iv) Carbon and its compounds — covalent bonding in organic compounds;
    carbon’s all-round (tetravalent/catenation) nature; homologous series;
    nomenclature of functional-group compounds (halogen, alcohol, ketone,
    aldehyde, alkene, alkyne); saturated vs unsaturated hydrocarbons;
    chemical properties (combustion, oxidation, addition, substitution);
    ethanol and ethanoic acid (properties and uses only); soaps and
    detergents.
- **Unit 2 — Living world (20)**
  - (v) Life processes — basic concepts of nutrition, respiration,
    transport and excretion in plants and animals (“सजीव”).
  - (vi) Control and coordination — directional movements in plants; plant
    hormones (introduction); nervous control/coordination in animals
    (voluntary and involuntary muscles, reflex action); chemical
    coordination — animal hormones.
  - (vii) How do organisms reproduce? — sexual and asexual reproduction in
    animals and plants; **reproductive health: needs, family-planning
    methods, safe sex and HIV/AIDS, maternity and reproductive health.**
  - (viii) Heredity — Mendel’s contribution; laws of inheritance of
    traits; sex determination (**brief** introduction only).
- **Unit 3 — Natural phenomena (12)**
  - (ix) Light — reflection and refraction: reflection by curved surfaces,
    image formation by spherical mirrors, centre of curvature/principal
    axis/principal focus/focal length, **mirror formula (derivation
    excluded)**, magnification; refraction laws and refractive index,
    refraction by spherical lenses, image formation by lenses, lens-image
    rules, **lens formula (derivation not required)**, magnification,
    lens power.
  - (x) Human eye and colourful world — lens function in the eye, vision
    defects and correction, applications of mirrors/lenses; refraction
    through a prism, dispersion of light, scattering of light, uses in
    daily life.
- **Unit 4 — Effects of electric current (13)**
  - (xi) Electricity — current, potential difference, Ohm’s law,
    resistance, resistivity and its factors; series/parallel combinations
    and daily-life use; heating effect and its uses; electric power
    (P–V–I–R relations).
  - (xii) Magnetic effects of electric current — magnetic field and field
    lines; field due to a straight current-carrying conductor; field due
    to current in a solenoid; force on a current-carrying conductor in a
    magnetic field; Fleming’s left-hand rule; **domestic electric
    circuit**; right-hand thumb rule; field due to a circular loop.
    *(No motor, generator, or electromagnetic induction is listed.)*
- **Unit 5 — Natural resources (5)**
  - (xiii) Our environment — ecosystem, environmental problems, ozone-layer
    depletion, waste production and prevention, biodegradable and
    non-biodegradable substances.

---

## 3. Science overlap/delta table (vs `class-10-science.json`, 13 ch.)

| # | UP sub-topic | Our bundle chapter | Overlap | Delta |
| --- | --- | --- | --- | --- |
| (i) | Chemical reactions & equations | 1 Chemical Reactions and Equations | Full — balancing, combination/decomposition/displacement, precipitation, neutralization (§3), redox | Bundle §4 (rate factors) is harmless excess; corrosion sits in Ch.3 in both |
| (ii) | Acids, bases, salts; pH concept; NaOH, bleaching powder, baking soda, washing soda, POP | 2 Acids Bases and Salts | Full on definitions, pH scale, indicators, neutralization, common salts, POP/baking soda | **Trim/flag:** bundle teaches `pH = −log[H⁺]`, `pH+pOH=14` — UP explicitly excludes the log definition. **Add/verify:** “washing soda” is not named in bundle Ch.2 text (keyword-checked) — one-line box (Na₂CO₃·10H₂O) |
| (iii) | Metals & non-metals, ionic compounds, reactivity series, extraction, corrosion | 3 Metals and Non-Metals | Full — all four bundle sections map | None material |
| (iv) | Carbon & compounds; homologous series; functional-group nomenclature; ethanol/ethanoic acid; soaps/detergents | 4 Carbon and Its Compounds | Full — catenation/tetravalency, homologous series, functional groups/reactions, soaps vs detergents | Bundle adds isomerism (§2), which UP does not list — minor excess, can stay as enrichment or be flagged non-UP |
| (v) | Life processes (basic concepts) | 5 Life Processes | Full — nutrition, respiration, transport, excretion | None material |
| (vi) | Control & coordination | 6 Control and Coordination | Full — plants (tropisms/hormones), nervous system, reflex, endocrine | None material |
| (vii) | Reproduction (sexual/asexual) + reproductive health, family planning, safe sex, HIV/AIDS | 7 How Do Organisms Reproduce | Core reproduction content full (asexual, flowering-plant sexual, human) | **Add box:** explicit family-planning/contraception, safe-sex and HIV/AIDS-in-prevention wording not found in bundle Ch.7 text (keyword-checked: contracept/family-planning/HIV absent) — UP lists all three by name |
| (viii) | Heredity — Mendel, trait inheritance, sex determination (brief) | 8 Heredity | Full — Mendel’s laws, Punnett, sex determination | None; both are post-rationalisation scope (no evolution chapter in either) |
| (ix) | Reflection & refraction, mirrors/lenses, formulae (no derivation) | 9 Light Reflection and Refraction | Full | None material; derivations already absent from bundle headings |
| (x) | Human eye, defects, prism/dispersion/scattering | 10 The Human Eye and Colourful World | Full — eye image, defects/correction, dispersion/prism, scattering | Bundle has no “rainbow” worked context (keyword-checked) — optional enrichment, UP model paper does ask a rainbow-phenomena MCQ |
| (xi) | Electricity | 11 Electricity | Full — current/PD, Ohm’s law, series/parallel, heating effect, power | None material |
| (xii) | Magnetic effects — field, solenoid, loop, force, Fleming L-hand, **domestic circuit** | 12 Magnetic Effects of Electric Current | Field/solenoid/loop/Fleming content present | **Two-way delta — the largest in Science:** (a) bundle §§3–4 (electric motor, generator, electromagnetic induction, Lenz) are **beyond UP** — mark out-of-scope/trim for UP tagging; (b) **domestic circuit** is named by UP but not found in bundle Ch.12 text — add a small box (live/neutral/earth, fuse) |
| (xiii) | Our environment — ecosystem, ozone, waste, biodegradable/non-biodegradable | 13 Our Environment | Ecosystem/food chains/ozone/waste sections present | **Verify/add terminology box:** “biodegradable/non-biodegradable” wording not found in bundle Ch.13 text (keyword-checked) though waste content exists |

**Science verdict — reuse + deltas.** Every one of the 13 UP sub-topics
maps to exactly one bundle chapter, in order, with no UP-only chapter and
no bundle chapter that is wholly out of scope. Authoring work needed:
retag `CBSE,Foundation` → add UP Board + UP unit weightage (20/20/12/13/5),
mark Ch.12 motor/generator/induction sections out-of-UP-scope, trim or
flag the pH-log material, and add/verify four small boxes (washing soda;
reproductive health incl. family planning/HIV-AIDS precautions; domestic
circuit; biodegradable terminology). Practical/project sub-scope is
separate (§5).

---

## 4. UP Class 10 Mathematics (928) — topic list as printed

Written 70 = I: Number system (5) + II: Algebra (18) + III: Coordinate
geometry (5) + IV: Geometry (10) + V: Trigonometry (12) + VI: Mensuration
(10) + VII: Statistics & probability (10). Internal 30 (§5).

- **Unit I — Number system (5): Real numbers.** Fundamental theorem of
  arithmetic; proving √2, √3, √5 irrational (with examples);
  revisiting/verification of irrational numbers.
  *(Syllabus text as printed is narrower than the model paper, which
  opens with an HCF/LCM MCQ (LCM 60, HCF 3) — retain the bundle’s HCF/LCM
  and decimal-expansion content; do not trim to the literal syllabus
  sentence. See delta table row 1.)*
- **Unit II — Algebra (18)**
  1. Polynomials — zeroes and the geometric meaning of zeroes; relation
     between coefficients and zeroes **for quadratic polynomials**.
  2. Pair of linear equations in two variables — graphical method;
     algebraic methods: substitution, elimination. *(Cross-multiplication
     not listed.)*
  3. Quadratic equations — standard form `ax²+bx+c=0 (a≠0)`; real roots
     only, by formula and by factorisation; discriminant and nature of
     roots; daily-life application and word problems.
  4. Arithmetic progressions — derivation of the n-th term; sum of first
     n terms; application to everyday-life problems.
- **Unit III — Coordinate geometry (5): Lines (2-D)** — concept of
  coordinate geometry, graphs of linear equations, distance formula,
  section formula (**internal division only**).
- **Unit IV — Geometry (10)**
  1. Triangles — similar triangles: definition, examples, counter-examples;
     BPT (a line parallel to one side divides the other two proportionally)
     and its converse; similarity criteria (SAS-type, AA-type, SSS-type
     statements as printed).
  2. Circles — tangent and point of contact: radius ⊥ tangent at the
     point of contact; equal tangents from an external point; number of
     tangents from a point to a circle. *(Tangents only.)*
- **Unit V — Trigonometry (12)**
  1. Introduction — ratios for acute angles of a right triangle; ratios
     at 0° and 90°; values at 0°, 30°, 45°, 60°, 90°; relations among them.
  2. Identities — establish and apply `sin²θ+cos²θ=1`,
     `1+tan²θ=sec²θ`, `1+cot²θ=cosec²θ` (0°≤θ<90°).
  3. Heights and distances — angle of elevation/depression; ordinary
     questions only (**not more than two right triangles; angles only
     30°, 45°, 60°**).
- **Unit VI — Mensuration (10)**
  1. Areas related to circles — area of a sector (त्रिज्यखंड) and a
     segment (वृत्तखंड) of a circle.
  2. Surface area and volume — of a solid formed by combining any two
     of: cube, cuboid, sphere, hemisphere, right circular cylinder/cone;
     mixed questions on combinations of **at most two** kinds of solids.
- **Unit VII — Statistics and probability (10)**
  1. Statistics — mean, median and mode of **grouped** data.
  2. Probability — theoretical definition; general questions based on a
     **single event**.

## 5. Mathematics overlap/delta table (vs `class-10-mathematics.json`, 14 ch.)

| UP unit | Our bundle chapter | Overlap | Delta |
| --- | --- | --- | --- |
| I Real numbers | 1 Real Numbers | Fundamental theorem, irrationality proofs, HCF/LCM, decimal expansions | **Syllabus-vs-model inconsistency in the source itself:** printed syllabus stresses √2/√3/√5 irrationality and omits HCF/LCM wording, but the official model paper tests HCF/LCM first. Bundle (Euclid/HCF/LCM §2, rationalising §4) covers both — keep as-is; do not trim |
| II.1 Polynomials | 2 Polynomials | Quadratic zeroes ↔ coefficients; geometric meaning (bundle graphs) | Bundle excess: cubic Vieta relations, Factor/Remainder theorems — not in UP Unit II (quadratic relation only). Flag out-of-scope, don’t delete for CBSE reuse |
| II.2 Linear pairs | 3 Pair of Linear Equations in Two Variables | Substitution + elimination, consistency ratios | Bundle excess: cross-multiplication/determinant §3 (UP lists graphical + substitution + elimination only). **Add/verify:** an explicit *graphical-method* worked solution (bundle covers geometric interpretation but no “graphical” worked method keyword) |
| II.3 Quadratics | 4 Quadratic Equations | Formula + factorisation, discriminant/nature of roots, word problems | None material (UP “real roots only” is compatible: D<0 case is the nature-of-roots discussion) |
| II.4 AP | 5 Arithmetic Progressions | n-th term (incl. derivation), sum of first n, word problems | None material |
| III Coordinate geometry | 7 Coordinate Geometry | Distance formula, internal section/midpoint | Bundle excess: external division, centroid, area-of-triangle-by-coordinates (§§3–4) not listed by UP (internal division only) |
| IV.1 Triangles | 6 Triangles | Similarity definition/criteria, BPT + converse | Bundle excess: Pythagoras theorem/converse §3 — in UP it appears only as an *internal-assessment project* (“prove Pythagoras by drawing triangles/squares”), not in Unit IV text. Flag accordingly |
| IV.2 Circles | 10 Circles | Tangent ⊥ radius; equal tangents from external point | Bundle excess: intersecting chords/secants §3, Pythagoras-in-circles §4. **Add/verify:** “number of tangents from a point” (UP item 2(ग)) — not found by keyword in bundle Ch.10 |
| V Trig (3 parts) | 8 Introduction to Trigonometry + 9 Some Applications of Trigonometry | Ratios, standard values, three identities (θ<90°), elevation/depression | UP restrictions (heights: ≤2 right triangles, angles 30/45/60 only) are *question-design* limits, not missing content — enforce in UP-tagged practice/QA, no chapter change. Bundle complementary-angles §4 is mild excess |
| VI.1 Circle areas | 11 Areas Related to Circles | Sector + segment areas | Bundle §3 composite-figure areas is mild excess beyond sector/segment; UP does not exclude composites explicitly — low risk |
| VI.2 Surface area & volume | 12 Surface Areas and Volumes | Cube/cuboid/sphere/hemisphere/cylinder/cone; combined solids | UP caps combinations at two solids and does not list melting/recasting — bundle §§2–3 (conservation/recasting, combined solids) exceed that cap. No frustum in either (keyword-checked) |
| VII.1 Statistics | 13 Statistics | Mean/median/mode of grouped data | Bundle excess: ogives/cumulative-frequency §3, ungrouped recap, empirical-relation §4 (“NTA traps”) — not in UP (grouped only) |
| VII.2 Probability | 14 Probability | Theoretical/classical probability, complements | Bundle excess: combined events (union/intersection) §3 and cards/dice multi-event practice — UP restricts to a single event. Keep for CBSE, flag out-of-UP-scope |

**Mathematics verdict — reuse + deltas.** All 14 bundle chapters map to UP
Units I–VII (Trigonometry splits across bundle Ch. 8+9, as in NCERT), and
every UP topic has a bundle home — there is no UP-only maths chapter.
The deltas are overwhelmingly *bundle excess over a deliberately narrowed
UP syllabus* (cross-multiplication, cubic Vieta/Factor theorem, Pythagoras
as theory, centroid/area-by-coordinates, ogives, multi-event probability,
secant/chord circle theorems, recasting), plus three small adds/verifies
(graphical-method worked example; number-of-tangents-from-a-point; and
retaining HCF/LCM despite the syllabus sentence, per the model paper).
Tagging must carry UP unit weightage (5/18/5/10/12/10/10) and the
question-design restrictions printed in Units V–VII.

---

## 6. Hindi (901) — found, verified, and why it is different

The Hindi syllabus PDF (3 pp., 70 written + 30 internal) prescribes:

- **Unit 1:** history of Hindi prose literature (5) + prescribed prose
  passages (11) — *Mitrata* (Ram Chandra Shukla), *Mamta* (Jaishankar
  Prasad), *Bharatiya Sanskriti* (Rajendra Prasad), *Ajanta* (Bhagwat
  Sharan Upadhyay), *Kya Likhun* (Padumlal Punna Lal Bakshi),
  *Irshya Tu Na Gayi Mere Man Se* (Ramdhari Singh Dinkar),
  *Paani Mein Chanda Aur Chand Par Aadmi* (Jai Prakash Bharati).
- **Unit 2:** history of Hindi poetry (5: Ritikal and modern period) +
  prescribed poems (11) — Surdas (pad), Tulsidas (*Dhanush Bhang, Van Path
  Par*), Raskhan (savaiya/kavitt), Bihari Lal (*Bhakti Niti*), Ramnaresh
  Tripathi (*Swadesh Prem*), Maithili Sharan Gupt (*Bharatmata Ka Mandir
  Yah*), Mahadevi Verma (*Himalaya Se, Varsha Sundari Ke Prati*),
  Sumitranandan Pant (*Cheenti; Chandralok Mein Pratham Baar*), Makhan
  Lal Chaturvedi (*Pushp Ki Abhilasha; Jawani*), Subhadra Kumari Chauhan
  (*Jhansi Ki Rani Ki Samadhi Par*), Ashok Bajpeyi, Shyam Narayan Pandey
  (*Haldighati*), Kedar Nath Singh (*Nadi*) — plus **Khand Kavya (3)**,
  district-wise from nine prescribed books (e.g. *Muktidoot, Jyoti
  Jawahar, Agra Pooja, Mewad Mukut, Jai Subhash, Matri Bhoomi Ke Liye,
  Karna, Karmaveer Bharat, Tumul* — publisher/district table, PDF p.3),
  and **Kavya Saundarya elements (3):** ras (hasya, karun), arth-alankar
  (upama, rupak, utpreksha), chhand (soratha, rola).
- **Unit 3:** Sanskrit khand (14) — prescribed Sanskrit prose/verse
  (*Varanasi, Deshbhaktah Chandrashekharah, Bharatiyah Sanskritih, Veerah
  Veeren Poojyate, Arunishvetaketu Samvadah, Jeevan-Sutrani,
  Prabuddhograminah, Kena Kim Vardhate, Anyoktivilasah*), Sanskrit-summary
  and translation questions, one memorised shloka not in the paper.
- **Unit 4:** letter writing (4), grammar (7 — upsarg, samas
  [dvandva/dvigu/karmadharay/bahuvrihi], tadbhav/tatsam/paryayvachi, vakya
  swaroop, vachya, pad parichay, Sanskrit sarvnam tad/yushmad), essay (7).

Our `class-10-hindi.json` is the CBSE/NCERT Sparsh–Sanchayan sequence
(*Surdas Ke Pad, Atmakathya, Utsah, Netaji Ka Chashma, Balgobin Bhagat…*,
17 entries). Only poet-level overlap exists (Surdas, Tulsidas themes);
the prescribed **passages, the Sanskrit khand, the district-wise Khand
Kavya, kavya-saundarya and the vyakaran/patra/nibandh scheme do not exist
in the bundle**.

**Hindi verdict — fresh authoring needed** (text selection, Sanskrit,
Khand Kavya and grammar/essay scheme all differ). This was the optional
third subject; it is included here only because the official PDF was
easily found and verified above.

---

## 7. Cross-cutting notes for any UP authoring pass

1. **Medium/language.** Syllabus and model PDFs are Hindi-first
   (Devanagari; legacy-font text layer in the syllabus PDFs). Our bundles
   are English. Topic accuracy is unaffected, but a UP Board product
   needs an explicit medium decision (Hindi-medium notes vs English notes
   with Hindi UI labels) — the same “Hindi-first labels need English
   subject names” risk already recorded in `BOARDS_SCOPE_RESEARCH.md` §3,
   in reverse. Do not silently reuse English text as “UP Board notes”
   without that decision.
2. **Metadata, not just content.** Bundles carry `examTags: CBSE,
   Foundation`, CBSE-style weightage, and NCERT `externalUrl`s
   (`jesc1…`/`jemh1…` chapter PDFs). The NCERT links remain valid chapter
   companions, but UP reuse requires UP tags + UP unit weightage
   (Science 20/20/12/13/5; Maths 5/18/5/10/12/10/10) and the OMR-MCQ +
   descriptive paper split seen in the model papers.
3. **Practical / internal assessment is a separate, small scope.**
   - *Science practical (30 = external 15 + internal 15):* external =
     three experiments (one each physics/chemistry/biology, 4+4+4) +
     viva (3); internal = three projects (9, one per stream) + sessional
     work (6). The syllabus lists **15 practicals** (pH with universal
     indicator on six samples; HCl/NaOH vs litmus/zinc/Na₂CO₃; reaction-type
     observation — lime+water, heating ferrous sulphate, iron nail in
     CuSO₄, Na₂SO₄+BaCl₂ — *or* Zn/Fe/Cu/Al vs their salt solutions ranked
     by reactivity; V–I dependence and resistance; series/parallel
     equivalent resistance; stomata temporary slide; respiration CO₂ in
     lime water; acetic-acid properties; soap cleaning in soft vs hard
     water; focal length of concave mirror and convex lens / distant-object
     image; refraction through a glass slab; prepared slides of Amoeba
     binary fission and yeast budding; dicot embryo parts — pea/chana/
     rajma/beans; magnetic field lines) and **18 project ideas** (pH of
     natural products, chemical garden, neutralisation heat, Marie Curie,
     electric-bell model, kaleidoscope, Indian scientists, electricity
     quiz board, science in entertainment, mirror/lens image table,
     hibiscus/mustard flower + pollination, human-heart model, sem/maize
     seed structure & germination, herbarium, hydroponics, CNG vs
     petrol/diesel pollution, plastic/polythene, city noise). If the
     product promises practical/project support for UP, that content is
     fresh (small) authoring — it is not in the theory bundles.
   - *Maths internal (30):* project+viva (Aug, 5+5; project prescribed as
     a booklet on “भारत का परम्परागत गणित ज्ञान”), project+workbook
     record (Dec, 5+5), four unit tests re-scaled to 10; 12 listed project
     ideas (Pythagoras verification, population statistics, geometry in
     architecture, trig-ratio signs/complementary angles chart, Indian
     mathematician biography, cylinder-surface-area comparison, direct/
     indirect taxes, circle angle-at-centre activity, sextant, maths in
     picture drawing, bank-loan steps for a car/house, plus the compulsory
     traditional-knowledge booklet project).
   - *Science/Maths prescribed-book statement:* unlike Hindi (which
     prints its prescribed texts/publishers), the Science and Maths
     syllabus PDFs list topics only. Alignment to NCERT chapters above is
     therefore a **topic-by-topic finding of this research**, not a
     publisher claim quoted from UPMSP.
4. **Annual churn.** All PDFs are headed “शैक्षणिक सत्र–2026–27”. Subject
   codes (Science 931, Maths 928, Hindi 901) match between syllabus and
   model-paper indexes this cycle. Re-probe
   `https://upmsp.edu.in/Board_Syllabus.aspx` before each session; expect
   the folder contents to be overwritten annually (same risk already
   noted for model papers in `BOARDS_SCOPE_RESEARCH.md` §3).
5. **Not verified / still out of scope:** previous-year UP question
   papers on the official domain (none found last pass; none searched for
   in this pass — topic scope did not require them beyond the one HCF/LCM
   model-paper cross-check), and Class 9/11/12 UP syllabi (listed on the
   same index page, out of scope here).

---

## 8. Bottom line

- **Science — reuse + deltas.** 13/13 UP sub-topics = our 13 NCERT
  chapters. Fix Ch.12 scope (motor/generator/induction out; domestic
  circuit in), pH-log trim/flag, and three small add/verify boxes
  (washing soda, reproductive health/HIV, biodegradable terms), retag
  with UP weightage. No fresh theory authoring.
- **Mathematics — reuse + deltas.** 14/14 chapters map; UP is a narrowed
  subset with printed restrictions. Flag bundle excess (cross-multiplication,
  cubic Vieta/Factor–Remainder, Pythagoras-as-theory, centroid/area-by-
  coordinates, ogives, multi-event probability, chord/secant theorems,
  recasting) as out-of-UP-scope rather than deleting it, keep HCF/LCM per
  the model paper, add/verify graphical-method and number-of-tangents
  items, retag with UP weightage. No fresh theory authoring.
- **Hindi — fresh authoring needed** if offered (prescribed texts,
  Sanskrit khand, district Khand Kavya, grammar scheme all differ from
  our NCERT Sparsh bundle).

*Scratch used for this research (`.cache/upboard/`: downloaded PDFs,
rendered page PNGs, extracted text, keyword-check scripts) is not part of
the deliverable. No files under `db/`, `public/`, `lib/` or `app/` were
modified; the only deliverable created is this document.*
