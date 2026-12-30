# Plugin and media roadmap

Alpha 14 includes all four originally proposed interactions. [Try lines, tiles and scenarios](interactions.md) or [place a value on a number line](https://coursekit.onrender.com/#course/academy/place). The [backlog](../BACKLOG.md) tracks the remaining work, including independent accessibility review and offline audio. Use the generated [activity catalog](../catalog/index.json) and [widget catalog](../catalog/widgets.json) when authoring.

## 1. Inventory and reconciliation

The original [Alpha 6 inventory](https://github.com/dfromm91/CourseKit/commit/bd6c2b1eb8553438cf4571dc5daba2679d41db95) covered 28 activities. Alpha 14 has 34 graded types across ten built-ins and twenty-four [activity plugins](../plugins/enabled.json). A separate [widget manifest](../plugins/widgets.json) registers math.plane and math.rows. Every current entry is version 1. The palindrome example remains an optional tutorial.

| Existing capability group | Installed IDs | Reuse before adding |
| --- | --- | --- |
| Standard questions | choice, multi, text, cloze, number, order, match | Basic recognition, fixed order, short transcription (once media exists), matching |
| Arithmetic and quantities | math.scale, math.operation, math.fraction, math.congruence, math.polynomial, math.quantity, math.range, math.matrix, scale.place | Seeded arithmetic, exact fractions, modular witnesses, expanded integer polynomials, affine unit conversion, numeric bounds, exact matrix operations and number lines |
| Structure and data | classify.groups, data.table, data.aggregate, data.contract, sets.intersection | Classification, missing cells, statistics, exact JSON repair, intersection |
| Logic and graphs | logic.table, graph.select, graph.route, sequence.dependencies | Truth tables, graph construction and constrained routes, topological ordering |
| Reading and construction | text.select, sequence.build | Select lines by position, build answers from tiles with alternative keys |
| State and planning | process.trace, plan.basket, plan.constraints, scenario.path | Integer traces, quantities and resource feasibility, branching scenarios |
| Programming | arm.words, code.python | Four-register teaching machine and bounded integer Python interpreter with a shared local editor |
| Projects | author.course | One fixed-task mini-course with positive and negative tests and an explicit artifact download |

| Proposed capability | Implementation or remaining work |
| --- | --- |
| text.select (originally ext.select) | Shipped as text.select in Alpha 14. Select ordered source lines by stable ID. Alternatives and explicit no-match controls are supported. |
| scale.place | number, math.range, math.quantity grade values; math.scale means multiplication, NOT a number line. Alpha 7 ships number-line placement with units, range, step and tolerance. |
| sequence.build | Shipped in Alpha 14. Build a sequence, skip decoys and accept equivalent labels or different valid orders. Use order for a fixed permutation. |
| scenario.path | Shipped in Alpha 14. A bounded acyclic graph gives immediate feedback at each decision. The grader replays the complete route. |
| audio.play/speech/synthesize/record | Open. First define a shared asset contract and local playback lifecycle. Recording needs separate consent, storage and cleanup decisions. |
| audio.identify/transcribe/compare | choice/multi/text/cloze can often grade the answers; add media composition recipes first. Only create a new activity ID if there is a distinct grading/interaction contract. |
| audio.pitch/rhythm | No performance signal capture/analysis. Requires recording/analysis infrastructure and careful limitations. |
| image.hotspot, image.label | Existing pixel art, graph renderers and match are not an asset-backed region-selection/labeling tool. |
| table.edit, math.matrix | data.table fills known blanks, data.aggregate computes statistics. PL16 ships a matrix grid and exact operations. General table editing remains open. |
| answer.expression | math.polynomial and math.fraction deliberately handle restricted equivalence. Do not build a universal symbolic equivalence checker; add only well-specified domains not already covered. |
| error.detect, timeline.build, hints, project.checkpoint | Academy’s repair lesson combines text.select, sequence.build and arm.words. The other proposals remain open. Try order, scale.place, sequence.dependencies, existing feedback and author.course before adding a contract. |
| Remaining domain and pedagogy proposals | No installed capability for them; use existing types/self-check writing where they suffice. |

## 2. Architecture decisions to resolve before implementation

### Keep the current trust boundary

Today a plugin is a trusted self-contained factory loaded by tools/plugins.js, explicitly enabled at an exact version, and installed by src/plugins.js. The compile/build process and standalone player share the activity registry. The descriptor declares fields, configuration validation, grade, optionally generate/reference/artifact, an existing view or render returning a synchronous reader, and a conformance example. assess normalizes score and feedback; only full correctness earns completion. Imported packages contain data, cannot install plugins or execute supplied code. Source records refer to evidence, not downloadable executable asset paths.

The four original interactions fit API 1. The [scenario lifecycle](interactions.md#extension-and-verification-notes) keeps decisions in the mounted control and reads a synchronous array of choice IDs. Lines and tiles share ID validation. The ARM and Python activities share an editor. PL01 remains open for a cancellable media lifecycle with explicit field projection, version locks and cleanup. Preserve existing synchronous controls and keep all callback code in the trusted build.

### Shared media services for lessons and exercises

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

PL07–PL10 and PL16 are available. PL19 still requires independent review. PL01–PL03 establish the contract, packaging and controls for PL04–PL06. PL11–PL13 build on playback. PL14–PL15 share asset and keyboard-access infrastructure. PL17–PL18 can reuse existing validators and grid or number parsing. PL20–PL22 depend on separate permission, capture and measurement decisions. Keep any executable engine under PL26–PL27 behind the S11 review. PL36–PL42 coordinate with S6 and the progress and schema contracts.

Suggested vertical slices:

1. **Review the interaction toolbox.** Test PL07–PL10 on physical devices and with novice authors under PL19. Validate focus, touch and feedback with the new Academy exercises.
2. **Local media:** PL01–PL06; embed small authorized audio/images, support playback and basic local stimuli, then PL11–PL15. A valid text-only fallback and evidence from a real browser are release conditions. Speech voice availability is device-specific.
3. **Math and structured data.** Reuse PL16 for matrix operations. Review PL17–PL18 before adding PL23–PL25.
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
- **sequence.build:** tile IDs independent from display text, finite uses or explicit repeats, distractors, one or more accepted sequences or clearly bounded declarative constraints. Click/keyboard add, reorder/remove/reset, readable output; reject extra, omitted and duplicated unavailable tiles. Test repeated glyphs with separate IDs, alternative order and equivalent valid answers. The command syntax example treats each tile as inert text.
- **scenario.path:** bounded declarative state graph, stable node and option IDs; reject missing targets, duplicates, unreachable endings and cycles in first implementation (future loops require explicit maximum). Reader returns chosen transition IDs; grade replays from start and verifies terminal outcome, rather than trusting a client-provided score or claimed ending; multiple acceptable endings can be declared. Give per-choice feedback and clear restart/undo policy, ensure navigational preview does not persist XP. No arbitrary predicates, external calls or claims of real-world procedural certification. Include troubleshooting and a nontechnical decision scenario.
- **math.matrix:** begin with a bounded matrix cell response (dimensions, integer or rational arithmetic; explicit tolerance only for approximate tasks) and computable operations such as transpose, multiplication, determinant for small square matrices. Reference outcomes computed by code from inputs, not redundant author answer keys; independent oracle and dimension/overflow errors. Later semantic results like row equivalence or alternative bases must be separate modes with actual algebraic tests.
- **audio:** start with playback of one small authorized recording, with choice/text attached to the same asset descriptor. No need for a separate plugin for every audio question. Test replay, mute/volume controls, failed decoding, offline import, asset size limit, teardown and fallback. Then local device speech and bounded oscillator/noise synthesis, not preservation or reproduction of protected melodies.

## 4. Efficiency and success measures

Build each media/interaction fixture once and use it in two unrelated subjects to validate API generality. Compare explicit author JSON against reused templates, generators and module references at identical objective and grader quality (K01–K10). Measure source UTF-8 bytes **and** actual model input/output/cached usage, retries and repair costs when available; count media asset bytes, hosting/bandwidth, local storage and setup/maintenance time separately. Do not claim that a smaller JSON representation necessarily saves model tokens. Require independent correctness, interoperability, and learner feedback before claiming learning gains. Aim for compact reusable descriptors; keep media blobs, private sources and full tool inventories out of normal AI prompt context.

## 5. Current release boundaries

The Alpha 14 player can run two closed teaching interpreters. It cannot load course-supplied JavaScript, execute native code, play embedded audio or record microphone input. The new controls use format 1 and require a player with their exact registered versions. See [current verification and gaps](state.md) for browser coverage and research still required.
