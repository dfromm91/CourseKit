# CourseKit · MVP checklist

The latest implementation brief supersedes the earlier 136-item vision. Checked items must have evidence in this repository. Open items include partially implemented work. Dependencies after each epic are starting points. Each line describes the acceptance check.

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
