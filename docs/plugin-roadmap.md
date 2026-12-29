# Plugin and media roadmap · proposed after Alpha 6

**Status:** planning only; none of the PL stories below are implemented by this document. The [backlog](../BACKLOG.md#post-alpha-6--plugin-and-media-ecosystem) is the checklist and source of story status. Scope and identifiers are proposed, not authoring API guarantees. Authors must continue to consult the generated [capability catalog](../catalog/index.json) for installed tools.

## 1. Inventory and reconciliation

Reviewed the Alpha 6 catalog, enabled manifest, plugin contract, runtime, package/compiler and Studio at GitHub commit [bd6c2b1](https://github.com/dfromm91/CourseKit/commit/bd6c2b1eb8553438cf4571dc5daba2679d41db95). The 28 catalog entries agree with the 18 entries in [plugins/enabled.json](../plugins/enabled.json): the remaining ten are built-in activities. All currently advertise version 1. The palindrome example in examples/ is a contributor tutorial, not an enabled capability. The Toolbox is a course, not a plugin.

| Existing capability group | Installed IDs | Reuse before adding |
| --- | --- | --- |
| Standard questions | choice, multi, text, cloze, number, order, match | Basic recognition, fixed order, short transcription (once media exists), matching |
| Arithmetic and quantities | math.scale, math.operation, math.fraction, math.congruence, math.polynomial, math.quantity, math.range | Seeded arithmetic, exact fractions, modular witnesses, expanded integer polynomials, affine unit conversion, numeric bounds |
| Structure and data | classify.groups, data.table, data.aggregate, data.contract, sets.intersection | Classification, missing cells, statistics, exact JSON repair, intersection |
| Logic and graphs | logic.table, graph.select, graph.route, sequence.dependencies | Truth tables, graph construction and constrained routes, topological ordering |
| State and planning | process.trace, plan.basket, plan.constraints, arm.words | Bounded integer traces, quantities and resource feasibility, closed register-machine interpreter |
| Projects | author.course | One fixed-task mini-course with positive and negative tests and an explicit artifact download |

| Proposed capability | Closest existing tool / actual gap |
| --- | --- |
| text.select (original suggestion named ext.select) | multi can select choices, but lacks ordered source passages, stable line/span IDs, contextual display and selection feedback. Adopt one proposed ID, not an alias. |
| scale.place | number, math.range, math.quantity grade values; math.scale means multiplication, NOT a number line. Add a placement interaction with explicit units, range, step and tolerance. |
| sequence.build | order and sequence.dependencies require existing items/steps. Tile construction must select a subset, reject distractors, permit deliberate repeated labels and accept alternate sequences. |
| scenario.path | graph.route and process.trace grade constrained paths/updates, not narrative branching with staged decisions and end states. flow is a reading walkthrough, not a state machine. |
| audio.play/speech/synthesize/record | No shared media contract, asset manifest, audio playback or recording in Alpha 6. These are reusable presentation/input services rather than graders. |
| audio.identify/transcribe/compare | choice/multi/text/cloze can often grade the answers; add media composition recipes first. Only create a new activity ID if there is a distinct grading/interaction contract. |
| audio.pitch/rhythm | No performance signal capture/analysis. Requires recording/analysis infrastructure and careful limitations. |
| image.hotspot, image.label | Existing pixel art, graph renderers and match are not an asset-backed region-selection/labeling tool. |
| table.edit, math.matrix | data.table fills known blanks, data.aggregate computes statistics. General construction/editing and matrix semantics are missing. Reuse cell editing, parsing and feedback. |
| answer.expression | math.polynomial and math.fraction deliberately handle restricted equivalence. Do not build a universal symbolic equivalence checker; add only well-specified domains not already covered. |
| error.detect, timeline.build, hints, project.checkpoint | Reuse text.select/data.contract, order/scale.place/sequence.dependencies, existing feedback and author.course respectively. Add new contracts only for the uncovered behavior. |
| Remaining domain and pedagogy proposals | No installed capability for them; use existing types/self-check writing where they suffice. |

## 2. Architecture decisions to resolve before implementation

### Keep the current trust boundary

Today a plugin is a trusted self-contained factory loaded by tools/plugins.js, explicitly enabled at an exact version, and installed by src/plugins.js. The compile/build process and standalone player share the activity registry. The descriptor declares fields, configuration validation, grade, optionally generate/reference/artifact, an existing view or render returning a synchronous reader, and a conformance example. assess normalizes score and feedback; only full correctness earns completion. Imported packages contain data, cannot install plugins or execute supplied code. Source records refer to evidence, not downloadable executable asset paths.

Preserve that contract for the four immediate interaction plugins. PL01 is a design spike: factor *shared services* only where useful (e.g., media presentation, input normalization, a cell grid). Do not force all existing plugins to migrate or introduce a second DSL. Composition needs explicit versioned field projection and exact locks; it must not imply arbitrary dynamic plugin loading or a course-controlled callback. A simple activity should remain as simple as it is today.

### Media as a framework capability, not an audio plugin for every question type

Proposed boundaries:

- **Asset descriptor:** stable logical ID, kind, allowed format, digest, byte size, rights/source metadata, optional transcript/caption/accessible alternative; reference the ID from a lesson, section or task. Specify what is authored vs included in portable data; deduplicate identical content. Separate pedagogical prompt from presentation. Do not overload existing source citations with executable URLs.
- **Media provider/service:** resolve validated local/embedded asset, generate bounded local tone/noise stimuli, or request explicitly available on-device TTS. Use provider-independent descriptors; no LLM/API key/cloud inference required. A remote provider, if ever supported, must be separately opted into and must not silently break offline/privacy guarantees. Sound assets must be original, authorized, or appropriately public-domain; no protected music reconstruction or fetching.
- **Renderer/control:** native accessible audio/image controls, optional context text, labels, pause/replay, user-gesture start, no autoplay, keyboard/touch access. Stop audio and release object URLs, audio nodes and any streams when navigating, retrying, removing a course or closing controls. Test repeated mount/unmount; no duplicate playback or leaked capture.
- **Response/validator:** return a bounded serializable answer (e.g., integer choice ID, normalized string, selected region IDs, sequence of stable tile IDs) through the reader contract. Existing grading can serve many media tasks unmodified. If capture or processing becomes asynchronous, design an explicit readiness/cancel/error lifecycle before changing the synchronous contract; do not silently grade pending input.
- **Portable packaging/storage:** Alpha 6's JSON parser/import limit is 1,000,000 characters and the personal library is capped at 25 imports, using localStorage. Base64 inflates bytes; do not simply enlarge those limits. PL02 must compare small inline JSON assets vs a versioned binary/sidecar bundle and define honest offline support, bounded per-asset/course/decoded-size limits, quota handling, integrity checks, compatibility and migration. Keep a small self-contained proof first. Studio must distinguish text-only AI output, asset references and actual authorized files; never ask an AI to emit giant base64 blobs. Old format-1 data-only courses must still compile/import and preserve progress.
- **Security:** current CSP is default-src 'none' with only inline trusted scripts/styles and data/blob images. Add narrowly scoped media directives only after security review; prohibit active SVG/HTML/script, arbitrary network fetches, filesystem paths, traversal, MIME spoofing, oversize/decompression abuse and arbitrary code. Reject missing/corrupt or unsupported assets with useful diagnostics. Do not upload private documents or microphone recordings. Recordings, if later enabled, are learner-controlled local data, not course content or default progress backups. Permissions must be user-initiated, revocable, and nonessential to browsing.
- **Accessibility:** transcript/caption for instructional recordings and textual equivalents for diagrams; listening tests that would be answered by the transcript need an explicitly described accommodation or ungraded alternate path. Never confuse hearing, speech, device quality or disability with competence. No color-only grading, pointer-only controls, timed response by default, or mandatory microphone. See G12/L06.
- **Versioned discovery:** generated catalog should document interaction, grader and media requirements with bounds, examples, privacy/offline status and fallback. Studio Basic remains sufficient without network; Recommended/Custom select only installed compatible tools. Do not publish proposed IDs into the live generated catalog until enabled and tested.

### Dependency map and execution order

PL01–PL03 are cross-cutting foundation decisions; PL04–PL06 use them. PL07–PL10 can proceed in parallel with media research as ordinary API-1 data plugins (PL10 may need a small lifecycle design). PL11–PL13 demonstrate composition after PL04. PL14–PL15 share asset and keyboard-access infrastructure. PL16–PL18 reuse existing validators and grid/number parsing; no media required. PL19 is a release gate, not a mandate to ship every P0 story together: ship small independently verified increments. PL20–PL22 must wait for a separate permission/capture and measurement decision. PL26–PL27 are gated on execution security (S11), not part of the static/offline MVP; no untrusted code execution until a reviewed isolation design and explicit authorization. PL36–PL42 coordinate with S6 and the progress/schema contracts.

Suggested vertical slices:

1. **Interaction toolbox:** PL07, PL08, PL09 and PL10; original fixtures across language, math, history and troubleshooting; ship through PL19.
2. **Local media:** PL01–PL06; embed small authorized audio/images, support playback and basic local stimuli, then PL11–PL15. A valid text-only fallback and evidence from a real browser are release conditions. Speech voice availability is device-specific.
3. **Math and structured data:** PL16–PL18, then PL23–PL25 and other domain tools. Prioritize math.matrix for linear algebra authors.
4. **Advanced input and pedagogy:** PL20–PL22, PL26–PL35, PL36–PL42 only once foundations and independent usability findings justify them.

## 3. Story-level acceptance and validation

The individual PL stories, their priorities, dependencies and minimum acceptance criteria are in [BACKLOG.md](../BACKLOG.md#post-alpha-6--plugin-and-media-ecosystem). The following gates apply to every completed PL story, in addition to the story-specific check.

### Definition of done for a new activity

1. **Design:** describe objective, input/response schema, bounds, equivalent correct responses and explicit non-goals. Identify a reusable existing capability and explain why composition isn't enough. Document type ID, version, configuration validation, grade semantics, generator (if any), public fields and migration.
2. **Fixtures:** use actual compiler for valid/invalid course configurations, accepted/rejected/malformed attempts, exact boundary cases and alternate correct answers; verify deterministic seeds and independent reference results where applicable. Untrusted strings remain data. Any fixture/reference must be original or authorized.
3. **End to end:** run the trusted fixture runner, compile source JSON, export/reimport .coursekit, grade via player, preserve progress on retry and no-credit preview; check unknown or incompatible type fails with a diagnostic. Test both narrow and wide browser layouts, keyboard/touch, focus, screen-reader labels, high contrast and errors; DOM simulations alone are not sufficient for media or interaction claims.
4. **Discovery:** authoring metadata and an example generated from installed registration; validate catalog and Studio scopes (Basic, Recommended, Custom), relevant module suggestions and concise AI author instructions. Do not embed entire specs/library in every prompt; include only applicable instructions or links. Add a sample task that uses the real tool. Record actual usage when available, no fabricated token-savings claims.
5. **Safety and cost:** no runtime hosted inference or paid API dependency, no network by default, no arbitrary execution or private content upload. Enforce budgets and lifecycle cleanup for media, graphs, numerical parsers and simulations. Check pedagogical accuracy, rights and accessibility with appropriate reviewer; formative completion is not certification.
6. **Release:** run npm run plugins, npm test, npm run build, npm run catalog:refresh/check, npm run release:refresh/check as appropriate for an actual enabled-tool change. Review exact diff/version pins and test an offline package; update story evidence, state and changelog. Keep failed or unreviewed optional extensions disabled. Public publishing requires normal repository review; evidence of real browser/human review must be distinguished from agent simulation.

### Acceptance details for the first interaction sprint

- **text.select:** use stable IDs for selectable lines/sentences/spans; keep surrounding context, whitespace and code formatting, escape content; multiple select and keyboard toggles, distinct item IDs, configurable exact or bounded scoring that penalizes extras, feedback linked to selected vs missed IDs. Verify duplicate label text with distinct IDs, empty selection behavior, wrong line, extra line, canonical selection in different order, no executable source. Demonstrate log analysis and fact/opinion with original data.
- **scale.place:** author specifies domain, linear tick spacing, optional discrete step/unit, target or allowed interval, inclusive/exclusive boundaries, documented tolerance and reachable witness. Reject NaN/infinite, invalid domains, impossible step/tolerance and out-of-range response. Numeric entry and arrow keys provide equivalent input; display units and selected value. Demonstrate an approximate square root and historical chronology without implying dates always map to arbitrary linear scales.
- **sequence.build:** tile IDs independent from display text, finite uses or explicit repeats, distractors, one or more accepted sequences or clearly bounded declarative constraints. Click/keyboard add, reorder/remove/reset, readable output; reject extra, omitted and duplicated unavailable tiles. Test repeated glyphs with separate IDs, alternative order and equivalent valid answers. SQL syntax illustration uses known query text, not execution.
- **scenario.path:** bounded declarative state graph, stable node and option IDs; reject missing targets, duplicates, unreachable endings and cycles in first implementation (future loops require explicit maximum). Reader returns chosen transition IDs; grade replays from start and verifies terminal outcome, rather than trusting a client-provided score or claimed ending; multiple acceptable endings can be declared. Give per-choice feedback and clear restart/undo policy, ensure navigational preview does not persist XP. No arbitrary predicates, external calls or claims of real-world procedural certification. Include troubleshooting and a nontechnical decision scenario.
- **math.matrix:** begin with a bounded matrix cell response (dimensions, integer or rational arithmetic; explicit tolerance only for approximate tasks) and computable operations such as transpose, multiplication, determinant for small square matrices. Reference outcomes computed by code from inputs, not redundant author answer keys; independent oracle and dimension/overflow errors. Later semantic results like row equivalence or alternative bases must be separate modes with actual algebraic tests.
- **audio:** start with playback of one small authorized recording, with choice/text attached to the same asset descriptor. No need for a separate plugin for every audio question. Test replay, mute/volume controls, failed decoding, offline import, asset size limit, teardown and fallback. Then local device speech and bounded oscillator/noise synthesis, not preservation or reproduction of protected melodies.

## 4. Efficiency and success measures

Build each media/interaction fixture once and use it in two unrelated subjects to validate API generality. Compare explicit author JSON against reused templates, generators and module references at identical objective and grader quality (K01–K10). Measure source UTF-8 bytes **and** actual model input/output/cached usage, retries and repair costs when available; count media asset bytes, hosting/bandwidth, local storage and setup/maintenance time separately. Do not claim that a smaller JSON representation necessarily saves model tokens. Require independent correctness, interoperability, and learner feedback before claiming learning gains. Aim for compact reusable descriptors; keep media blobs, private sources and full tool inventories out of normal AI prompt context.

## 5. Out of scope for planning update

No plugin files, enabled manifest, generated capability catalog, player, package format, theme engine, runtime inference, assets, Render configuration, or existing course content are changed. This roadmap describes desired work, not functionality available in Alpha 6. CourseKit's existing MVP, accessibility, independent reviews, security and research tasks remain open where previously open.
