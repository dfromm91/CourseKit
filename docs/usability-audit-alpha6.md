# Course Studio usability audit · two agent personas

**Baseline:** Alpha 5 / local revision 71b0cf3. Conducted during Alpha 6 development, 28 December 2026. This is a simulated-user evaluation by a separate AI agent, not a study with independent human learners or an actual external AI provider. No private sources, real learner records or test courses were published.

## Persona A — a first-time, nontechnical learner

**Goal:** Create a short course on reading a map scale using the AI chat they already have.

- Opened the generated standalone player in Node's VM with a minimal DOM and local-storage adapter, selected Create, entered topic, level, depth, goal and the PDF checkbox, then generated a request. The generated prompt included the topic and the instructions to attach a PDF in the AI chat. This is a clear division of responsibilities, and the course can work offline.
- Authored a small response as a stand-in for the AI: one lesson introducing the map scale, one multiple-choice activity and one numeric calculation. Pasted a response with ordinary introductory prose, one fenced JSON object and a closing sentence. Studio rejected it and offered Copy feedback for my AI. Manually deleting the surrounding prose (leaving the fence and valid object) allowed the course to compile, show the lesson/activity count and persist to local storage when added.
- Used a second similarly authored course to test the extension workflow. Successful import and persistence were observed; these tests did not require accounts or network calls.

**What felt difficult:** The words "course JSON" and the error message do not help a person who has never used JSON recognize exactly which part to copy. The guide is substantial, and returning to the AI for cosmetic packaging repairs is unnecessary friction. A first-run sample paste would further clarify what to expect. It is good that the application explicitly warns that format validation is not factual review.

## Persona B — an experienced course author

**Goal:** Build a local logistics course with reusable lessons and higher-order deterministic validators, then extend it without regenerating its content.

- Inspected `docs/authoring.md`, `docs/plugins.md` and the output from `node tools/ck.js capabilities`. Authored a course referencing `groups@1`, with an explicit source record, a graph spanning-tree exercise and a fraction exercise. The compiler expanded the module, preserved prerequisites and pinned `graph.select@1`, `math.fraction@1` and `math.scale@1`. Verified that alternate valid tree and equivalent fraction answers passed; cyclic graph and denominator-zero answers failed. Portable package round-tripped identically.
- Appended a new review unit with a prerequisite on the earlier network lesson; canonical existing lessons survived exactly, and version increased 1 → 2. The unit request included an outline, not the prior lesson's body. For this fixture it was 6,241 characters, including the authoring guide; this is a character count, **not** measured provider tokens. All seven enabled plugin fixtures and all four existing Studio tests passed on the baseline.
- Exercised a target-change scenario through the generated player: created two separate local courses, generated an extension prompt for course A, changed the selected target to course B, and discovered the prompt for A was still visible. Pasted a patch that explicitly named A via `courseId` with `baseVersion:1`. Studio validated it and saved the unit under B. This was seen directly in the simulated local-storage contents, not inferred from the implementation alone.
- The installed capabilities list included 17 names and their public field lists; seven plugin entries had summaries (none of the core activities did). Studio's default guide described only 13. Without versioned examples, constraints and discovery metadata, a model or a skilled user has to read source code or find a relevant course. This limits reuse outside the examples.

## Reproducible findings and proposed acceptance criteria

| Issue | Priority | Evidence / story |
| --- | --- | --- |
| U01 · Stray prose around valid course | High | Paste `Here is your course:` followed by exactly one JSON fenced block and a closing sentence. Baseline rejects; fence-only succeeds. **As a novice**, I can import exactly one complete fenced JSON object despite surrounding explanatory prose; ambiguous multiple fenced objects and active code still fail. |
| U02 · Malformed input defeats focused repair | High | Remove `tasks` from an otherwise valid lesson: `Cannot read properties of undefined (reading 'map')`; set tasks to `[null]`: raw destructuring error; a null unit produces another raw TypeError. Baseline `studioRepair` returns null for those errors. **As an author**, I get a structured path/lesson diagnostic and a focused repair whenever an identifiable lesson has malformed fields. |
| U03 · Unbound append and stale request | High | Generate append for A, choose B, paste a patch carrying A's identity. The old prompt stays visible and a patch is silently saved to B. **As a course author**, changing a target invalidates a generated request, append response identifies its base course and version, and mismatches cannot change any course. Legacy patches without identity need a documented compatibility path. |
| U04 · Uneven capability discovery | High | Registry lists 17 types, Studio guide describes 13; core summaries and uniform schema/examples absent. **As an AI or human author**, I can discover installed capabilities, versions, parameters, usage examples, boundaries, modules and themes at a predictable machine-readable location. Targeted instructions should be available; a no-network fallback must remain usable. |
| U05 · Unrecognized configuration silently removed | Medium | `number` task with typo `tolerence:0.1` compiles and drops tolerance; `theme:"fancy-dark"` accepted despite theme not being offered. **As a skilled author**, I receive warnings for unknown fields/presets, without exposing private extras or breaking intentional public projection. |
| U06 · Scoped repair misses referenced template | Medium | Set `templates.times.max=0`, use it via `{id:"blocks",use:"times"}`. Compiler returns `CK06 count blocks max 2–1000 and {x}, {y} required`; scoped repair returns only the lesson containing that template stub, no referenced template/default context. **As an author using compact templates**, I get only the pertinent template/default information needed for a successful repair. |
| U07 · Course identity and retained progress | Medium | Direct model test: a passed `count/blocks` record for multiplication also marks a different question complete if the replacement course reuses the same course/lesson/task IDs. Removing a local course explicitly retains progress, so subsequent reimport with collision is a risk. **As a returning learner**, I can distinguish reimport/resume from a different course and choose whether to reuse/reset existing progress; never erase it silently. This was verified at model level; full remove/reimport UI sequence not performed. |
| U08 · First-run and accessibility research | Follow-up | Include a bundled sample response or sample import, clearer recovery guidance, and keyboard/mobile tests. Not counted as a reproduced layout defect: local Chromium launch failed, and the VM does not validate visual layout, focus, or native file/clipboard behavior. |

## Recommendations for the capability library

Prioritize reusable activities over topic-specific plugins. Useful cross-curricular candidates: categorizing labels into groups, validating paths/shortest routes, numeric unit conversions, constrained table completion, and state/sequence traces. Expose explicit bounds, exact examples, grading and alternate valid answers. Keep advanced capabilities opt-in and use a small baseline prompt when the AI cannot read external documentation. Avoid advertising arbitrary executable validators or treating automated grading as factual/teaching-quality assurance.

**Test scope:** local source/compiler, baseline generated-player DOM callbacks and simulated persistence, documented fixture tests. Local headless Chromium (installed launcher) failed to start, so no browser layout/keyboard or external-model delivery claim is made. Prior live Studio smoke testing is separately documented by the project. Results report the baseline, not an assertion that all issues persist after the Alpha 6 changes.

## Alpha 6 follow-up · independent validator checks

After the eight new plugin factories were added to the enabled manifest, all fifteen enabled plugin fixtures passed. Ran additional deterministic oracle comparisons beyond those fixtures:

- `graph.route`: 438 route decisions compared with an independent exhaustive simple-path enumeration across 100 five-vertex directed or undirected positive-weight graphs. All matched the true minimum cost.
- `plan.constraints`: 2,560 decisions compared with independently summed cost/value constraints over every subset of 80 five-item fixtures. All matched.
- `math.polynomial`: 200 comparisons using reordered equivalent integer polynomials and deliberately off-by-one constants. All matched.

While testing numerical boundaries, found two reproducible issues in the initial Alpha 6 implementations and notified the maintainer:

- **U09 · Small-magnitude quantity accuracy:** `math.quantity` with canonical metres, answer `1e-16` and zero tolerance accepted `["0","m"]`. The floating-point roundoff allowance had an absolute floor derived from `Math.max(1, ...)`. Use a relative allowance scaled to the actual magnitudes (or document a nonzero absolute tolerance), so zero cannot substitute for a small nonzero answer.
- **U10 · Exponent syntax/reference consistency:** `math.quantity` and `data.table` accepted author keys of `1e-100`, but their own generated reference response `"1e-100"` failed the grader. `math.range` rejected a course configured with the same finite witness. Support three exponent digits with finite/bounded-value checks, or explicitly bound the accepted magnitude at validation.

These numerical tests refer to the initial plugin files, before subsequent fixes. These oracle comparisons were ad hoc independent checks, not an independent human review or permanent test-suite additions.

## Alpha 6 retest · current implementation

The maintainer asked for a fresh verification of the fixes. Built the current source in isolated temporary directories; tested its actual standalone JavaScript callbacks with a small DOM/local-storage adapter. Ran the direct compiler tests against the current source, and reran every plugin conformance fixture.

| Finding | Retest result |
| --- | --- |
| U01 | **Pass.** A single complete JSON fence with introductory/closing prose imports; more than one fenced block is rejected. |
| U02 | **Pass.** Missing tasks and null task now produce lesson-scoped CK06 diagnostics; supplying the corrected lesson restores the complete original course. Null unit produces CK03 rather than a raw JavaScript error. |
| U03 | **Pass.** Changing target hides and clears the prior request. Required course ID/version appears in prompt; missing, wrong or stale base is rejected. The A→B mis-target scenario cannot save, and a correctly bound B patch saves its new unit without changing old lessons. |
| U04 | **Pass on registry/examples and UI.** All 28 installed capabilities now have a summary, usage/specification and example; every example independently compiles and locks its precise type/version. Basic mode excludes optional specifications. Custom mode with two checked plugins embeds only those plugins' examples, the public AI documentation links, and chosen theme. Public site delivery must be verified after deployment. |
| U05 | **Pass.** Unknown theme and misspelled task tolerance raise explicit advisory warnings. Unknown theme warning is visible in the successful import panel. |
| U06 | **Pass.** Repair context includes the referenced template and inherited defaults, excludes unrelated template; the prompt tells the model to override the task rather than changing shared templates. |
| U07 | **Pass, mitigation.** Started with stored progress for a course identity absent from the local catalog, then tried adding a course with that ID. Declining the confirmation preserved all progress and imported nothing; accepting it imported the course with progress unchanged. Manual confirmation, not a content-fingerprint guarantee. |
| U08 | **Partial.** New sample-response button adds and validates a small learner example without an AI request. Human testing, layout/focus/accessibility and real external AI handoff remain open. |
| U09/U10 | **Pass.** A quantity of `1e-16` with zero tolerance no longer accepts zero; `1e-100` reference answers pass quantity/table/range validators. |
| Plugin conformance | **Pass.** All 18 enabled plugin fixture checks passed after the fixes (11 newly added). |

**Additional Smart-mode observation (U11):** in the first revision of recommendation ranking, broad tag matches and alphabetical tie-breaking caused "Algebra and polynomial equations" to omit `math.polynomial`, "Python algorithm design" to recommend `arm.words` and `author.course`, and "Vegan cooking and grocery shopping" to omit `math.quantity`. This is a recommendation quality problem, not unavailable capabilities or broken grading. Suggested specific high-weight lexical cues for individual tools; Custom mode worked and remains the escape hatch. For the initial ranking, Discrete Mathematics requests were 5,393 characters using Basic and 8,118 characters with Smart optional specs, not a measured token-cost experiment.
