# Write a CourseKit plugin

Start with a grading rule. If the learner can answer with one number or a short string, reuse the input control. If the interaction itself matters, ship a renderer in the same file. The same plugin runs in validation, practice and the offline player.

## Try the sample

Open [the player](https://github.com/dfromm91/CourseKit/raw/refs/heads/main/demo/CourseKit.html) locally, then use **Import course** to load the downloaded [Plugin Lab package](https://github.com/dfromm91/CourseKit/raw/refs/heads/main/demo/plugin-lab.coursekit). It exercises both examples without any prerequisites. Its [source](../examples/plugin-lab.json) contains only the two activities and metadata.

## Install another validator

This walkthrough is exercised in [the build tests](../tests/build.test.js). Work in a trusted checkout with Node 22 or newer.

1. Copy [text.palindrome.js](../examples/text.palindrome.js) into `plugins/`. Review the file before enabling it.
2. Add `"text.palindrome": 1` alongside the existing entries in [enabled.json](../plugins/enabled.json).
3. Run `node tools/ck.js plugins text.palindrome`, then `node tools/ck.js capabilities`.
4. Run `node tools/ck.js new words.json`. Edit the lesson title and explanation to teach palindromes. Replace its tasks array with the following activity.

```json
[{
  "id": "word",
  "type": "text.palindrome",
  "minimum": 5,
  "q": "Enter a palindrome of at least five letters.",
  "why": "Reading the letters in reverse gives the same sequence."
}]
```

5. Add `"requires":{"text.palindrome":1}` at the root of words.json. Run `node tools/ck.js build words.json` and open dist/index.html. Try `eye`, then `level`. The first response should explain the length constraint. The second earns XP.
6. Run `npm test`. Rebuild the combined catalog with `npm run build`. Keep words.json outside courses/ unless you intend to include it in the catalog.

## Reuse a control

[math.fraction](../plugins/math.fraction.js) uses the ordinary input renderer. It accepts signed integer fractions up to six digits per component. It validates the course answer before build, checks learner input independently and compares cross products exactly within those bounds. Zero denominators receive a specific hint. Plant Powered uses the same rule to teach ratios.

The trusted factory receives shared helpers for the [interactive exercises](interactions.md). Use `checkParts(parts, answers, ordered)` for author validation and `validSelection(parts, ids)` to reject unknown and reused IDs before grading. Set `ordered` for tiles. The grader still decides whether a submission matches a key. Compare [line selection](../plugins/text.select.js) and [tile construction](../plugins/sequence.build.js).

The [shared code editor](../web/views.js) exposes `codeLab(task, box, context, options)`. Forward the fourth renderer argument as `context` so previews omit local draft storage. Supply trusted display settings, starter text, syntax help, a bounded `run(source, input, output)` and `tests(source)` returning rows with `ok`, `detail` and an optional trace element. See the [Python exercise](../plugins/code.python.js). Use text nodes for learner results. Submit the program text to an independent grader. Course data cannot supply these functions.

## Provide a control

[sets.intersection](../plugins/sets.intersection.js) renders checkboxes and computes the correct set from two supplied lists. It accepts any order, awards fractional credit for a proper nonempty subset and flags extraneous selections. Only a full solution earns XP. The same renderer supports math problems and course-planning examples. The current validator requires at least one common member.

## Grade structural answers

The Discrete Mathematics plugins accept data only and validate independently of a canonical wording or exact construction.

| Type | Task-specific fields | What it checks |
| --- | --- | --- |
| `logic.table` | `variables:["p","q"]`, `expr:["p","q","implies"]` | All rows in T-first order; computes expected Boolean values. Operators: not, and, or, xor, implies, iff; Boolean constants permitted. |
| `math.congruence` | `min:0`, `max:30`, `rules:[["mod",3,2],["coprime",5]]`, `answer:2` | Integer in bounds satisfying every residue/coprime constraint. The answer field is a verified witness, not the unique accepted response. |
| `graph.select` | `vertices:["A","B","C"]`, `edges:["AB","AC","BC"]`, `rules:{"connected":true,"acyclic":true}`, `answer:["AB","BC"]` | Any eligible edge subset satisfying the rules. Supports edgeCount, connected, acyclic, matching and per-vertex degrees (array of [vertex, integer] pairs). |

These controls can support digital logic, integer constraint puzzles, connectivity, systems design and other topics without course-specific UI. The graph renderer exposes selected edges, degrees and component counts in text as well as a diagram. The truth table uses labeled row selectors. Neither plugin relies on inference or arbitrary code execution.

## API 1

A plugin file contains one self-contained `export default function` declaration. Put helpers inside the factory and omit top-level imports, surrounding statements and trailing semicolons. The offline builder embeds the same function. The factory also receives compile, readPackage, instance and assess for activities that need to validate real course artifacts. See [Academy projects](academy.md#a-learner-created-project). It supplies guard(condition, message), whole(number, lower, upper), isText(value) and esc(text). Use esc for HTML text or quoted attributes, or create DOM nodes with textContent. Never interpret course or learner text as code.

| Member | Contract |
| --- | --- |
| id, version, summary | A namespaced ID matching the filename and manifest, exact integer version, short description |
| fields | Extra task properties to distribute. Validate each one. Standard id, type, q, why and cite travel automatically. |
| validate(task) | Throw on invalid configuration, including bad keys, impossible constraints or unbounded parameters |
| view or render | Choose an existing view such as input, or implement render(task, box) returning a zero-argument answer reader |
| grade(task, response) | Return a boolean, a score from 0 to 1, or an object with score and feedback. Reject malformed input. |
| generate(task, seed) | Optional deterministic overrides for practice variants |
| reference(task) | Optional function producing a valid response for test coverage when there is no answer field |
| artifact(task, response) | Optional synchronous hook returning a compiled course for an explicit download after success |
| example | A task fixture, accept and reject arrays, plus invalid overrides that must fail validation |
| authoring | Optional metadata: tags (subject strings), usage (precise field contract, constraints and limitations). Included in the generated AI catalog. |

Run `node tools/ck.js plugins` to exercise every enabled example. Include alternate valid answers, malformed attempts, boundary cases and incorrect configurations. Add project-specific tests for custom controls, accessibility and generated variants. The fixture runner checks seed zero and cannot establish full correctness.

## Trust and compatibility

Enabled plugins run with the privileges of the build process and of the browser player. They are trusted project code. The manifest is a selection mechanism, not a sandbox or a signature. Review all changes before running the CLI on a new checkout. No submitted package can choose a filesystem path or fetch a plugin. Project maintainers choose the enabled implementations. A course can only refer to registered identifiers.

The compiler records the exact activity versions it used. An older player rejects a package with a missing type or mismatched version. Preserve an older player build for incompatible changes. Bump versions when grading semantics or public fields change. One player supports a single implementation per identifier. Never put secrets in a plugin or its test fixtures.

## Discover and demonstrate capabilities

Run npm run catalog:refresh to regenerate [AI.md](../AI.md) and [catalog/index.json](../catalog/index.json) plus individual specifications, module and course indexes. Use npm run catalog:check to detect drift. Studio recommends a small subset or lets authors choose exact tools. The same example is used for author discovery and plugin conformance. Try [CourseKit Academy](https://coursekit.onrender.com/#course/academy) for graded exercises and visual labs. Use a narrowly scoped spec rather than asking an AI to read all plugin code.

## Interactive lesson widgets

Use the [widget guide](widgets.md) for exploration without scoring. It includes a working custom extension, its configuration, lifecycle, version locks and verification steps. Graded renderers also receive `matrixView(rows, editable)` for displaying a small grid or rendering labeled input cells. See [math.matrix](../plugins/math.matrix.js) and [scale.place](../plugins/scale.place.js) for two examples of custom input and grading.

## Roadmap and installation status

See [the proposed plugin and media roadmap](plugin-roadmap.md) and [PL backlog stories](../BACKLOG.md#post-alpha-6--plugin-and-media-ecosystem) for prioritized work, architectural dependencies and acceptance criteria. Prefer composing installed tools before proposing a new ID. Planned identifiers are not valid course types until the enabled registry and generated catalog list them.
