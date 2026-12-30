# CourseKit · MVP checklist

Checked items must have evidence in this repository. Open items include partially implemented work. Dependencies after each epic are starting points. Each line describes the acceptance check.

## Next work in priority order

Use this queue to choose the next task. The linked story IDs below carry the full checks. Independent tasks can proceed while waiting for reviewers or measurement access.

| Rank | Outcome | Start with | Evidence needed to close |
| --- | --- | --- | --- |
| 1 | People can author and complete the new interactions without assistance | P07, G12, L06, 4.2, PL19 and W06. Use the [review plan](docs/usability-alpha11.md) and [repair lesson](https://coursekit.onrender.com/#course/academy/repair-lab). | Observe a first-time author creating a second valid answer and a returning learner debugging a failed case. Verify focus, announcements, keyboard-only play and 44 px targets on physical phones and across browser engines. Record devices, barriers and retests. |
| 2 | Establish whether reuse saves model tokens at matched quality | 5.1, K02–K05, K07–K10. Freeze two subject fixtures, a model version and hidden grading keys using [K01](benchmarks/README.md). | Compare standalone, explicit tasks, generators and pinned modules over at least five fresh runs per condition per subject. Count instructions, repairs and one revision. Keep logs private. Report failures, reviewer scores and usage per accepted objective. Leave K06 syntax comparisons until a baseline exists. |
| 3 | Play one authorized clip offline from two different exercises | PL01 → PL02 → PL03 → PL04. Review packaging and cancellation before enabling playback. | One local asset survives export and reimport, works with choice and text, has a transcript, starts only on request and stops on navigation. Reject malformed and oversized assets. Defer recording and speech until this works. |
| 4 | Make harder register exercises possible while preserving old courses | ARM02 after ARM01. First check which ArmQuest problems need instructions outside the current subset. | Compare new instruction results with independent expected states and verify that version 1 files and grades still work. Keep hosted execution out of scope. |

## Alpha 14 • Guided practice and decision-making

- [x] ARM01 Share the code editor across Python and ARM, run custom inputs, show traces per case, report line errors, recover drafts and keep practice runs separate from grading. See [code tests](tests/code.test.js) and [offline ARM walkthrough](tests/arm_browser.py).
- [x] Close PL07, PL09, PL10 and PL37 below. Register three reusable types, expose them in the editor and AI catalog, and compose the fourth experience in Academy. See the [interaction guide](docs/interactions.md) and [executable examples](tests/interactions.test.js).
- [x] Retain the original Academy tasks, add five activities and verify completion, export and reimport of the learner project. See [build tests](tests/build.test.js) and [Chromium walkthrough](tests/academy_browser.py). Narrow and wide Chromium checks cover the new editor workflows. Human reviews remain open.
- [ ] ARM02 Define a separately versioned, bounded extension for a demonstrated teaching gap such as shifts or bitwise operations. Specify operands and wrap rules, add independent edge-case and invalid-input vectors, show each write in the trace and round-trip both versions. Preserve the old format and avoid a native execution dependency.

## Alpha 13 • Academy and the public library

- [x] Publish only Academy, Discrete Mathematics and Linear Algebra. Check the index, packages and removal of unlisted outputs after an explicit local build (tests/site.test.js).
- [x] Teach visual authoring, optional AI drafting, labs, Python, revisions, sharing and review with a single example. Retain the developer route (courses/academy.json, docs/academy.md).
- [x] Complete all 76 activities offline, export the mini-course, import it and check both outcomes in Chromium (tests/academy_browser.py). Verify the 360 and 1280 pixel coding flows (tests/code_browser.py).

## A • Foundations — start here
- [x] A01 Audit ArmQuest at a pinned revision and identify what changes (docs/architecture.md).
- [x] A02 Document stack, cost assumptions, risks and alternatives (docs/architecture.md).
- [x] A03 Separate code, content, tooling and documentation in Git.
- [ ] A04 Fresh checkout passes lint, tests and CI.
- [x] A05 Specify contracts between packages, modules, compiler and runtime. · README and docs/authoring.md
- [x] A06 Record agent working agreement and implementation checks (AGENTS.md).

## B • Format — A02, A05
- [x] B01 Validate a versioned canonical course model. · src/ and tests/core.test.js
- [x] B02 Accept compact declarative JSON with no DSL requirement. · src/ and tests/core.test.js
- [x] B03 Model units, lessons, objectives, exercises, assessments and projects. · tests/views.test.js and courses/
- [x] B04 Preserve identity across reordering. · src/ and tests/core.test.js
- [x] B05 Resolve versioned reusable modules in multiple courses. · courses/ and tests/core.test.js
- [x] B06 Apply defaults and reusable activity templates. · src/model.js and tests/core.test.js
- [x] B07 Declare module competencies required and taught. · src/ and tests/core.test.js
- [x] B08 Reject missing, cyclic and incompatible dependencies. · src/ and tests/core.test.js
- [x] B09 Record source versions, rights and locators. · src/model.js and tests/build.test.js
- [x] B10 Round-trip a portable course package with locked dependencies. · src/model.js and tests/build.test.js

## C • Compiler — B01, B02, D01
- [x] C01 Normalize authoring inputs to canonical data. · src/ and tests/core.test.js
- [x] C02 Reject invalid types, duplicate IDs and broken references. · src/ and tests/core.test.js
- [x] C03 Resolve exact versions of dependencies and templates. · src/ and tests/core.test.js
- [x] C04 Reject invalid answer keys and impossible configurations. · courses/ and tests/core.test.js
- [x] C05 Verify source IDs and locators against supplied source indexes. · tools/source.js and tests/source.test.js
- [x] C06 Rebuild byte-identical packages from identical inputs. · src/model.js and tests/build.test.js
- [x] C07 Diagnose failures by code and file or field. · src/ and tests/core.test.js
- [x] C08 Document create, check, build, test and preview commands. · README and docs/authoring.md
- [x] C09 Failed builds preserve previous valid output. · src/model.js and tests/build.test.js

## D • Extensions — A05, B01
- [x] D01 Resolve compatible namespaced capability manifests. · src/model.js and tests/core.test.js
- [x] D02 Reproduce an exercise from seed and parameters. · src/ and tests/core.test.js
- [x] D03 Standardize grading, feedback and partial credit. · src/ and tests/core.test.js
- [x] D04 Dispatch trusted interactive renderers by capability. · web/ and tests/build.test.js
- [x] D05 Ship choice, multiple select, text, cloze, match, order and number. · courses/ and tests/core.test.js
- [x] D06 Generate variants with bounded parameters. · src/ and tests/core.test.js
- [x] D07 Reuse interactive controls and data visualizations across subjects. · tests/views.test.js and courses/
- [x] D08 Evaluate multiple simultaneous resource constraints. · src/ and tests/core.test.js
- [x] D09 Document a working extension and conformance test. · README and docs/authoring.md
- [x] D10 Imported data cannot execute code or resolve arbitrary files. · src/model.js and tests/build.test.js

## E • Course builder — B, C, D
- [x] E01 Provide model-independent course authoring instructions. · skills/course-builder/SKILL.md and tools/ck.js
- [x] E02 Load only relevant workflow references. · skills/course-builder/SKILL.md and tools/ck.js
- [x] E03 Discover installed capabilities and reusable modules. · skills/course-builder/SKILL.md and tools/ck.js
- [x] E04 Plan objectives and prerequisites before drafting. · skills/course-builder/SKILL.md and tools/ck.js
- [x] E05 Generate one unit from scoped context. · tools/author.js and tests/build.test.js
- [x] E06 Add or revise content without regenerating unrelated units. · tools/author.js and tests/build.test.js
- [x] E07 Check for reusable equivalents before writing. · skills/course-builder/SKILL.md and tools/ck.js
- [x] E08 Repair a broken course using targeted diagnostics. · skills/course-builder/SKILL.md and tools/ck.js
- [x] E09 Count available usage without double-counting cached or reasoning tokens. · tools/author.js and tests/build.test.js
- [ ] E10 Test topic, document and module prompts with a fresh agent.

## F • Documents — B09, C05
- [x] F01 Extract text, Markdown and text-based PDF. · tools/source.js and tests/source.test.js
- [x] F02 Index passages with stable page references. · tools/source.js and tests/source.test.js
- [x] F03 Retrieve a bounded set of relevant passages. · tools/source.js and tests/source.test.js
- [x] F04 Map objectives to source sections. · examples/packing.json and tests/build.test.js
- [x] F05 Connect material claims and answers to passages. · examples/packing.json and tests/build.test.js
- [x] F06 Inspect supporting references while learning. · web/ and tests/build.test.js
- [x] F07 Record source digest or edition. · web/ and tests/build.test.js
- [x] F08 Report missing evidence, invalid references and uncovered objectives. · examples/packing.json and tests/build.test.js
- [x] F09 Keep private originals and extracted text outside distributions. · examples/packing.json and tests/build.test.js

## G • Learning — B, C, D
- [x] G01 Load compiled packages in a responsive player. · web/ and tests/build.test.js
- [x] G02 Navigate units and available lessons. · web/ and tests/build.test.js
- [x] G03 Render explanations, examples, diagrams and exercises. · tests/views.test.js and courses/
- [x] G04 Route submissions through registered handlers. · web/ and tests/build.test.js
- [x] G05 Show explanatory feedback and allow retries. · web/ and tests/build.test.js
- [x] G06 Save attempts and resume by stable ID. · web/ and tests/build.test.js
- [x] G07 Track first-attempt evidence separately from completions. · web/ and tests/build.test.js
- [x] G08 Schedule reviews deterministically. · src/ and tests/core.test.js
- [x] G09 Award XP, milestones and boss clears without blocking retries. · web/ and tests/build.test.js
- [x] G10 Assess several earlier objectives together. · tests/views.test.js and courses/
- [x] G11 Export and restore validated local progress. · web/ and tests/build.test.js
- [ ] G12 Verify mobile, contrast, keyboard, accessible labels and reduced motion.

## H • Presentation — D04, G01
- [x] H01 Tokenize typography, colors, spacing and feedback. · web/ and tests/build.test.js
- [x] H02 Switch appearance independently of course data. · web/ and tests/build.test.js
- [x] H03 Offer Adventure, Terminal and Academia themes. · web/ and tests/build.test.js
- [ ] H04 Install independently versioned asset packs.
- [ ] H05 Resolve semantic asset slots with fallbacks.
- [x] H06 Generate reusable artwork deterministically. · web/ and tests/build.test.js
- [x] H07 Style different subjects without separate frontends. · web/ and tests/build.test.js
- [ ] H08 Review each pilot across all themes and breakpoints.

## I • Courses — D, E, F, G
- [x] I01 Academy learner authors, validates and publishes a course. · Local .coursekit export and reimport in tests/build.test.js
- [x] I02 ArmQuest covers registers, memory, progressive projects and code validation. · tests/views.test.js and courses/
- [ ] I03 Discrete math covers logic through graph theory with an independent assessment. · Alpha 4: 62 lessons and cumulative assessment implemented and tested; independent assessment/review still open (docs/discrete.md).
- [ ] I04 Plant Powered covers nutrition, cooking and a weekly plan with reviewed data.
- [x] I05 Demonstrate real cross-course lesson or capability reuse. · courses/ and tests/core.test.js
- [ ] I06 Independently review each course for accuracy, teaching quality and usability.

## J • Catalog — C08, G01
- [x] J01 Serve a static course catalog. · web/ and tests/build.test.js
- [x] J02 Show objectives, level, prerequisites, time, authorship and rights. · web/ and tests/build.test.js
- [x] J03 Find courses by text and category. · web/ and tests/build.test.js
- [x] J04 Give each course a stable landing route. · web/ and tests/build.test.js
- [x] J05 Launch directly in a browser without an account. · web/ and tests/build.test.js
- [x] J06 Download and reopen portable packages. · web/ and tests/build.test.js
- [x] J07 Document GitHub release and submission steps. · CONTRIBUTING.md, .github/ISSUE_TEMPLATE and tools/release.js
- [ ] J08 Validate community submissions in CI.
- [x] J09 Pin releases to locked dependencies. · CONTRIBUTING.md, .github/ISSUE_TEMPLATE and tools/release.js
- [x] J10 Document and test independent static hosting. · build:site, docs/studio.md, live [Render site](https://coursekit.onrender.com) and byte comparison of downloads.

## K • Efficiency research — establish fixtures early, measure after I
- [x] K01 Specify matched conditions, quality gates and metrics. · benchmarks/README.md
- [ ] K02 Measure standalone app generation.
- [ ] K03 Measure prebuilt player with explicit questions.
- [ ] K04 Measure compact generators on equivalent tasks.
- [ ] K05 Measure a mature reusable library.
- [ ] K06 Benchmark JSON, YAML and DSL including repairs and instruction overhead.
- [ ] K07 Measure targeted expansion and source revision.
- [ ] K08 Establish equivalent learning outcomes and factual quality.
- [ ] K09 Report setup and maintenance costs alongside reuse.
- [ ] K10 Publish methodology, observations and limitations.

## L • Readiness — runs alongside implementation
- [x] L01 Test parsing, dependencies and packaging. · src/model.js and tests/build.test.js
- [x] L02 Exercise seeds, boundaries and correct answers. · src/ and tests/core.test.js
- [x] L03 Verify accepted, equivalent, wrong and malformed answers. · src/ and tests/core.test.js
- [x] L04 Test loading, completion, progression and persistence together. · src/model.js and tests/build.test.js
- [x] L05 Test hostile packages, excessive input, traversal and active content. · src/model.js and tests/build.test.js
- [ ] L06 Run keyboard and accessibility regression checks.
- [x] L07 Run fixtures against all shipped course definitions. · courses/ and tests/core.test.js
- [x] L08 Document setup, authoring, extension, contribution and distribution. · README and docs/authoring.md
- [x] L09 Version, changelog and reproduce release artifacts. · CONTRIBUTING.md, .github/ISSUE_TEMPLATE and tools/release.js
- [x] L10 Provide feedback channels and beta issue templates. · CONTRIBUTING.md, .github/ISSUE_TEMPLATE and tools/release.js

## Public beta • Course Studio

- [x] P01 Provider-neutral AI authoring kit and guided request · src/studio.js, web/studio.js
- [x] P02 Compile pasted AI output or selected files in browser · tests/studio.test.js
- [x] P03 Targeted lesson repair without replacing unrelated content · tests/studio.test.js
- [x] P04 Expand an imported course with a single unit and stable progress · tests/studio.test.js
- [x] P05 Store imported courses locally; download whenever needed · web/app.js
- [x] P06 Verify live static deployment and real-browser user journey · Render live; actual Chrome smoke test for request creation, paste/validation, import, reload and cleanup. Full mobile and keyboard audit remains open.
- [ ] P07 Independent nontechnical-user usability study
- [ ] P08 Moderated public course submissions and discovery beyond curated catalog

## Deferred • outside the MVP

S1 competency types • S2 shared knowledge registry • S3 evidence graph • S4 OCR and advanced document intelligence • S5 expanded plugin ecosystem • S6 adaptive pedagogy • S7 installable PWA • S8 desktop • S9 theme studio • S10 accounts and sync • S11 third-party execution and signing • S12 localization • S13 institutions • S14 library expansion • S15 learner studies.

## Alpha 6 • Reusable authoring toolbox

- [x] T01 Publish a versioned AI-facing capability index and exact examples generated from registered tools. · AI.md, catalog/, npm run catalog:check
- [x] T02 Let Studio authors choose capabilities and reuse scope without needing to know plugin IDs; retain a self-contained fallback. · Studio Basic, Recommended and Custom modes; tests/toolbox.test.js
- [x] T03 Add deterministic quantitative validators for equivalent expressions, quantities and ranges. · math.quantity, math.range, math.polynomial, math.operation
- [x] T04 Add reusable categorization, tabular data and process/state exercises with partial feedback. · classify.groups, data.table, data.aggregate, process.trace, sequence.dependencies
- [x] T05 Add constraint-based graph routes and decision exercises accepting more than one valid construction. · graph.route and plan.constraints; independent oracle checks
- [x] T06 Ship a playable toolbox course demonstrating the new tools and test malformed inputs, bounds and alternative answers. · courses/toolbox.json; tests/toolbox.test.js; three reusable modules
- [x] T07 Conduct naive and skilled author trials; reproduce issues, fix priority failures and record remaining limitations. · docs/usability-audit-alpha6.md; independent agent retest; human study still open
- [x] T08 Verify offline/release consistency, documentation, public catalog and deployment. · 45 tests passed; catalog:check and release:check passed; Render release 8421349 live, version.json and catalog/index.json verified.

## Post-Alpha 6 · Plugin and media ecosystem

Expands deferred S5 (extensions), H04–H05 (assets), S6 (pedagogy), S11 (execution), G12/L06 (accessibility) and K01–K10 (efficiency research). See [plugin roadmap](docs/plugin-roadmap.md) for the Alpha 14 inventory, dependencies and shared verification requirements. PL07–PL10, PL16 and PL37 have shipped. Advertise only tools in the generated catalog. P0 covers shared foundations, P1 broader domains and advanced input, and P2 pedagogy and later extensions. Dependencies refer to PL or existing backlog IDs. Every story carries acceptance criteria. Cross-browser and independent accessibility review remain open under PL19.

### P0 · Shared foundation and multimedia

- [ ] PL01 Define composable activity/media interfaces (D01–D04, T01). **Accept:** reviewed design record maps validation, generation, renderer, reader, grading, optional media service and their version/lock/public-field contracts; existing API 1 remains supported; no arbitrary course-supplied code or forced rewrite.
- [ ] PL02 Design bounded media asset format, import, export and offline storage (PL01, B10, H04–H05). **Accept:** explicit asset IDs/digests/format/rights; documented size/decoded limits, deduplication and quota errors; valid small audio/image fixture round-trips offline; missing, bad MIME, traversal, active content or oversized assets fail; old format-1 courses and progress survive; Studio asset workflow avoids putting blobs into AI prompts.
- [ ] PL03 Implement accessible media renderer lifecycle and security checks (PL01–PL02, G12, L06). **Accept:** native or equivalent keyboard/touch controls, transcript/caption/alt alternatives, no autoplay, narrow CSP review, useful failure/fallback states, navigation cleanup; browser tests offline and across themes; no unsolicited network or microphone use.
- [ ] PL04 Shared audio playback (audio.play; PL02–PL03). **Accept:** lesson or task references one authorized local audio asset by ID; user can play/pause/replay, supported types documented; malformed or unavailable assets safely fail; audio stops on exit; same component usable with ordinary choice and text grading.
- [ ] PL05 Optional on-device speech (audio.speech; PL03–PL04). **Accept:** declarative text/language/rate with bounded parameters and explicit user gesture; choose verified local voices where available; no implicit network/provider requirement, graceful offline/no-voice fallback to readable text; cancellation and pronunciation-quality limitations documented.
- [ ] PL06 Bounded procedural audio stimuli (audio.synthesize; PL03–PL04). **Accept:** deterministic educational tone/noise/silence descriptors with safe frequency, duration, volume and event limits; no sample/code downloads; waveform or event fixtures reproducible, no autoplay and cleanup; original basic demonstrations of frequency/interval concepts.
- [x] PL07 text.select · select contextual lines or sentences (D04, T01; no media dependency). **Accept:** unique stable IDs, keyboard selection, escaped source, configurable acceptable selections, meaningful incorrect/missing/extra feedback and tests for duplicate labels. Demonstrate bug/log reading and source reasoning. · Lines and sentences use stable IDs. See tests/parts.test.js, tests/parts_browser.py and Academy’s repair lab.
- [x] PL08 scale.place · place value on number line or discrete scale (D04, T03). **Accept:** bounded domain/ticks/step/units/interval/tolerance and reachable witness; numeric/keyboard input equivalent to pointer; inclusive/exclusive boundary and malformed/out-of-range tests. Demonstrate estimate and chronology. · Alpha 7 implementation verified in plugins/scale.place.js, tests/math.test.js and Toolbox → Find a position on a scale.
- [x] PL09 sequence.build · construct from tiles with distractors (D04, T04). **Accept:** finite stable tile IDs, repeated labels, multiple accepted sequences, add/reorder/remove/reset via keyboard/touch; reject omitted, extra or overused tiles; demonstrate language and command syntax without executing commands. · See tests/parts.test.js, tests/parts_browser.py and catalog/specs/sequence.build.json.
- [x] PL10 scenario.path · bounded branching decisions (D04, T04–T05, synchronous lifecycle review). **Accept:** data-only graph with stable decisions, feedback and multiple terminal outcomes; validate edges/reachability, reject cycles in v1; replay submitted path independently, no claimed client score, restart/preview semantics; troubleshooting and nontechnical scenarios. · See docs/interactions.md for the synchronous lifecycle, tests/scenario.test.js and tests/scenario_browser.py. PL01 remains open for asynchronous media.
- [ ] PL11 Listening identification recipe (audio.identify; PL04, optionally PL05–PL06). **Accept:** shared media plus existing choice/multi controls can identify a spoken word or original sound; correct/incorrect and unavailable audio tested; introduce a separate registered type only if reusable grading cannot meet the objective.
- [ ] PL12 Listening transcription recipe (audio.transcribe; PL04). **Accept:** shared replay plus text/cloze answers with explicit normalization/aliases and punctuation policy; accessible accommodation distinct from answer leakage; no speech recognition or cloud API required; manual corrected and incorrect examples.
- [ ] PL13 Listening comparison recipe (audio.compare; PL04, optionally PL06). **Accept:** two or more labeled authorized audio stimuli, replay controls, ordinary or justified new comparison grader, no accidental answer disclosure; correct, wrong, missing media and offline cases.
- [ ] PL14 image.hotspot · identify an image region (PL02–PL03). **Accept:** bounded normalized region coordinates and IDs independent of resolution; deterministic region/tolerance grading with overlap policy; equivalent non-pointer selection and accessible labels; demonstrate original geography/diagram examples.
- [ ] PL15 image.label · assign labels to diagram regions (PL14, match). **Accept:** reuse regions and matching semantics; optional decoys/aliases and repeated labels only if explicitly intended; keyboard/touch controls, correct/partial/incorrect and missing-asset fixtures.
- [x] PL16 math.matrix · structured matrix/vector operations (T03–T04, D04). **Accept:** bounded dimensions and exact integer/rational or documented approximate input; compute transpose/product/small determinant and independently verify reference responses; malformed shape, overflow and incompatible dimensions rejected; no general solver claims; reusable matrix/grid renderer and linear algebra fixture. · Alpha 7 implementation verified in plugins/math.matrix.js, web/views.js, tests/math.test.js and Toolbox → Move a point with a matrix.
- [ ] PL17 table.edit · editable structured table (T04, PL01; reuse data.table and PL16 grid where applicable). **Accept:** bounded row/column schema, add/edit/reorder only configured cells/rows, typed answers or declarative invariants, independent grading and partial feedback; reject unknown columns/oversize. Demonstrate accounting and data-cleaning cases beyond fill-in blanks.
- [ ] PL18 answer.expression · narrowly scoped expression equivalence (T03, PL01). **Accept:** document selected bounded grammar/domain not already covered by math.fraction or math.polynomial; exact normalization/equivalence (or specified numerical tolerance), no eval, parser depth/size limits and domain/undefined/alternate-form tests; disallow unrestricted symbolic equivalence claims.
- [ ] PL19 Toolbox media/interaction release and authoring regression gate (completed relevant PL slices, G12, E10, T07, K01). **Accept:** two unrelated course examples per released reusable capability, capability specs and scoped prompts generated only for enabled tools; fresh novice/skilled author checks, real browser offline import/playback/keyboard/mobile tests, original/authorized assets, versioned reproducible release, documented gaps. No token or learning-gain claims without measured evidence.

### P1 · Domain-expanding tools and advanced media input

- [ ] PL20 Explicit local audio recording and replay service (audio.record; PL01–PL04, G11). **Accept:** reviewed permission and async lifecycle; explicit consent/start/stop/delete, duration/size caps, denied/unavailable mic fallback, streams released on exit, local-only data excluded from course export/default backup.
- [ ] PL21 audio.pitch · bounded pitch/intonation practice (PL20, PL06). **Accept:** local frequency analysis with documented range/tolerance/confidence, calibrated synthetic/noisy test signals and reference oracle; silence/low confidence yields retry rather than false failure, alternative non-microphone practice; no accent/clinical assessment.
- [ ] PL22 audio.rhythm · beat/onset practice (PL20, PL06). **Accept:** configurable tempo/window and onset tolerance, deterministic synthetic timing tests, latency calibration and tap-only alternative; microphone/timing limitations documented.
- [ ] PL23 math.plot · evaluate points/curves or inequalities (PL08, PL18 as needed). **Accept:** bounded coordinate domain and closed function primitives; axis/unit labels, keyboard/numeric accessible input, exact or explicit tolerance checks and discontinuity/error fixtures; no arbitrary expression evaluation.
- [ ] PL24 math.proof · structured, constrained proof steps (D04, PL09, PL18 as needed). **Accept:** restricted rule set and verified premise→conclusion steps with alternate valid derivations, reject invalid rule applications; unsupported natural-language proofs use ungraded writing/self-check. Not a general theorem prover.
- [ ] PL25 logic.circuit · bounded Boolean circuits (logic.table, graph.select, PL01). **Accept:** fixed gate/wire schema with input/output labels; reject cycles for combinational circuits, compute truth table independently and accept equivalent valid circuits; accessible textual wiring representation.
- [ ] PL26 sql.query · bounded relational practice (data.table, PL01; reviewed S11 decision for any executable engine). **Accept:** fixed synthetic read-only dataset, bounded query subset and result-set grading including order/duplicates/NULL policy; no unrestricted SQL, network, file access or mutations; equivalent queries and rejected operations tested.
- [ ] PL27 code.execute · execution isolation feasibility only until approved (S11, D10, PL01). **Accept:** reviewed threat model/ADR, explicit opt-in and isolation/resource/time/memory/output/network/filesystem policies plus adversarial test plan; if isolation unavailable use closed interpreters like arm.words; **no general untrusted execution enabled by this story**. Implementation requires separately approved follow-up stories.
- [ ] PL28 music.notation · construct/read symbolic exercises (PL09, PL03; PL06 optional). **Accept:** bounded pitch/duration/clef/time data, original or authorized/public-domain examples only; check declared theory objective independently, keyboard or text alternative; no fetching/reconstructing protected music.
- [ ] PL29 music.keyboard · interactive pitch, interval, scale and chord practice (PL06, PL28 where needed). **Accept:** bounded notes/stimuli and labeled keys, equivalent input, correct/alternate voicings under explicit rules; no autoplay, no runtime inference; original basic exercises.
- [ ] PL30 geo.map · bounded offline spatial reasoning (PL14–PL15). **Accept:** authorized local map/geometry assets with coordinate/projection/region metadata; deterministic placement/region grading and accessible alternatives; no live map tile network dependency.
- [ ] PL31 physics.simulate · bounded educational simulations (process.trace, PL23). **Accept:** one declared model with units, bounded state/time step/parameters and independently verified reference states; no arbitrary code or unsafe real-world instructions; assumptions exposed.
- [ ] PL32 chem.balance · balance chemical equations (PL09, PL18). **Accept:** bounded parsed or structured formulas, integer coefficients and exact atom conservation with stated simplest-ratio policy; malformed/unsupported formulas and alternate valid coefficient representations tested; theoretical practice only.
- [ ] PL33 finance.ledger · accounting practice (data.table, PL17). **Accept:** synthetic transactions, integer minor units and debit/credit invariants; correct and unbalanced ledgers graded, support equivalent valid postings under explicit rules; educational examples, no personal financial advice or real financial data.
- [ ] PL34 spreadsheet.formula · constrained formula practice (PL17–PL18). **Accept:** finite cells and allowlisted operators/functions with explicit references, dependency/cycle/blank/error handling; grade computed results and required concepts; no macros, external links, arbitrary code or file writes.
- [ ] PL35 timeline.build · chronology and ordering (PL08–PL09, sequence.dependencies). **Accept:** compose existing scale/order tools unless interval/uncertainty needs a new schema; support same-date and partially ordered events without false rejection, accessible list alternative, cited event facts and bounds.

### P2 · Pedagogical extensions (not all need new activity IDs)

- [ ] PL36 example.fade · staged worked-example removal (PL17, G05). **Accept:** declarative steps and staged omitted fields with answer/feedback validated; author controls progression and can use existing tasks; preserve accessible complete explanation after attempt; no hidden state leakage into grading.
- [x] PL37 Guided repair · find and repair deliberately incorrect material (PL07, PL09, arm.words). **Accept:** compose localization and correction activities; error locations mapped to feedback, plausible alternatives and no-error controls, prevent intentional mistakes being presented as source facts; add a new ID only for an unmet interaction. · Academy’s repair-lab composes text.select, sequence.build and arm.words. The final control has no bug. See tests/academy_browser.py.
- [ ] PL38 confidence.rate · confidence separate from correctness (G07, G11). **Accept:** optional self-report with clear scale, local persistence/version migration, calibration report without rewarding confidence or changing correctness; no collection/telemetry by default.
- [ ] PL39 rubric.self · guided open-ended assessment (G03, G05, PL38 optional). **Accept:** reusable criteria and model-answer reveal, self-check distinguished from automatically graded mastery; allow multiple valid solutions, no fake subjective AI grading; accessible and exportable without private response disclosure.
- [ ] PL40 hint.progressive · layered guidance (G05, PL36). **Accept:** bounded hint levels, author chooses when to reveal, learner can retry; hint usage recorded separately only with versioned semantics and no surprise XP penalties, feedback remains useful.
- [ ] PL41 assessment.adaptive · local evidence-based practice selection (G07–G10, PL38–PL40, S6). **Accept:** deterministic explainable policy with competency/prerequisite coverage and bounded repetition; simulations for cold start, error streaks and review; human opt-out, no inference service and no learning-effectiveness claims without K08/S15 evidence.
- [ ] PL42 project.checkpoint · staged practical artifact review (I01, author.course, PL39–PL40). **Accept:** stable checkpoint IDs, explicitly graded vs self-reviewable milestones, reusable bounded artifact/validator contracts, resume/export and dependency tests; no untrusted artifact execution or automatic public posting.


## Alpha 7 · Authoring and review

- [x] W01 Register trusted lesson widgets with exact versions, bounded configuration and disposal on navigation. · src/widgets.js, plugins/widgets.json, tests/widgets.test.js and the third-party installation case in tests/build.test.js
- [x] W02 Ship a configurable vector plane, exact row reduction, bundled math reading font and rectangular matrix display. · plugins/math.plane.js, plugins/math.rows.js, web/reader.css and three new Toolbox lessons
- [x] W03 Unlock all courses temporarily, jump to any activity and exit without writing progress. · tests/build.test.js covers tab reload, cross-course navigation and restoration
- [x] W04 Search installed tools and generate recommended, basic, custom and full-context instructions for new courses or additional units. · tests/toolbox.test.js and the generated catalog
- [x] W05 Confirm a newer personal edition only when existing graded tasks survive under the same keys. · tests/widgets.test.js
- [ ] W06 Independently review mobile readability and assistive technology behavior for zoom, matrix navigation, chart labels, sliders, the row stepper and debug controls. Record browser/OS and any remaining problems with PL19.

## Alpha 8

- [x] Publish Linear Algebra and check its exercises and labs (tests/linear-algebra.test.js).
- [x] Support personal forks with independent progress and preview scoped edits (tests/customize.test.js).
- [x] Make longer courses navigable and preserve earlier imports (tests/library.test.js).
- [x] Keep local drafts out of public builds and serve real preview downloads (tests/site.test.js).

## Alpha 9 and follow-up stories

### Authoring
- [x] 1.1 Edit lesson text and common exercise fields in sync with raw JSON, validate before saving and keep format 1 (tests/editor_browser.py). Nested structures still use JSON.
- [x] 1.2 Compare lesson and exercise IDs, keys and content before repair or update. Preserve incompatible editions separately (tests/editor.test.js and tests/editor_browser.py).
- [x] 1.3 Split pasted or local text and Markdown by heading or size, copy sequential part requests (tests/editor.test.js and tests/editor_browser.py).
- [x] 1.4 Share option and explanation warnings between Studio and check (tests/editor.test.js).
- [ ] 1.5 Optional direct provider integration after privacy review. Require deliberate key persistence, a request estimate, retry bounds and a manual fallback.
- [ ] Extend 1.1 with structured controls for nested plugin fields and pinned module overrides.

### Study
- [x] 2.1 Schedule offline reviews from first attempts, test due dates with a fixed clock.
- [x] 2.2 Add a collapsible Unicode scratchpad with per-lesson persistence and clear.
- [x] 2.3 Round-trip lesson Markdown notes in versioned progress backups, including old saves.

### Sharing
- [ ] 3.1 Round-trip a compressed mini-course fragment, warn above 8 KB and bound decompression.
- [ ] 3.2 Browse a configurable static catalog with competencies, license and lesson count, validate imports and handle offline mode.
- [ ] 3.3 Export supported flashcards to CSV with escaped prompts, answers and explanations.

### Extensions and devices
- [ ] 4.1 Specify isolated third-party validators with restricted storage and networking, message validation and resource limits before enabling code imports. Coordinate the threat model with PL27 and S11. Closed teaching interpreters do not satisfy this story.
- [ ] 4.2 Finish touch and virtual keyboard testing on phones. Chromium smoke coverage at 360 px is in tests/editor_browser.py. Verify every control at 44 px.

### Generation efficiency and quality
- [ ] 5.1 Compare measured model usage with from-scratch generation at matched quality. Use the K01–K10 plan above. File-size measurements alone cannot close this story.
- [ ] 5.2 Recommend reusable modules from prerequisites and goals.
- [ ] 5.3 Expose seeded exercise templates in the editor.
- [ ] 5.4 Track coverage by source section and competency.
- [ ] 5.5 Measure retention with independent assessments.
- [ ] 5.6 Apply a sequence of scoped lesson patches to a fork with one review and rollback.

## Alpha 10 · Standalone visual authoring

- [x] Start from a blank course on a dedicated page. Configure a cover, theme and optional sequential progression. Build, reorder and preview lessons without an import.
- [x] Use the installed activity catalog and labs, save a browser draft and export a validated course. See tests/builder.test.js.
- [x] Exercise the offline flow at 360 and 1280 px, including reload, preview grading, JSON export and a separate edition after changing a key. See tests/builder_browser.py.
- [ ] Support resizing remaining nested structures such as graph edges and table rows. Matrices, case lists, lines, tiles, scene lists and choices already have dedicated controls.

## Alpha 11 · Editor and study review

- [x] Keep changes reversible, duplicate lessons and exercises, and focus the exercise that blocked a save. See tests/builder.test.js and tests/review_browser.py.
- [x] Support per-lesson prerequisites and disable cyclic choices. Resize matrix products and preserve augmented constants.
- [x] Search the exercise library, inspect example questions and preview every installed advanced starter at 360 px. See tests/gallery_browser.py.
- [x] Exercise stories 2.1–2.3 with fixed-time tests, clean-browser restore and shared-file privacy checks. See tests/study.test.js and tests/review_browser.py.
- [ ] Conduct an observed review with first-time authors and returning learners. Use docs/usability-alpha11.md and record findings separately from simulated checks.

## Alpha 12 · Programming and exercise discovery

- [x] Group specialist activities by subject with examples and global search. Cover every starter including future plugins. See tests/code.test.js and tests/gallery_browser.py.
- [x] Add a bounded Python integer exercise with editable tests, draft recovery and ungraded experimentation. See docs/python.md for scope and tests/code_browser.py for the offline walkthrough.
- [x] Check reference solutions, equivalent submissions, unsupported syntax, infinite loops and execution limits. All 82 unit tests and the browser suite passed.
- [ ] Test the new coding lab with novice programmers and physical phone keyboards. Keep PL27 and 4.1 separate from closed interpreters.
