# CourseKit author guide

## Plan the outcome

Choose a decision the learner will make. Write a worked example, one realistic mistake and a task that distinguishes the two. Start from [minimal.json](../examples/minimal.json). The root requires format 1, a positive integer version, id, title, author, rights, description, level, category, minutes and units. Each unit has an id, title and lessons. The optional theme and cover are presentation hints.

## Identity

Each lesson needs id, title, goal, body and tasks. Optional fields include example, boss, needs and teaches. Lowercase IDs start with a letter, can contain digits and hyphens and are at most 48 characters. Avoid the reserved name constructor. Default needs is empty. Default teaches contains the lesson ID. One lesson must supply each required competency. Cycles fail compilation. Progress keys are course ID and lesson/task pair. Preserve IDs through reordering. Change the task ID if mastery would mean something new.

## Longer readings and written practice

Add a lesson-level `sections` array (1–12 entries) to provide structured instruction; each entry has a title, text and optional example. Separate paragraphs with blank lines. Each field is plain text, limited to 5,000 characters. The player escapes content, presents all reading before the first exercise and makes it reopenable for later activities.

For an exercise that cannot be safely graded automatically, add a `writing` array (1–8 entries), each containing prompt and solution strings. The model answer is hidden until the learner opens it. These prompts are deliberately ungraded and do not confer XP or gate progress. Teach the criteria for a good answer, especially when many valid proofs or arguments exist. Do not claim mastery from completion alone.

```json
"sections": [
  {"title": "Why the rule works", "text": "Explain the definition.\n\nGive a reason it applies.", "example": "A small worked example."}
],
"writing": [
  {"prompt": "Justify the conclusion in your own words.", "solution": "A model argument, not the only accepted wording."}
]
```

All of these fields are optional and old format-1 packages remain valid. See [Discrete Mathematics](discrete.md) for a full-course example.

## Activities

All tasks have id, type, q and why. Course defaults are shallow task defaults. Task fields take precedence.

| Type | Additional fields |
| --- | --- |
| choice / multi | Unique options, answer as zero-based index or list of indices |
| text / cloze | Accepted answer strings as a list. Cloze requires ___ in q |
| number | Numeric answer and optional nonnegative absolute tolerance |
| order / match | Ordered unique answer strings. Match also requires aligned left labels |
| math.scale | Integer max from 2 to 1000 and both {x} and {y} in q |
| plan.basket | Items as [name, cents, units], budget in cents, unit, target, variety and a feasible answer vector |
| logic.table | variables (1–4 lowercase letters) and expr (bounded postfix Boolean expression) |
| math.congruence | min, max, rules and valid integer answer witness |
| graph.select | vertices, edges, rules and valid edge-list answer witness |
| arm.words | Cases as [input, expected] and answer program. Only mov, add, sub and w0 through w3, at most ten lines |

The program model wraps unsigned 32-bit arithmetic. It cannot run native code. The answer key ships with the course. Use it for practice rather than secure assessment.

## Modules

See [groups.json](../modules/groups.json). A module is a lesson with integer v. Reference it as `"groups@1"` inside a unit's lessons list. Include its source record in the host course. The compiler expands the pinned lesson, records its unit, flattens lessons and locks activity versions. The runtime validates this .coursekit JSON before rendering it. No filesystem or plugin download is needed.

See the [Academy field guide](academy.md) for structured JSON repair, step walkthroughs and projects that export a playable course.

## Extensions

Use the [plugin author guide](plugins.md) to add a trusted grader, reuse an existing view or supply a custom renderer. The walkthrough installs a palindrome validator without editing core files.

## Documents

Run locally. PDF text extraction additionally requires Poppler's pdftotext. Keep originals in .private/ and keep extracted text out of source control.

```sh
node tools/ck.js find .private/guide.pdf units scaling
node tools/ck.js verify .private/guide.pdf demo.json guide
```

The first command returns up to four 800-character passages, ranked by matched terms, plus a file digest. Plain text and Markdown also work. Scans need a supplied transcript. PDF page numbers are one-based physical pages. The second locator number identifies a window within a page. Plain text uses form feeds for breaks.

Declare a source with id guide, title, rights and edition equal to the digest. Add ref guide and the exact locator from a hit to each supported lesson. Optional links require HTTPS. The second command checks the digest and referenced locations for that source. It cannot determine whether a claim is supported. Check that separately. Keep the extractor version stable when comparing windows. Only include summaries and metadata cleared for distribution.

## Release

Run check, tests and build as in the [README](../README.md). Review for factual support, incorrect but accepted answers, accessible controls and private data. A build validates before writing and replaces files individually. Remove obsolete packages from staging before distributing. Review the generated HTML and packages before sharing them. The preview server reads the bundle at startup.

## Templates and capability manifests

`node tools/ck.js capabilities` lists trusted implementations, versions and controls. To require a compatible implementation before compilation, add `"requires":{"math.scale":1}` at course level. CK12 identifies a missing or incompatible implementation. Every used implementation is pinned in the package lock automatically.

Set `"templates":{"times":{"type":"math.scale","max":8,"q":"{x} times {y}?","why":"Multiply the factors."}}` at course level. Two compact task entries can then be `[{"id":"small","use":"times"},{"id":"large","use":"times","max":25}]`. Fields are merged in order from course defaults to the named template to the specific task. Templates cannot carry IDs or refer to other templates. CK11 flags bad references. Unused templates stay out of the player.

## One unit at a time

`node tools/ck.js scope courses/academy.json extra > draft.json` exports a scaffold for a new unit. Change extra to make to edit Academy’s existing first unit. Edit only the unit object, then run `node tools/ck.js patch courses/academy.json draft.json next.json`. An existing unit ID replaces that whole unit. A new ID appends a unit. The compiler checks the complete result, increments the version on change and refuses to overwrite an existing destination. Review the diff before adopting the file. See the [builder workflow](../skills/course-builder/SKILL.md).

## Evidence audit

Try `node tools/ck.js evidence examples/packing.json guide examples/packing.txt`. The [example](../examples/packing.json) references the objective with lesson ref and locator, displays individual claims in the claims array and links a task's cite after submission. Add source ID and local filename pairs for other indexes. The command emits a row per objective, explicit claim and answer. An unavailable index is unchecked. Missing, stale, unchecked or invalid evidence returns exit 2. A malformed course, including an undeclared source ID, fails compilation with exit 1. A verified locator establishes that the passage exists. Human review must establish support. Prose outside the claims array is not automatically fact-checked.

Builds project author data onto a list of public fields. A custom trusted capability must declare a fields array for any extra serialized properties besides id, type, q, why and cite. The default is ["answer"]. Validate every declared field. Keep excerpts and private data out of all public fields, including feedback, metadata and links. The compiler cannot detect a secret pasted into a lesson. Keep draft inputs outside courses/ and distribute only reviewed artifacts.

## Diagrams and capstones

Add `"graph":["AB","AC","BC","CD"]` to a lesson for an interactive undirected graph. Use distinct edges, uppercase single-letter vertices and up to twelve vertices. Equal-group sliders accompany math.scale tasks. Program submissions in arm.words show an instruction trace for a failing case or the last passing case.

A lesson can have kind lesson, assessment or project. Use assesses to list earlier competencies that a challenge tests. Include those competencies in needs and use tasks that exercise them together. See the final packet project in [ArmQuest](../courses/armquest.json). The player shows prior lesson names and requires all tasks for completion.
