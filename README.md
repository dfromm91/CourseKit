# CourseKit

**Turn a topic or source document into a course people can practice, share and improve.** CourseKit gives authors a common player, a compact JSON format and a growing set of reusable lessons and exercise types. A learner can download the result and study offline.

[Open CourseKit](https://coursekit.onrender.com) · [Create a course in the browser](https://coursekit.onrender.com/#editor) · [Download the playable alpha](https://github.com/dfromm91/CourseKit/raw/refs/heads/main/demo/CourseKit.html) · [Build a course](#make-your-own) · [AI authoring guide](AI.md) · [Tool catalog](catalog/index.json) · [Write a validator](docs/plugins.md) · [MVP checklist](BACKLOG.md) · [Current status](docs/state.md)

## What you can try in Alpha 14

**[Find a bug and test the fix](https://coursekit.onrender.com/#course/academy/repair-lab).** A packing report says three trays of six tiles make 15. Pick the faulty line, assemble a replacement from tiles, then write the whole program. Run your own inputs and inspect the registers after each instruction before submitting.

**[Try a branching decision](https://coursekit.onrender.com/#course/academy/path).** In the third exercise, help a packer reach a quoting lesson without having to learn programming first. Review the consequences of your choices and try a different route. The [interaction guide](docs/interactions.md) shows how to build both lessons in the editor and includes four tested JSON examples.

**[Build your first lesson in CourseKit Academy](https://coursekit.onrender.com/#course/academy).** Start in the visual editor, turn one packing problem into several kinds of practice, then check the feedback and share the result. Follow the developer lessons to see how a course becomes a playable file.

**[Run a Python exercise](https://coursekit.onrender.com/#course/academy/python).** Find out why a function that counts two trays correctly fails four other tests, experiment with inputs and run five tests offline. The [integer subset](docs/python.md) supports loops and branches. Authors can choose **Programming** in the exercise menu and edit starter code, a reference solution and tests in the form. Seven common exercise types remain directly available. Specialist activities are grouped by subject.

**Study over several days.** [Daily review](https://coursekit.onrender.com/#practice) opens individual exercises, with missed first attempts prioritized among due items. Open the scratchpad for temporary work or keep lesson notes in your progress backup. Course downloads exclude both.

**Build and revise.** Try **Browse types** to find exercises by subject or example, duplicate a lesson, set prerequisites and undo changes. Matrix activities have editable dimensions and a grid that matches the player. [See the usability checks](docs/usability-alpha11.md).

Open the [visual course editor](https://coursekit.onrender.com/#editor) to start from a blank course. Give it a title and choose **Write first lesson**. Add a reading, mark the correct answer and explain it. **Preview** lets you try the lesson with the same graders learners use. **Review & save** checks the entire course before you add it to your library or download a single JSON file.

Drafts stay in this browser. You can work offline without an AI account. For AI requests, source splitting or existing files, choose [AI & import](https://coursekit.onrender.com/#create). [Read the Studio walkthrough](docs/studio.md).

The [public player](https://coursekit.onrender.com) includes three courses with 136 lessons, 34 graded activity types, two interactive lesson widgets and four reusable lesson modules. The same tools run in the [single-file player](https://github.com/dfromm91/CourseKit/raw/refs/heads/main/demo/CourseKit.html).

| Try it | What to look for |
| --- | --- |
| [Study Linear Algebra](https://coursekit.onrender.com/#course/linear-algebra) | Work through 37 lessons, 153 graded exercises and 35 interactive labs. |
| [Explore a matrix](https://coursekit.onrender.com/#guide/academy/matrix-lab) | Change a pair of tray counts and interpret the transformed quantities. |
| [Solve a system](https://coursekit.onrender.com/#guide/academy/row-lab) | Step through row operations to recover the two tray counts. |
| [Place a value](https://coursekit.onrender.com/#course/academy/place) | Find the number of tiles in three trays using a slider or numeric input. |
| [Build a course](https://coursekit.onrender.com/#create) | Search for a tool, copy a tailored request, then drop in the JSON your AI returns. You can also write the file by hand. |

## Make a course your own

[Customize Linear Algebra](https://coursekit.onrender.com/#copy/linear-algebra) or choose **Customize course** on any course page. Name your copy and select a lesson. Ask for extra exercises, a different pace or a lab. Copy the request to your preferred AI and paste its JSON response back, or start a manual draft. Choose **Preview changes** and review the lesson before saving.

Each copy starts with separate progress and keeps the source credits and original exercises. AI requests apply to one lesson at a time. For whole-course visual changes, open **Edit course** on the personal edition. CourseKit checks the course, lesson and revision before accepting an edit. Check the answers yourself, too. Your copy lives in this browser. Download its course package and back up progress separately before switching devices.

**Review an entire course.** Open **Library settings → Unlock all courses for debugging**. Choose any lesson in any course, including personal imports. Use **Jump to activity** to inspect a later exercise directly. A banner stays visible. Answers give feedback without changing XP, review history or completions. **Exit debug mode** restores prerequisites. This setting lasts for the tab session when session storage is available.

**Update a personal course.** Import its newer JSON or `.coursekit` package. CourseKit offers a confirmation if the ID matches, the version increases and all existing graded tasks are preserved under the same IDs. Download a backup first if you need the previous readings. Newly added tasks still need completion. The built-in library cannot be overwritten this way.

## Give an AI the right context

In [AI & import](https://coursekit.onrender.com/#create), expand **Customize practice tools and appearance**. The player can generate four kinds of requests. Each explains the format, how lessons fit together, and who handles grading and progress.

| Practice tools | What goes into the request |
| --- | --- |
| Recommended | A compact directory of installed tools plus full examples for up to five relevant activities and matching widgets |
| Basic | The seven standard question types and core format, with optional tools excluded |
| Choose my own tools | Search by name, subject or purpose such as `matrix`, `timeline` or `projection widget`. Only selected extras get examples. |
| All tool examples | Every installed activity and widget contract for a model without browsing. This is the longest request. |

Studio shows the request length in characters. This helps compare prompt sizes. Actual model token usage and learning gains still need measurement. The [complete authoring kit](https://coursekit.onrender.com/CourseKit-authoring-kit.txt) is also available as plain text. An agent with repository access can start at [AI.md](AI.md), search with `node tools/ck.js capabilities "matrix"` and read just the relevant [specifications](catalog/specs/) and [widget examples](catalog/widgets.json).

### Author a math lesson

Use `"category":"Mathematics"` for a bundled serif reading font and bracketed numeric matrices in prose such as `[[1,2],[3,-1]]`. Text stays plain. The player supports small rectangular arrays and Unicode notation, without a general TeX engine. A graded task can ask for a product without storing another answer key.

```json
{
  "id": "apply-map",
  "type": "math.matrix",
  "q": "Apply the shear to the column vector.",
  "op": "product",
  "left": [[1, 2], [0, 1]],
  "right": [[2], [-1]],
  "why": "The first row gives 2 − 2 = 0. The second gives −1."
}
```

Use [math.matrix](catalog/specs/math.matrix.json) for exact integer products, transposes and small determinants. Use [scale.place](catalog/specs/scale.place.json) for a bounded numeric target or interval. Add [math.plane or math.rows](docs/widgets.md) as a lesson widget when learners should experiment before answering.

**Need a custom simulator?** First search the installed tools. For a new interaction, [write a trusted widget](docs/widgets.md#register-a-custom-interaction), register its version and rebuild. Other authors can then configure it in JSON. For custom scoring, [write an activity plugin](docs/plugins.md). Imported course files can only select installed implementations.

## Why this project exists

Some subjects have excellent reference material and almost nowhere to practice. Imagine learning from a manual for an obscure processor. You can read what an instruction does, but you still need a place to write a few lines, see where your reasoning broke down and try another problem. Building that environment from scratch can cost more time than writing the lessons.

[ArmQuest](https://github.com/dfromm91/ArmQuest) was the starting point. It paired short assembly lessons with exercises that could check what a learner wrote. That raised a question. **How much of the work of building ArmQuest should anyone have to repeat to teach a completely different subject?**

Our goal is to make a good interactive course practical even for an audience of one. A teacher should be able to turn a workshop into a practice course. A self-directed learner should be able to bring a technical manual to an AI assistant. A specialist should be able to contribute one excellent validator that many authors can use.

## Project goals

### 1. Spend model tokens on the lesson

The most important design goal is to reduce the cost of producing **a correct, useful learning objective**. A model should spend its context on the learner's goal, relevant evidence, examples, likely mistakes and feedback. The compiler and player can take care of navigation, scoring, layout, storage and repeated exercise variants.

- **Reuse first.** Inspect available modules and activities before generating new content.
- **Write the smallest useful change.** When revising a unit, give the model that unit and the identifiers it can reference. Validate the result against the whole course.
- **Generate practice locally.** One bounded generator can create many reproducible questions. Repeating the same skill with different numbers counts as practice for one objective.
- **Repair precisely.** A broken prerequisite or answer key should lead back to a particular lesson, without requiring another full generation pass.

We use JSON so people can inspect a course, review a diff and use ordinary tooling. A custom language earns its place only if it cuts total authoring cost after counting instructions, parsing failures, repairs and maintenance.

### 2. Make each course help build the next one

[Discrete Mathematics](courses/discrete.json) and [Plant Powered](courses/plant.json) both use [the same equal-groups lesson](modules/groups.json). One course goes on to count routes through a network. The other scales quantities on a food label. Both authors can write the same short reference.

```json
{ "id": "basics", "title": "Equal groups", "lessons": ["groups@1"] }
```

The compiler resolves that revision and includes it in the portable course. The host supplies the source record. Later revisions can be adopted deliberately. A more rigorous course could keep the introduction and add a proof, a harder project or a different assessment.

Lessons declare required competencies in `needs` and new competencies in `teaches`. The compiler catches missing prerequisites and cycles. Longer term, we want a shared vocabulary for competencies so authors can discover compatible lessons across a library. A shared label alone cannot establish that two courses teach a skill to the same depth.

### 3. Let experts add what only they know how to check

A register exercise should accept different programs that compute the same result. A grocery exercise should accept different baskets that meet the same constraints. Both need a way to explain failure and let the learner try again.

| Contribution | Example | What another author gains |
| --- | --- | --- |
| Lesson module | Equal groups | A complete explanation and practice activity |
| Generator | Multiplication with bounded inputs | Reproducible variants from a short description |
| Validator | Basket cost, quantity and variety | Support for multiple correct solutions |
| Interactive control | A code editor or quantity selector | An input method shared across courses |
| Theme | Adventure, Terminal or Academia | A different visual treatment without rewriting lessons |

**Try the plugins.** Download the [Plugin Lab package](https://github.com/dfromm91/CourseKit/raw/refs/heads/main/demo/plugin-lab.coursekit) and choose **Import course** in the downloaded player. Enter an equivalent fraction or check an incomplete set to see how the validators respond.

**Write your own.** The [plugin tutorial](docs/plugins.md) installs a new validator with one JavaScript file and a manifest entry. The same code runs in the CLI and offline player. Study [math.fraction](plugins/math.fraction.js) for a grading rule that reuses the text input or [sets.intersection](plugins/sets.intersection.js) for a plugin that supplies its own control and partial-credit feedback.

The expanded Discrete Mathematics course adds [logic.table](plugins/logic.table.js), [math.congruence](plugins/math.congruence.js) and [graph.select](plugins/graph.select.js). Their reusable models generate truth tables from Boolean expressions, accept any valid integer witness and grade graph selections against structural constraints.

**Explore the tools.** [Academy’s opening workshop](https://coursekit.onrender.com/#course/academy) uses 12 lessons to show which learner mistakes different exercise types can reveal. Ten built-in activities and twenty-four independently registered activity plugins share the [generated catalog](catalog/index.json). Two ungraded widgets use a [separate manifest](plugins/widgets.json).

Developers register trusted extensions in the project and rebuild the player. Downloaded course files contain data. They cannot install executable plugins. Independently distributed asset packs and a broader plugin ecosystem are future goals. See the [extension guide](docs/authoring.md#extensions).

### 4. Make source-based courses open to inspection

The workflow we want a learner to be able to request is simple.

> Use this manual to make a beginner course. Assume I understand basic arithmetic. Give me a short project at the end. Show me where each important answer comes from and tell me what the manual leaves out.

The alpha includes [instructions for an authoring agent](skills/course-builder/SKILL.md), local text, Markdown and text-based PDF search, source fingerprints and passage references. The author or agent selects relevant passages and writes the course. Keep private originals outside the distribution. A reviewer still needs to check that each citation supports the explanation and that the answer key is sound.

### 5. Give learners a reason to come back

Lessons may include structured reading sections, worked examples and written practice with revealable model solutions. Longer explanations are appropriate when they help learners reason. Practice leads to challenges that draw on earlier skills. Feedback should explain the mistake. A learner can retry without losing access. First-attempt performance stays separate from completion, and XP is awarded once per solved activity. Review timing and grading run on the learner's device.

The longer-term test is whether learners can solve an unfamiliar problem a week later. A rising XP counter cannot answer that question. We want independent assessments, accessibility testing and learner studies before making claims about effectiveness.

### 6. Build a public library that works offline

We want authors to be able to publish a course to a shared catalog, maintain their own collection, or hand someone a single file. A community catalog could make high-quality material easier to find, especially for subjects too specialized to sustain a commercial platform.

The current public catalog includes CourseKit Academy, Discrete Mathematics and Linear Algebra. Course Studio adds personally imported courses to browser storage without a hosted model, login, or executable plugin uploads. A player can be hosted independently or opened locally. A hosted submission service, moderation, accounts, synchronization and native apps remain future work. The local study path should continue to work without a model provider or a CourseKit account.

## How we will measure success

| Question | Evidence we want |
| --- | --- |
| Does generation cost less? | Compare a standalone app, explicit questions, generators and library reuse under the same brief. Count total tokens and cost per accepted objective, including repairs. |
| Do savings grow with the library? | Include the initial module cost, then measure new courses, targeted expansions and source revisions. |
| Does quality hold up? | Require correct keys, source review and equivalent performance on unseen tasks before comparing cost. |
| Is the framework really modular? | Add a new subject or validator without changing unrelated courses. Confirm older packages still load. |
| Can a learner keep the result? | Reopen a course offline, restore progress and complete it without an inference call. |

The [benchmark](benchmarks/README.md) currently measures file sizes and checks equivalent compiled content. The usage tool accepts recorded provider totals. **Actual model-token savings and learning gains remain unproven.** We will report failed runs and setup costs alongside successful runs.

## Roadmap

The [backlog](BACKLOG.md) tracks individual acceptance checks and the [project status](docs/state.md) summarizes verification. The remaining MVP work includes reviewing the pilot curricula, testing real browsers and accessibility, validating community submissions and running controlled generation trials. The shared competency registry, advanced document extraction, adaptive teaching, theme studio and native apps are longer-term directions.

## Play

Download [CourseKit.html](https://github.com/dfromm91/CourseKit/raw/refs/heads/main/demo/CourseKit.html) and open the saved file in a modern browser. All three courses run offline with no account, subscription or API key. External reading links need a connection. Start with **Discrete Mathematics → View course → Start course** for a proof-oriented course, or **CourseKit Academy** to learn the framework.

| Course | Lessons | Try this |
| --- | ---: | --- |
| [CourseKit Academy](docs/academy.md) | 37 | Build a lesson, test a Python exercise and ship your own mini-course |
| [Discrete Mathematics](docs/discrete.md) | 62 | Work through proofs, number theory, counting, probability, recurrence analysis and graph construction |
| [Linear Algebra](courses/linear-algebra.json) | 37 | Explore transformations, solve systems and test your reasoning in 35 visual labs |

**Explore the interfaces.** Choose **Read any lesson** and jump to the workshop, **Studio · Ship your own mini-course**. Choose **Try without credit** to experiment before completing the prerequisites. Repair the key, run both test cases, download the resulting package and import it back into your library. The [Academy field guide](docs/academy.md) links each unit to its implementation.

Use **Library settings** to switch themes or back up and restore progress. Local file storage varies between browsers. Save a backup before moving the file. Imported courses are saved in this browser when storage is available. Download each .coursekit file as a backup before clearing site data or moving devices.

## Build from source

Use Node 22 or newer. The core has zero package dependencies. Run these commands from the repository root.

```sh
npm test
npm run build
npm run preview
```

Open [the local preview](http://127.0.0.1:4173). Restart preview after each build. You can also open `dist/index.html` directly. To host independently, copy that file to a static directory. It embeds course data, styles, original pixel art and the runtime. Only deploy material you have permission to share.

## Create a course with your AI

No coding, API key or CourseKit account required. Open the player, choose **Create → AI & import**, enter a topic and goal, and copy the generated request into your AI chat. If you have a PDF or notes, attach them in that AI conversation (not on CourseKit). Paste its returned JSON or select its course file in Studio. The same compiler used by the CLI checks the file locally. Inspect the result, then add it to your courses or download it. The browser saves imported courses and progress locally when storage is available.

If a lesson fails validation, Studio generates a focused repair request and can apply the corrected lesson without rewriting the whole course. To add a unit to a personal course, choose **Create → AI & import → Add a unit to my course**. The AI receives the existing outline and competency IDs, then returns only the added unit. CourseKit merges and validates it locally while retaining old lesson/task IDs.

The copyable authoring kit is provider-neutral. A user needs access to an AI that can return text; their provider's own file and usage limits still apply. CourseKit does not call AI services, upload documents, or automatically verify factual accuracy. Community submission and moderation remain future work.

To host this public site, run npm run build:site and serve dist/ as static files. This adds the downloadable offline player, authoring instructions, and version metadata. No server process or database is needed. See [public-site guide](docs/studio.md).

## Make your own

```sh
node tools/ck.js capabilities
node tools/ck.js new demo.json
node tools/ck.js check demo.json
node tools/ck.js build demo.json
```

Edit demo.json between creation and validation. The last command builds just that course. Import `dist/stacks.coursekit` into the library player to study it privately.

The [public selection](tools/published.js) drives the default build, site and course index. To include a course in a combined build, put its JSON under `courses/`, add the matching ID to `publicIds` and rebuild the catalog and player. ArmQuest, Plant Powered and Toolbox remain [source examples](courses/). For a standalone copy of a single example, run `node tools/ck.js build courses/toolbox.json`. Use `node tools/ck.js inspect demo.json` to inspect expanded data.

For AI-assisted authoring give an agent the [builder instructions](skills/course-builder/SKILL.md). Try “Build one unit about ratios using the equal-groups lesson. Add one new assessment. Validate it and report any missing evidence.” The player itself never needs a model.

Read the [author and extension guide](docs/authoring.md) for the format, PDF workflow and plugin example. Run `npm run bench` to compare [representation sizes](benchmarks/README.md). Token-cost experiments remain open.

## Build in public

See [contribution and release steps](CONTRIBUTING.md), [the changelog](CHANGELOG.md) and [feedback templates](https://github.com/dfromm91/CourseKit/issues/new/choose). Run `npm run release:check` to confirm your checkout reproduces the demo and its dependency manifest.

The checklist identifies work and evidence. To report a problem, open an issue with your browser or Node version, a minimal reproducible input, expected result and actual result. Remove private sources, usage logs and learner records. Discuss proposed changes before submitting. Read the [ArmQuest audit and architecture decisions](docs/architecture.md). Follow [AGENTS.md](AGENTS.md) for verification. Original project code and educational content are licensed under [0BSD](LICENSE). The offline reader includes a [DejaVu Serif subset and its font license](web/reader.css). Referenced third-party material retains its original rights.
