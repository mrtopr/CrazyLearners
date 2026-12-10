# CISCE (ICSE Class X + ISC Class XII) — Syllabus Scope & Authoring Feasibility

- **Date:** 2026-12-10
- **Status:** Research only. No notes authored, no app/lib/db/public code or data changed.
- **Question:** Can CrazyLearners credibly publish ICSE/ISC notes off its existing NCERT bundles
  (`db/notes/class-10-*.json`, `class-11-*.json`, `class-12-*.json`), and what would have to be
  rewritten rather than re-tagged?
- **Short answer:** **ISC Class XII — yes, mostly reuse + delta sections. ICSE Class X — only as a
  substantially new course built on NCERT foundations; a rename would be inaccurate.** See §6–§7.

## 1. Method and sources

Primary sources are the official CISCE subject syllabus PDFs on `cisce.org` (direct
`/wp-content/uploads/…` PDF URLs — the only form that returns 200 to automated probes, see §2).
Every URL below was probed with `execute` → `fetch`, Mozilla UA
(`Mozilla/5.0 … Chrome/124.0 Safari/537.36`), HEAD first, GET fallback.

- **Full text downloaded and extracted (2028 editions, Jan 2026):** 8 PDFs in `.cache/icse/`
  (ICSE X: Mathematics 51, Physics/Chemistry/Biology as Science 52 Papers 1–3;
  ISC XII: Mathematics 860, Physics 861, Chemistry 862, Biology 863).
  Extraction: PyMuPDF (`fitz`, available locally; `pypdf`/`PyPDF2`/`pdfminer`/`pdftotext` were
  **not** found — `py` (Python 3.14) was required, the bare `python` alias is the Microsoft
  Store stub). Page counts 13–27 per PDF; text layer is clean. `.cache/` is git-ignored and the
  PDFs carry a CISCE copyright/no-reproduction notice: **use them for research only — do not
  commit, rehost, or quote them in notes; link out and write original paraphrase instead.**
- **Cross-checked (2027 editions, Feb 2025):** the same 8 subjects under
  `…/2025/03/` (ICSE) and `…/2025/04/` (ISC), all HEAD 200. Heading lists are materially the
  same as 2028 **except** ICSE Biology (§3.3): in 2027, Human Evolution is a standalone unit and
  Genetics sits inside Basic Biology; in 2028 Genetics is its own unit and the standalone
  evolution unit has gone. **Pin the exam year before authoring** — see the warning in §3.3.
  Why two years exist: the 2028 booklet serves the cohort now in Classes IX/XI (2026-27);
  the 2027 booklet serves the cohort now in Classes X/XII, i.e. next board season.
- Topic lists in §3 are my paraphrase of the official headings and scope notes (ICSE scope notes
  are unusually prescriptive: what *is* derived, what is *excluded*, which numericals are in).
  NCERT comparison (§5) is against the **chapter titles actually in our bundles**, which I listed
  programmatically: C10 Science 13 chapters, C10 Mathematics 14, C11 Physics 14 / Chemistry 9 /
  Biology 19 / Mathematics 14, C12 Physics 14 / Chemistry 10 / Biology 13 / Mathematics 13.
  Our bundles are therefore compared at chapter level plus spot-checked section content
  (e.g. C10 Science has no calorimetry/resonance/machines section; C12 Chemistry mentions
  diazotisation only in passing).

## 2. Bot-access status per URL (probed 2026-12-10)

Reaffirms `docs/BOARDS_SCOPE_RESEARCH.md` §2: **CISCE HTML is bot-blocked (403 HEAD and GET);
direct PDFs under `/wp-content/uploads/` return 200 `application/pdf`.** Nothing below relies on
the HTML landing pages.

| URL | HEAD | GET | Type / size | Use in this research |
| --- | ---: | ---: | --- | --- |
| `cisce.org/wp-content/uploads/2026/01/9.-Mathematics.pdf` | 200 | — | pdf, 3.60 MB, 16 pp | ICSE Maths 2028 — full text |
| `…/2026/01/10.-Physics.pdf` | 200 | — | pdf, 3.61 MB, 16 pp | ICSE Physics 2028 — full text |
| `…/2026/01/11.-Chemistry.pdf` | 200 | — | pdf, 3.56 MB, 18 pp | ICSE Chemistry 2028 — full text |
| `…/2026/01/12.-Biology.pdf` | 200 | — | pdf, 3.46 MB, 13 pp | ICSE Biology 2028 — full text |
| `…/2026/01/17.-Mathematics.pdf` | 200 | — | pdf, 5.27 MB, 21 pp | ISC Maths 860, 2028 — full text |
| `…/2026/01/18.-Physics.pdf` | 200 | — | pdf, 5.36 MB, 25 pp | ISC Physics 861, 2028 — full text |
| `…/2026/01/19.-Chemistry.pdf` | 200 | — | pdf, 5.27 MB, 27 pp | ISC Chemistry 862, 2028 — full text |
| `…/2026/01/20.-Biology.pdf` | 200 | — | pdf, 5.19 MB, 23 pp | ISC Biology 863, 2028 — full text |
| `…/2025/03/9.-Mathematics.pdf` | 200 | — | pdf, 3.78 MB | ICSE Maths 2027 — cross-check |
| `…/2025/03/10.-Physics.pdf` | 200 | — | pdf, 3.76 MB | ICSE Physics 2027 — cross-check |
| `…/2025/03/11.-Chemistry.pdf` | 200 | — | pdf, 3.91 MB | ICSE Chemistry 2027 — cross-check |
| `…/2025/03/12.-Biology.pdf` | 200 | — | pdf, 3.72 MB | ICSE Biology 2027 — cross-check (Human Evolution delta) |
| `…/2025/04/17.-ISC-Mathematics.pdf` | 200 | — | pdf, 6.57 MB | ISC Maths 2027 — cross-check |
| `…/2025/04/18.-ISC-Physics-1.pdf` | 200 | — | pdf, 4.24 MB | ISC Physics 2027 — cross-check |
| `…/2025/04/19.-ISC-Chemistry-1.pdf` | 200 | — | pdf, 4.10 MB | ISC Chemistry 2027 — cross-check |
| `…/2025/04/20.-ISC-Biology.pdf` | 200 | — | pdf, 4.15 MB | ISC Biology 2027 — cross-check |
| `…/2025/11/ICSE-2026-SPECIMEN-521-SCI1.pdf` | 200 | — | pdf, 1.34 MB | Prior research specimen — still live |
| `…/2026/07/ICSE-2027-SPECIMEN-521-PHYSICS-QP-MS-1.pdf` | 200 | — | pdf, 0.73 MB | Prior research specimen — still live |
| `…/2025/08/861A-PHYSICS-PAPER-1-SQP-AK.pdf` | 200 | — | pdf, 1.33 MB | Prior research specimen — still live |
| `cisce.org/` | 403 | 403 | text/html | Exists, bot-blocked — excluded |
| `cisce.org/icse-specimen-question-papers` | 403 | 403 | text/html | Exists, bot-blocked — excluded |
| `cisce.org/isc-specimen-question-papers` | 403 | 403 | text/html | Exists, bot-blocked — excluded |
| `cisce.org/regulations-and-syllabuses-icse/` | 403 | 403 | text/html | Exists, bot-blocked — excluded |
| `cisce.org/regulations-and-syllabuses-isc/` | 403 | 403 | text/html | Exists, bot-blocked — excluded |

Notes: (a) Filename numbering is per upload folder and collides across booklets
(e.g. `17.-Mathematics.pdf` = ISC Maths, `17.-Environmental-Science.pdf` = an ICSE subject) —
always record the full folder URL, never guess by number alone. (b) Two stray small ISC 2027
duplicates (`18.-ISC-Physics.pdf` 0.33 MB, `19.-ISC-Chemistry.pdf` 0.28 MB, both 200) also exist
alongside the full `-1` files above; ignored. (c) **16 syllabus PDFs verified 200 (8×2028
full-text + 8×2027 cross-check).**

## 3. CISCE syllabus topic lists (paraphrased)

Paper pattern first, because it drives note shape: **ICSE Science is three separate 80+20 papers**
(Physics/Chemistry/Biology, 2 hrs each + school practical assessment), unlike CBSE's single
Science paper. **ICSE Mathematics is 80+20, 3 hrs.** ISC subjects are 70 theory + 15 practical
(+10 project +5 file), except Mathematics (80 theory + 20 project). Each ICSE/ISC PDF contains
both years of the two-year course (IX+X / XI+XII); only the terminal-year (X / XII) units are
listed here, with IX/XI prerequisites flagged where they carry exam weight.

### 3.1 ICSE Class X — Physics, Science Paper 1 (52)

Six units. Paraphrased scope:

1. **Force, work, power and energy** — turning effect/moment of a force and equilibrium, centre of
   gravity (qualitative), work/energy/power definitions and units, conservation of mechanical
   energy, kinds of energy and conversions, and **simple machines** (lever classes, pulley systems;
   load/effort/mechanical advantage/velocity ratio/efficiency with derivations).
2. **Light** — refraction (laws, refractive index, real/apparent depth, lateral displacement),
   **total internal reflection** in prisms and its uses, lenses (image formation by ray diagrams,
   lens formula used directly without derivation, power of a lens, magnifying glass), prism
   dispersion and spectrum, electromagnetic spectrum outline (infrared/ultraviolet properties and
   uses), scattering (blue sky).
3. **Sound** — echo and its uses (incl. SONAR), natural/damped/forced vibrations and **resonance**,
   loudness/pitch/quality vs intensity/decibel.
4. **Electricity and magnetism** — Ohm's law, emf/internal resistance, series-parallel combinations;
   electrical power/energy and household consumption; **domestic power distribution and safety**
   (wiring system, fuses/MCB, earthing, three-pin plugs, wire colour coding); magnetic effect of a
   current (qualitative), electromagnets, Fleming's rules, elementary electromagnetic induction,
   transformer principle.
5. **Heat** — calorimetry: heat capacity vs specific heat capacity, method of mixtures and
   numericals, latent heat of fusion only (no vaporisation numericals), heating/cooling curves.
6. **Modern physics** — radioactivity (α/β/γ, one decay example each, uses of isotopes, background
   radiation and safety), fission vs fusion defined and distinguished only.

Prerequisites (Class IX units in the same PDF): measurements/instrumentation (vernier/screw gauge,
least count), motion in one dimension, Newton's laws and gravitation, fluids (pressure, buoyancy),
heat and energy concepts, reflection by mirrors, introductory sound/waves, introductory current
electricity. **A Class X note set that assumes only NCERT Class 10 will miss these.**

### 3.2 ICSE Class X — Chemistry, Science Paper 2 (52)

Nine units. Paraphrased scope:

1. **Periodic properties** — trends (atomic size, metallic/non-metallic character, ionisation,
   electron affinity, electronegativity) in groups/periods; modern table studied in detail only to
   Period 4 (elements beyond are familiarity-only, excluded from assessment); shells/nuclear-charge
   explanation, not orbitals.
2. **Chemical bonding** — electrovalent, covalent (polar/non-polar) and coordinate bonding with
   electron-dot structures; comparative properties of the bonding types.
3. **Acids, bases and salts** — definitions, ions present, indicators and pH paper; types of salts
   (normal, acid, basic, complex); acid/base classification (strength, concentration, basicity);
   action of dilute acids on salts; six specified methods of preparing normal salts.
4. **Analytical chemistry** — action of NaOH/KOH and NH₄OH (dropwise and in excess) on salt
   solutions of Fe, Cu, Zn, Ca, Mg, Pb, with precipitate colours; special/amphoteric cases
   (Cu with NH₄OH; ammonium salts with NaOH; Al/Zn/Pb metals, oxides, hydroxides with caustic alkalis).
5. **Mole concept and stoichiometry** — Gay-Lussac's law of combining volumes, Avogadro's law,
   molar volume at STP, vapour density vs molecular mass, empirical/molecular formulae, mole–mass
   relations, simple equation-based calculations (mass and volume).
6. **Electrolysis** — electrolytes/non-electrolytes, molecular vs ionic substances, ion migration
   and selective discharge; named cases (molten lead bromide, acidified water, aqueous CuSO₄ with
   Pt and with Cu electrodes); electroplating (Ni, Ag) and copper electrorefining.
7. **Metallurgy** — mineral/ore/gangue/flux/slag, ore dressing, roasting/calcination, oxide
   reduction routes, electrorefining; **aluminium extraction in detail** (bauxite purification by
   NaOH/Baeyer, Hall–Héroult cell); alloys/amalgams and common compositions/uses.
8. **Study of compounds** — four compound studies, each by preparation, properties, reactions,
   tests: hydrogen chloride (fountain experiment, aqua regia, AgNO₃ test), ammonia (lab prep,
   Haber process, fountain experiment, catalogue of reactions), nitric acid (lab prep, Ostwald
   process, oxidising action), sulphuric acid (Contact process, dilute-acid vs conc.-acid
   oxidising/dehydrating roles, non-volatile nature).
9. **Organic chemistry** — carbon's tetravalency/catenation, single/double/triple bonds, structural
   formulae to C₅, chain/position isomerism, homologous series, simple (trivial + IUPAC) naming for
   one-functional-group compounds; alkanes/alkenes/alkynes (prep of methane/ethane/ethene/ethyne,
   addition/substitution reactions), ethanol (prep, properties, denatured alcohol), acetic acid
   (properties, esterification, uses).

Prerequisites (IX): language of chemistry (symbols, valency, formulae, balancing), types of
chemical change, water (hardness, purification), atomic structure/bonding introduction, periodic
table history, hydrogen study, gas laws (Boyle/Charles), atmospheric chemistry (acid rain, ozone).
Everything studied with reactants/products/conditions/observations and balanced equations.

### 3.3 ICSE Class X — Biology, Science Paper 3 (52)

2028 grouping (six units); 2027 regroups units 1/4/5 — see warning below.

1. **Basic biology** — chromosome structure in elementary terms (chromatin, chromatid, centromere,
   DNA/gene), cell cycle (interphase phases), mitosis stages in plant vs animal cells, meiosis only
   as a reduction division (stages excluded), significance/differences of the two divisions.
2. **Plant physiology** — absorption by roots (osmosis, tonicity, plasmolysis, active/passive
   transport, ascent of sap), transpiration (significance, potometer and limits, stomatal
   potassium-ion theory, guttation/bleeding); photosynthesis (chloroplast site, light/dark phases in
   outline, factor experiments incl. destarching/starch test, carbon cycle); plant growth regulators
   (auxins, gibberellins, cytokinins, ABA, ethylene) and tropic movements.
3. **Human anatomy and physiology** — the deep unit, six sub-systems: respiratory (mechanism,
   volumes, altitude/hypoxia, tissue respiration); circulatory (blood composition, coagulation,
   heart and named vessels, double circulation, pulse/BP, blood groups ABO/Rh, hepatic portal
   system, lymph); excretory (kidney/nephron, ultrafiltration/reabsorption/secretion, urine
   constituents normal and abnormal, dialysis/stones/gout); nervous (neuron, brain/spinal cord
   regions, reflex arc, autonomic system, eye and ear structure/defects, stereoscopic vision);
   endocrine (adrenal/pancreas/thyroid/pituitary, hypo/hyper-secretion, feedback); reproductive
   (organs, gametes, fertilisation/placenta/menstrual cycle, sex hormones, twins).
4. **Genetics** — Mendel's three laws, mono- and dihybrid crosses (phenotype-only for dihybrid),
   core terms (allele, homozygous, mutation, autosomes/allosomes…), sex determination, X-linked
   inheritance limited to haemophilia and colour blindness.
5. **Population** — explosion causes, demography terms, consequences, control (including surgical
   methods and contraceptive options).
6. **Environmental concerns and pollution** — sources/pollutants by medium (air/water/soil/noise/
   thermal/radiation/biomedical), biodegradable vs non-biodegradable waste, greenhouse effect,
   acid rain, ozone depletion, and a catalogue of control measures.

> **Exam-year warning (ICSE Biology):** the 2027 edition has a standalone **Human Evolution** unit
> (Lamarck, Darwin/natural selection, human ancestors and their traits) and "Pollution" as unit 6;
> the 2028 edition drops the standalone evolution unit and promotes Genetics. Current Class X
> (2026-27) students sit the 2027 paper. Publishing 2028-shaped Biology notes to them would be a
> factual error. Decide cohort first; the delta is one extra note, not a structural rebuild.

Prerequisites (IX): cell and tissues, flowering plants (flower, pollination, fertilisation),
seed germination and plant respiration, economic biology (microbes in industry), introductory
human anatomy (nutrition/digestion, skeleton/locomotion, skin, breathing), health and hygiene
(disease types, immunity, health organisations), waste generation/management.

### 3.4 ICSE Class X — Mathematics (51)

Seven units, 3 hrs/80 marks, mathematical tables permitted. Paraphrased scope:

1. **Commercial mathematics** — GST computation (SGST/CGST, discounts, list vs cost price, inverse
   cases); banking (recurring deposits: interest and maturity formula); shares and dividends
   (face/market value, income, return; brokerage/fractional shares excluded).
2. **Algebra** — linear inequations (set notation, number-line representation); quadratic equations
   (nature of roots via discriminant, factorisation and formula methods); ratio and proportion
   (continued/mean proportion, componendo/dividendo family); polynomial factorisation via factor
   and remainder theorems (degree ≤ 3); **2×2 matrices** (order, addition/subtraction/multiplication,
   null/identity); **arithmetic and geometric progressions** (general term, sum to n terms);
   coordinate geometry (reflection in lines/origin/invariant points; section and midpoint formulae
   incl. centroid; slope, equations of lines, parallel/perpendicular conditions).
3. **Geometry** — similarity (SSS/SAS/AA conditions, basic proportionality theorem, areas ∝ squares
   of sides, map/model applications); loci (three specified loci, proofs excluded); circles (angle,
   cyclic-quadrilateral, tangent–secant and chord properties — mostly with proofs; tangents from an
   external point; circumscribing/inscribing circles on triangles and a regular hexagon).
4. **Mensuration** — cylinder, cone and sphere only (curved/total surface area and volume;
   combination of solids, melting/recasting; **frustum excluded**).
5. **Trigonometry** — the three Pythagorean identities used to prove simple expressions
   (0–90°); heights and distances with tables (two-right-triangle cases excluded).
6. **Statistics** — mean (direct, shortcut, step-deviation), median and mode for raw/arrayed and
   grouped data; histograms (mode from histogram) and less-than ogive (quartiles/median from
   ogive, interquartile range).
7. **Probability** — sample space, events, definition, simple single-event problems only.

Prerequisites (IX): pure arithmetic, commercial maths intro, algebra (indices, simultaneous
equations, identities), geometry (angles, triangles, congruence, circles intro), statistics,
mensuration, trigonometry intro, coordinate geometry intro — several "NCERT-only" Class X topics
below actually live here, so check IX before dropping anything.

### 3.5 ISC Class XII — Physics (861)

Theory 70 marks, nine units (weightages in brackets are the official unit groupings):

1. **Electrostatics** (14 with unit 2) — charges/quantisation, Coulomb's law, field/dipole/flux,
   Gauss's theorem applications; potential/potential energy, capacitance.
2. **Current electricity** — drift/mobility, Ohm's law from drift, resistivity, Kirchhoff,
   Wheatstone/meter bridge, potentiometer (pd, internal resistance, comparison of emfs).
3. **Magnetic effects and magnetism** (16 with unit 4) — Biot–Savart and Ampère laws, force on
   moving charges/conductors, parallel-wire force and the ampere, galvanometer and conversions;
   magnetism in matter (dipoles qualitative, dia/para/ferromagnetism, electromagnets).
4. **Electromagnetic induction and AC** — Faraday/Lenz, self/mutual induction, transformer;
   AC values, reactance/impedance, series LCR/resonance, power, AC generator.
5. **Electromagnetic waves** (2) — displacement current (idea), transverse nature, spectrum
   order/properties/uses.
6. **Optics** (18) — ray optics (mirror/lens formulae with derivations, prism minimum deviation,
   dispersion, spherical-surface refraction, lens combinations, power) and optical instruments
   (simple/compound microscope, refracting/reflecting telescope, magnifying powers, resolving power
   of the compound microscope); wave optics (Huygens' principle with proofs of reflection/refraction
   laws, interference and Young's double slit, single-slit Fraunhofer diffraction).
7. **Dual nature of radiation and matter** (7) — photoelectric effect/Einstein equation,
   de Broglie waves, Davisson–Germer (qualitative).
8. **Atoms and nuclei** (6) — Rutherford scattering, Bohr model and hydrogen spectrum series;
   nucleus composition/size, mass defect and binding energy, fission (chain reaction, reactor,
   bomb) and fusion.
9. **Electronic devices** (7) — energy bands, intrinsic/extrinsic semiconductors, p–n junction,
   diode characteristics/rectifiers, LED/photodiode/solar cell, Zener diode as voltage regulator
   (bridge rectifier of four diodes excluded).

Class XI (same PDF, prerequisite/carried weight in school assessments): physical world and
measurement, kinematics, laws of motion, work/power/energy, rotation, gravitation, bulk matter
properties, thermodynamics, kinetic theory, oscillations and waves — i.e. the NCERT Class 11 list,
grouped under ten ISC headings.

### 3.6 ISC Class XII — Chemistry (862)

Theory 70: **Physical 25** (units 1–3), **Inorganic 14** (4–5), **Organic 31** (6–10).

1. **Solutions** — concentration units, gas solubility (Henry), Raoult's law, ideal/non-ideal and
   azeotropic mixtures, all four colligative properties with derivations, abnormal molar mass,
   van't Hoff factor and degree of association/dissociation.
2. **Electrochemistry** — galvanic cells, electrode potentials and the electrochemical series,
   Nernst equation and ΔG–emf–K relations, conductance and Kohlrausch's law, Faraday's laws,
   cells/batteries (incl. fuel cell), corrosion.
3. **Chemical kinetics** — rate (average/instantaneous), law of mass action, order vs molecularity,
   zero/first-order integrated equations and half-life, collision theory and activation energy,
   Arrhenius equation, reaction mechanism/rate-determining step.
4. **d- and f-block elements** — trends and reactivity, lanthanoid contraction, actinoid comparison;
   potassium permanganate and dichromate (structure, extraction equations, oxidising behaviour in
   three media, titrations).
5. **Coordination compounds** — ligands, coordination/oxidation numbers, IUPAC naming, isomerism,
   Werner/VBT/CFT bonding, colour/magnetism, stability constants, uses.
6. **Haloalkanes and haloarenes** — C–X bond nature, substitution mechanisms/optical activity,
   directive influence in haloarenes; environmental cases (DDT, freons, chloroform, iodoform, CCl₄).
7. **Alcohols, phenols and ethers** — incl. dihydric/polyhydric alcohols, Lucas test distinctions,
   phenol acidity/substitution, ether Williamson-type chemistry (per official scope).
8. **Aldehydes, ketones and carboxylic acids** — nucleophilic addition, oxidation/reduction,
   α-hydrogen chemistry (incl. Hell–Volhard–Zelinsky), ring substitution by –COOH, acid tests/uses
   (formic, acetic, benzoic).
9. **Organic compounds containing nitrogen** — amines (prep incl. Gabriel/Hofmann, basicity order,
   Hinsberg/carbylamine distinction tests), aniline chemistry (acylation, diazotisation, ring
   substitution), **cyanides and isocyanides**, **diazonium salts** (Sandmeyer, Gattermann,
   Balz–Schiemann, coupling reactions).
10. **Biomolecules** — carbohydrates with structure-establishing reactions for glucose/fructose,
    oligo-/polysaccharides, proteins (levels qualitatively, denaturation), enzymes/hormones in
    outline, vitamins by class and deficiency, nucleic acids in outline.

Class XI: basic concepts, atomic structure, periodicity, bonding, thermodynamics, equilibrium,
redox, organic principles/techniques, hydrocarbons, plus prescribed laboratory techniques —
again the NCERT Class 11 list, with general-chemistry practicals (titrations, chromatography,
salt/preparation work) spelled out in the ISC text where NCERT is thinner.

### 3.7 ISC Class XII — Biology (863)

Theory 70, five units (all structures/diagrams are required teaching items):

1. **Reproduction** (16) — sexual reproduction in flowering plants (micro/megasporogenesis,
   pollination types/agents, pollen–pistil interaction, artificial hybridisation, double
   fertilisation, seed/fruit development, apomixis/parthenocarpy/polyembryony, mango/coconut fruit,
   bean/maize seeds); human reproduction (gametogenesis, menstrual cycle, fertilisation to
   blastocyst, implantation, placenta/parturition/lactation in outline); reproductive health
   (contraception, MTP, amniocentesis, infertility and ART definitions, STDs with symptoms/prevention).
2. **Genetics and evolution** (15) — Mendelism plus deviations (incomplete dominance, codominance/
   multiple alleles, pleiotropy, polygenic inheritance), pedigree-chart reading, chromosomal theory,
   sex determination across humans/birds/bees/grasshoppers, linkage/crossing over, mutation types,
   human genetic and chromosomal disorders; molecular basis (DNA-as-genetic-material experiments,
   replication, transcription/translation in outline, genetic code, lac operon, genome project,
   DNA fingerprinting); evolution (origin of life, evidences, Darwin and modern synthesis,
   Hardy–Weinberg with numericals, human ancestors trait-by-trait).
3. **Biology and human welfare** (14) — health and disease (pathogens, transmission, major viral/
   bacterial/protozoal/helminthic/fungal diseases, Widal and ELISA diagnostics, immunity and antibody
   classes, interferons, cancer, AIDS lifecycle outline, drug/alcohol abuse); microbes in welfare
   (food/industrial products incl. named enzymes and antibiotics, sewage treatment, biogas,
   biocontrol agents, biofertilisers and IPM).
4. **Biotechnology and its applications** (10) — rDNA principles/processes (restriction enzymes,
   vectors incl. BAC/YAC, host transfer, selection, PCR, bioreactors, downstream processing);
   applications (Bt crops/RNAi, micropropagation, somatic hybridisation, insulin/vaccines, stem
   cells, SCID gene therapy, molecular diagnostics, transgenic animals, GEAC, biopiracy/biopatents).
5. **Ecology and environment** (15) — organisms and populations (attributes, growth models with
   equations, all interaction types incl. Gause's principle); ecosystem (productivity, decomposition
   steps, energy flow, pyramids, pond ecosystem); biodiversity (patterns, species–area relation,
   importance arguments, loss causes, in-situ/ex-situ conservation, hotspots, Ramsar sites,
   Red Data Book, historic convention agenda).

Class XI: diversity, structural organisation, cell and biomolecules, cell cycle, plant physiology
(photosynthesis/respiration/growth), human physiology systems — plus a distinctive practical
taxonomy block (seven flower families: dissection, floral formula/diagram, ovary sections), soil and
enzyme studies, DNA isolation and slide preparation. Theory-to-practical integration is stronger
than in NCERT practicals; notes alone will not cover Paper II.

### 3.8 ISC Class XII — Mathematics (860)

Theory 80, seven units. **Calculus alone is 35 marks** — the single biggest weighting signal in ISC.

1. **Relations and functions** (10) — relation types (equivalence etc.), function types, inverses/
   composites; inverse trigonometric functions (principal branches, graphs, properties, double/
   triple-angle formulae and applications).
2. **Algebra** (10) — matrices (types to 3×3, operations, invertibility) and determinants
   (properties, area/collinearity, solving linear systems via inverse).
3. **Calculus** (35) — continuity (incl. removable-discontinuity types, |x|/[x] differentiability),
   differentiation (chain/implicit/parametric/logarithmic, second order, differentiation w.r.t.
   another function); applications (tangents/normals, angle between curves, maxima/minima tests and
   optimisation, increasing/decreasing); integrals (substitution, partial fractions, by parts,
   definite integrals and properties incl. parity results); area under/between curves (lines, circles,
   parabolas, ellipses, polynomial, modulus, exponential/logarithmic); differential equations
   (variable-separable, homogeneous, and linear first-order forms and the x/y-swapped variants;
   **second-order excluded**).
4. **Vector algebra** (5) — direction cosines/ratios, types, position vectors, section formula,
   dot/cross products with projections and area applications (theorem proofs by vectors excluded).
5. **Three-dimensional geometry** (6) — lines/planes in Cartesian and vector form, coplanar/skew
   lines, shortest distance, angles between lines/planes and line–plane, point–plane distance.
6. **Linear programming** (5) — formulation, constraints/objective, graphical method in two
   variables to three non-trivial constraints, feasible/infeasible/optimal regions.
7. **Probability** (9) — conditional probability, multiplication/total-probability theorems, Bayes,
   independent events, random variable, its distribution and **mean** (variance/SD and binomial-model
   treatment are not in the XII heading list — verify against the 2027 text before reusing our
   probability notes wholesale).

Class XI: sets/functions, algebra (complex numbers, sequences), coordinate geometry, calculus
intro (limits/derivatives), statistics and probability — the NCERT Class 11 maths list, grouped
into five ISC units.

## 4. Style/scope facts that affect accuracy independent of topic overlap

- **Named inclusions and exclusions are examinable.** ICSE states e.g. "no numericals on latent
  heat of vaporisation", "frustum not included", "logs/tables permitted" (Maths), "bridge rectifier
  of 4 diodes not included" (ISC Physics), "second-order differential equations excluded" (ISC
  Maths). Notes must surface these, or students will over-prepare wrong subtopics.
- **Derivation policy is specified per topic** (some formulae derived, most used directly at ICSE).
  NCERT derivations often exceed ICSE requirements and fall short of ISC ones (optics).
- **Equations, diagrams and observations are assessed artefacts** in CISCE Chemistry/Biology:
  reactions with conditions, labelled structures, experimental procedures (fountain experiments,
  potometer, destarching). Text-only NCERT-style notes under-serve this unless diagram/equation
  sections are added.
- **Practical/internal assessment is 20% (ICSE) / 15+10+5 (ISC)**, school-assessed. Our reader
  model (notes + NCERT PDF links) has no equivalent artefact; a CISCE launch should at least
  signpost the prescribed practical lists. This is scope, not a blocker for theory notes.

## 5. Overlap / delta comparison vs our NCERT bundles

Reading guide: **Overlap** = bundle chapter(s) usable as the spine. **CISCE-only delta** = in the
CISCE syllabus, absent (or only incidental) in our bundles — needs new writing. **NCERT-only** =
in our bundles, not in the CISCE terminal-year list — drop, demote, or move to the other class
(check the IX/XI prerequisite units first; several live there).

### 5.1 ICSE Class X Physics vs `class-10-science.json` (Physics parts) + `class-9-science.json`

| CISCE unit | Overlap (reuse spine) | CISCE-only delta | NCERT-only / reposition |
| --- | --- | --- | --- |
| Force, Work, Power, Energy | Work/energy definitions exist in NCERT C9 "Work and Energy" only | **Almost everything**: moments/equilibrium, centre of gravity, energy forms/conversions, conservation with pendulum, **machines (levers/pulleys, MA/VR/η)** — a fresh unit | NCERT C10 has no chapter here at all |
| Light | NCERT C10 "Light — Reflection and Refraction" + C9 mirrors | **TIR and prism geometries, lateral displacement, lens power, magnifying glass, EM-spectrum order/uses, scattering** | Eye-defect corrective diagrams belong to ICSE **Biology**, not Physics; mirror-formula derivations exceed ICSE X need |
| Sound | NCERT C9 "Sound" (waves, echo basics) | **Resonance/forced/damped vibrations, loudness–intensity–decibel distinctions, SONAR uses** | — |
| Electricity & Magnetism | NCERT C10 "Electricity" + "Magnetic Effects" (Ohm, series/parallel, heating, field/motor/generator basics) | **Internal resistance/emf treatment, house wiring/ring system, fuse/MCB/earthing/plug safety, electrical energy billing numericals, transformer** | — (overlap strongest here) |
| Heat | Nothing in C10 Science bundle | **Whole unit fresh**: specific heat, calorimetry/mixtures, latent heat of fusion, curves | (NCERT routes this to Class 11 Thermal/Thermodynamics — wrong level) |
| Modern Physics | Nothing in C10 bundle | **Whole unit fresh (qualitative)**: radioactivity, isotope uses, background radiation, fission/fusion | (NCERT routes nuclei to Class 12 — reuse facts, rewrite at X depth) |

**Verdict:** ~45% topic overlap, concentrated in Light/Electricity. Three of six units are
essentially new at this level.

### 5.2 ICSE Class X Chemistry vs `class-10-science.json` (Chemistry parts) + `class-11-chemistry.json`

| CISCE unit | Overlap | CISCE-only delta | NCERT-only / reposition |
| --- | --- | --- | --- |
| Periodic properties | NCERT C10 parts of "Metals and Non-Metals"; C11 "Classification…Periodicity" (level-down: no orbitals) | Six named property trends treated quantitatively; Period-4 restriction and group-family focus | C10 reactivity-series/corrosion framing is not the ICSE axis |
| Chemical bonding | C10 carbon chapter (covalent basics); C11 "Chemical Bonding" (level-down to dot structures) | **Coordinate bonding** (H₃O⁺/NH₄⁺ lone-pair treatment), ionic-vs-covalent property comparison table | Orbital/VSEPR/hybridisation content in our C11 bonding notes must be cut |
| Acids, Bases, Salts | NCERT C10 "Acids Bases and Salts" — strongest reuse in ICSE Chem | Salt-type taxonomy (acid/basic/complex), acid/base classifications, six salt-preparation methods, acid-on-salt actions | Everyday-acids/pH-of-substances material demote |
| Analytical Chemistry | Nothing | **Wholly fresh**: NaOH/NH₄OH dropwise-vs-excess colour code for six cations, amphoteric cases | Qualitative-analysis practicals in ISC/C11 don't substitute |
| Mole concept & Stoichiometry | C11 "Some Basic Concepts" (level-down) | **Gay-Lussac/Avogadro/molar-volume-at-STP, vapour density, atomicity-type problems** | Percentage-composition depth can be trimmed to CISCE scope |
| Electrolysis | Incidental in C10 (ionic conduction) | **Wholly fresh as a unit**: selective discharge, three named electrolyses, electroplating/refining | — |
| Metallurgy | NCERT C10 "Metals and Non-Metals" (occurrence/reactivity only) | **Mostly fresh**: dressing/roasting/calcination, **Baeyer + Hall–Héroult**, alloy compositions | — |
| Study of Compounds (HCl, NH₃, HNO₃, H₂SO₄) | C10 acids chapter touches HCl properties only | **Four fresh compound studies**: lab preparations, Haber/Ostwald/Contact processes, fountain experiments, each acid's reaction catalogue and tests | — |
| Organic Chemistry | NCERT C10 "Carbon and Its Compounds" (fuels, homologous basics) | **Systematic**: isomerism types, one-function naming (trivial+IUPAC), named preparations (methane/ethane/ethene/ethyne routes), ethanol-by-hydrolysis, addition-reaction set | C10 "fuels/environment" and detailed carboxylic-acid reaction lists exceed/differ from scope |

**Verdict:** ~40% overlap. The four named-compound studies plus Analytical Chemistry,
Electrolysis and Metallurgy are the largest single-subject writing load in ICSE X.

### 5.3 ICSE Class X Biology vs `class-10-science.json` (Bio parts) + C11/C12 Biology

| CISCE unit | Overlap | CISCE-only delta | NCERT-only / reposition |
| --- | --- | --- | --- |
| Basic Biology (chromosome, cell cycle) | C11 "Cell Cycle and Cell Division", "Cell" (level-adjust) | Chromosome elementary terms; meiosis-as-concept-only framing | Full meiosis stages (C11/C12 depth) excluded at ICSE X |
| Plant Physiology | C11 "Photosynthesis", "Respiration in Plants", "Plant Growth" (re-level) | **Absorption/osmosis/transpiration experiment set (potometer, CoCl₂ paper), K⁺ stomatal theory, tropic movements, ascent-of-sap forces** | Photorespiration/C₄/CAM detail in our C11 notes exceeds scope |
| Human Anatomy & Physiology | C11 Breathing/Circulation/Excretory/Neural/Chemical chapters + C12 Human Reproduction (all need re-levelling to X, with diagrams) | **Depth items absent in NCERT C10**: respiratory volumes, altitude effects, ABO/Rh, hepatic portal, urine abnormal constituents, eye defects, named-gland hypo/hyper-secretion, feedback | Our C10 "Life Processes/Control" summaries are far too shallow to reuse as-is |
| Genetics | C12 "Principles of Inheritance" (level-down: phenotype-only dihybrid) | X-linked limitation (haemophilia/colour blindness only), autosome/allosome terms | Morgan/linkage, deviations, pedigree (ISC material) excluded |
| Population | C12 "Reproductive Health" fragments; C10 "Our Environment" fragments | Demography terms, explosion consequences, surgical/contraceptive catalogue as a standalone note | — |
| Pollution / Environment | C10 "Our Environment" (food chains/ecosystem — largely **not** ICSE X axis) | **Pollutant-by-medium catalogue, waste types, control-measures list** as specified | Ecosystem/food-web content moves to ISC prep, not ICSE X |
| (2027 only) Human Evolution | C12 "Evolution" (level-down heavily) | Lamarck + Darwin units and ancestor-trait table — include only for the 2027 cohort | 2028 cohort: drop |

**Verdict:** ~35–40% direct overlap at note level, but the *sources* exist in our C11/C12
bundles — the work is re-levelling and diagram-heavy restructuring, plus fresh Plant Physiology
experiments and Population/Pollution catalogues. Highest rewrite share of the four ICSE subjects.

### 5.4 ICSE Class X Mathematics vs `class-10-mathematics.json` (+ `class-9-mathematics.json`, C11/C12 Maths)

| CISCE unit | Overlap | CISCE-only delta | NCERT-only / reposition |
| --- | --- | --- | --- |
| Commercial Mathematics | Nothing in C10 bundle | **Wholly fresh three-note block**: GST, recurring deposits, shares/dividends | — |
| Algebra | Quadratic equations, AP, coordinate basics (C10); polynomials chapter (partial) | **Linear inequations, ratio-proportion property family, factor/remainder theorems, 2×2 matrices, GP, reflections/invariant points, centroid** | Real Numbers (HCF/LCM/irrationality) and Pair of Linear Equations have **no Class X unit** — check IX units before dropping; polynomial zeros/graphs not in CISCE X scope |
| Geometry | C10 "Triangles" (similarity/BPT core), "Circles" (angle properties core) | **Loci, cyclic/tangent–secant theorem set with proofs, alternate-segment theorem, tangent/circumscribe/inscribe constructions** | Congruence (IX-level) and circle-area/sector mensuration not in CISCE Geometry |
| Mensuration | C10 "Surface Areas and Volumes" (cylinder/cone/sphere subset) | Melting/recasting and combination-of-solids problem types | **Frustum explicitly excluded; cuboid/cube/composite NCERT set demote**; "Areas Related to Circles" chapter has no CISCE X home |
| Trigonometry | C10 "Applications of Trigonometry" (heights/distances core) | Identity-proving with all three Pythagorean identities; table-based working | Standard-angle-value memorisation tables can be trimmed |
| Statistics | C10 "Statistics" (mean/median/mode grouped) | **Histograms (mode from graph), ogive quartiles/IQR, step-deviation method as named** | Empirical median–mode relation is NCERT-only flavour |
| Probability | C10 "Probability" (single-event core) | Sample-space/event terminology framing | Classical-with-balls depth can be trimmed to CISCE's single-event limit |

**Verdict:** ~60% overlap — the best ICSE X reuse after Physics Light/Electricity — but
Commercial Mathematics (no NCERT analogue at all), Matrices/GP/Inequations (borrowed from our
C11/C12 notes, re-levelled), and the Circle-theorem set are material new writing.

### 5.5 ISC Class XII vs our Class 11+12 PCMB bundles

| Subject | Overlap | CISCE-only delta | NCERT-only / reposition |
| --- | --- | --- | --- |
| Physics (861) | **Very high (~85–90%)**: our 14 C12 chapters map 1-to-1 onto the 9 ISC units (grouped differently, same physics) | Potentiometer/Wheatstone/meter-bridge numerical emphasis; lens-maker and instrument magnifying-power **derivations**; compound-microscope resolving power; Zener/LED/photodiode/solar-cell specifics; bar-magnet-as-solenoid treatment | Wave-optics **polarisation** has no ISC XII heading (check 2027); semiconductor fabrication detail in C12 bundle demote |
| Chemistry (862) | **Very high (~85–90%)**: our 10 C12 chapters match ISC units 1–3, 5–8, 10 by title | KMnO₄/K₂Cr₂O₇ **extraction equations**; coordination stability constants; di/polyhydric alcohols + Lucas; HVZ and ring-substitution details; **cyanides/isocyanides and named diazonium reactions** (our Amines note mentions Sandmeyer once — grep-verified); biomolecule structure-proof reactions | p-block (not in our bundle either); named-reaction depth in haloalkane notes needs CISCE's environmental set (DDT/freons) |
| Biology (863) | **Very high (~85–90%)**: our 13 C12 chapters map into the 5 ISC units; C11 bundle supplies prerequisites and the taxonomy practical context | Pedigree-chart practice; sex determination beyond humans; antibody classes/interferons; cancer diagnostics; enzyme/product catalogue (cyclosporin, statins, streptokinase…); BAC/YAC vectors, micropropagation/somatic hybridisation, GEAC/biopiracy cases; Gause/interaction catalogue; biodiversity conventions/hotspots/Ramsar specifics | Enhancement-of-food-production material is absent from both rationalised NCERT bundles and ISC — correctly nothing to do |
| Mathematics (860) | **High (~85%)**: our 13 C12 chapters map onto the 7 ISC units; C11 bundle covers the XI prerequisites | Homogeneous + linear differential equations; scalar projection; area-bounded-by-ellipse/circle/month-type curves; removable-discontinuity taxonomy; differentiation w.r.t. another function; LP to three constraints | Bernoulli/binomial distribution, variance — not in ISC XII heading list (probability unit ends at mean of a random variable) |

**Verdict:** ISC XII is a regrouping + delta-section job on existing notes, not a rewrite.
The main risks are *weighting* (Calculus 35/80, Optics 18/70, Organic 31/70 — our notes should
re-tag emphasis to match) and *named-delta checklists* above, not missing chapters.

## 6. Concrete authoring plan

Assumptions: one "note" ≈ one existing bundle chapter (theory + key results + worked examples,
~11 min read). Estimates are authoring hours for one writer including a scope audit against the
CISCE exclusion lines; diagram-heavy Biology/Chemistry notes sit at the top of each range.
Reuse = adapt existing note (restructure to CISCE headings, add delta section, fix derivation
policy, re-tag examTags/weightage, drop NCERT-only sections). Fresh = write from scope list.

### Phase A — ISC Class XII first (fastest credible CISCE launch, ~140–200 hrs, 37 notes)

| Subject | Notes | Strategy |
| --- | --- | --- |
| Physics 861 | 14 (our C12 chapters, regrouped into 9 ISC units in the UI) | Reuse 11 with delta sections; hybrid-rewrite 3 (Optics-instruments, Current-electricity practicals, Electronic devices) |
| Chemistry 862 | 10–11 | Reuse 8; hybrid 2–3 (d/f-block with extraction equations; Organic-N expanded from Amines: cyanides/isocyanides/diazonium) |
| Biology 863 | 13 (regrouped into 5 ISC units) | Reuse 11; hybrid 2 (Genetics: pedigrees/deviations; Human Welfare: diagnostics/microbe-product catalogue) |
| Mathematics 860 | 13 (regrouped into 7 ISC units) | Reuse 11; hybrid 2 (Calculus weight reset to 35 marks — add continuity/diff-eq deltas; Probability trimmed to CISCE list) |

Exit criteria: every ISC unit heading in §3.5–3.8 has ≥1 note; every "CISCE-only delta" row in
§5.5 is either a labelled section or a new note; NCERT-only items (polarisation, binomial
distribution) are hidden from ISC view, not deleted.

### Phase B — ICSE Mathematics + Physics (hybrid launch, ~95–130 hrs, ~21 notes)

- **Mathematics (~50–70 hrs, 12 notes):** fresh Commercial block (GST / Banking-RD / Shares, 3
  notes — no reuse exists); reuse-delta Algebra core (quadratics, AP, coordinate lines) and
  re-levelled borrows from C11/C12 for Inequations, GP, 2×2 Matrices; fresh/deeper Geometry
  (similarity applications, Loci, Circle theorems + constructions, 3 notes); Mensuration
  narrowed to cylinder/cone/sphere with recasting; Trigonometry identity-proving delta;
  Statistics histogram/ogive delta. Drop/deprioritise Real Numbers and Areas-Related-to-Circles
  for the ICSE view (after checking IX units).
- **Physics (~45–60 hrs, 9 notes from 6 units):** reuse-delta Light-refraction and Electricity
  from C10 Science; hybrid Sound (from C9 Sound + resonance delta); fresh Force/Machines,
  Heat/Calorimetry, Modern Physics, and the domestic-wiring/safety section. Eye content goes to
  Biology, not Physics.

### Phase C — ICSE Chemistry + Biology (fresh-heavy, ~130–170 hrs, ~20 notes)

- **Chemistry (~70–90 hrs, 11 notes):** reuse-delta Acids/Bases/Salts and Organic basics;
  level-down rewrites of Periodic Properties, Bonding (cut orbitals/VSEPR/hybridisation),
  Mole/Stoichiometry (from C11 Basic Concepts); **fresh:** Analytical Chemistry, Electrolysis,
  Metallurgy (incl. Al extraction), and Study of Compounds split into 4 notes (HCl, NH₃, HNO₃,
  H₂SO₄ — preparations, industrial processes, tests).
- **Biology (~60–80 hrs, 9–10 notes):** restructure Human Anatomy into 6 system notes sourced
  from C11/C12 physiology chapters but rewritten to ICSE depth with labelled-diagram sections;
  Plant Physiology rebuilt around the experiment set (osmosis/transpiration/photosynthesis
  factors, potometer limits); Genetics levelled down from C12 Principles; Population and
  Pollution as catalogue notes; Basic Biology cell-cycle note. **Add the Human Evolution note
  only if targeting the 2027 cohort** (§3.3).

**Programme total: ~350–490 authoring hours** for ~75–80 CISCE notes (ISC ~37 reusing ~85% of
existing text; ICSE X ~40 notes reusing ~45–60% conceptually but requiring restructuring in
almost every note). This excludes app work (board/subject navigation, examTags, IX/XI
prerequisite links) and any practical-work artefacts.

Sequencing advice: ship Phase A (ISC XII) as "ISC Class XII notes — built on our Class 12
bundles, CISCE scope-checked" first; it is the only tranche where marketing language like
"adapted for ISC" is straightforwardly true. ICSE X should launch per-subject (Maths/Physics
in Phase B) rather than as a half-finished "ICSE Science" promise, because our C10 Science
bundle is a single mixed book while CISCE examines three separate papers.

## 7. Accuracy guardrails (apply to any CISCE authoring)

1. **Pin exam year per cohort** (2027 vs 2028) and re-probe the PDF URLs in §2 before each
   release — CISCE renames uploads by folder year and the HTML indexes are bot-blocked, so
   link-checks must use the direct-PDF list, not landing pages.
2. **Never copy CISCE text**: headings may be referenced; scope must be paraphrased into
   original notes. The PDFs' copyright page prohibits reproduction of the publications.
3. **Surface the exclusions** (§4) inside each note ("Not in ICSE: frustum…") — this is where
   re-tagged NCERT notes most often mislead.
4. **Check the other year of the course** before declaring a topic absent: ICSE/NCERT topics
   move between IX↔X and XI↔XII (e.g. ICSE Physics Sound and Chemistry Mole Concept have IX
   roots; NCERT Real Numbers may sit in ICSE IX Pure Arithmetic).
5. **Weightage honesty**: use the ISC unit marks in §3.5–3.8 and ICSE's paper structure
   (separate Science papers, 20% internal) in tags/copy; do not present ICSE as "Class 10
   Science" singular.

## 8. Bottom line

16 CISCE syllabus PDFs verified live (all direct-PDF 200s; all HTML 403 bot-blocked, as before).
**Biggest deltas:** ICSE X Chemistry's Study of Compounds/Analytical/Electrolysis/Metallurgy
block, ICSE X Biology's experiment-led Plant Physiology and deep Human Physiology, ICSE X
Physics's Machines/Heat/Modern-Physics units, and ICSE X Maths's Commercial Mathematics —
none of which exist in our NCERT bundles at usable depth. **Verdict: ISC XII is feasible now
as reuse-plus-deltas (~85–90% overlap, 140–200 hrs); ICSE X is feasible as a fresh,
NCERT-informed course (~45–60% overlap, 210–290 hrs) and must not be shipped as re-labelled
CBSE notes.**
