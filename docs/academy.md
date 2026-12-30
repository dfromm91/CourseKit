# CourseKit Academy · field guide

The [37-lesson course](https://coursekit.onrender.com/#course/academy) follows one packing question from a source passage to the learner’s saved review. You can inspect an interface by looking at the data the sender creates, the checks the receiver makes and what survives the handoff.

Choose **Read any lesson** from a course page to browse explanations. Locked lessons offer **Try without credit**. The preview runs the same grader without storing attempts, XP or review dates. Return to the learning path for tracked practice.

## Pick a starting point

**Build a lesson.** Start with [the visual editor walkthrough](https://coursekit.onrender.com/#guide/academy/visual). Keep the [editor](https://coursekit.onrender.com/#editor) in another tab. Use the same two trays in the reading and the first question. Test an incorrect answer as well as a correct one. You can finish the workshop without AI. The optional prompt exercise covers source selection, review and targeted repair.

**Try a lab.** Open [the Python exercise](https://coursekit.onrender.com/#course/academy/python) and run the starter with two trays. Try zero next. Which test distinguishes a correct counting rule from a lucky answer? Compare that with [placing a value](https://coursekit.onrender.com/#course/academy/place) and [exploring a matrix](https://coursekit.onrender.com/#guide/academy/matrix-lab). Decide which mistake each activity exposes.

**Diagnose a mistake.** [Find and repair a faulty instruction](https://coursekit.onrender.com/#course/academy/repair-lab), then compare two inputs by opening their register traces. In [the path lesson](https://coursekit.onrender.com/#course/academy/path), try the third exercise twice, once with an unnecessary prerequisite and once without. [Build your own version](interactions.md) using lines, tiles, test cases and branching decisions.

**Work on CourseKit.** Start at [the first developer lesson](https://coursekit.onrender.com/#guide/academy/identity) to trace each handoff. Finish by exporting and reimporting a mini-course that passes both a positive and a negative test.

## Follow a single question

| Unit | What you do | Inspect the implementation |
| --- | --- | --- |
| 1 · Build your first course | Choose an activity, preview a fix, revise one lesson and share a working course | [Visual editor](../web/builder.js), [Python lab](python.md), [widgets](widgets.md) |
| 2 · Follow one question | Predict the control’s response and repair a choice key | [Input readers](../web/views.js), [packing fixture](../examples/packing.json) |
| 3 · Compile a reusable lesson | Expand a template, resolve a module, trace prerequisites and repair a dependency lock | [Course compiler](../src/model.js), [equal groups](../modules/groups.json) |
| 4 · Source material and AI authoring | Audit claims, update one unit and account for a repair request | [Source indexing](../tools/source.js), [scoped edits](../tools/author.js) |
| 5 · Build and test an extension | Follow plugin installation, dispatch and partial credit through two working validators | [Plugin loader](../tools/plugins.js), [runtime registration](../src/plugins.js), [grader](../src/activities.js) |
| 6 · Trace the player and its state | Follow an attempt into a review date, then move progress between devices | [Player](../web/app.js), [state transitions](../src/model.js) |
| 7 · Debug and publish | Diagnose a build, prove a wrong key can compile and export a tested course | [Project plugin](../plugins/author.course.js), [rebuild checks](../tools/release.js) |

## Reproduce the handoffs locally

Run these commands in a trusted checkout with Node 22 or newer.

```sh
node tools/ck.js find examples/packing.txt trays
node tools/ck.js evidence examples/packing.json guide examples/packing.txt
node tools/ck.js inspect examples/packing.json
node tools/ck.js build examples/packing.json
node tools/ck.js check dist/packing.coursekit
```

Compare the author file’s nested units with the compiled lessons array. The data package contains a lock for number, a source digest and three references. Open dist/index.html and answer 12. On a copy of the author file, change the answer to 6. Repeat the build. The compiler accepts a numeric key even when it is wrong. The cited guide and a pair of expected outcomes expose the error.

The workshop uses a choice version of this scenario. Its pass and fail values are option indices. Change the key to 1 for labels 6, 12, 18. Test the draft, inspect its package and submit. Download the result before leaving the screen. Choose Library, then Import course and try the example again. This is local distribution. No public upload occurs.

## Extend these activities in other subjects

### Step-by-step walkthrough

Add a flow array to a lesson. It takes two to eight ordered steps, each with a short name, a detail string and an optional sample. The renderer escapes all three. The first step opens by default. A cooking course might show the quantities before and after scaling a recipe.

```json
"flow": [
  {"name":"Read the card","detail":"Two portions use one tablespoon."},
  {"name":"Scale the batch","detail":"Multiply by three for six portions.","sample":"1 × 3 = 3 tbsp"}
]
```

### JSON repair

The data.contract activity compares parsed JSON objects or arrays. It ignores object property order and whitespace. Extra keys, missing keys, array order, field types and values matter. It reports the first difference by path. Use it for an exact message contract. For problems with multiple valid designs, choose a semantic validator instead.

```json
{
  "id":"stock",
  "type":"data.contract",
  "q":"Return the quantity as a number.",
  "starter":"{\"quantity\":\"6\"}",
  "answer":"{\"quantity\":6}",
  "why":"The inventory service expects a numeric count."
}
```

### A learner-created project

The [last Academy lesson](../courses/academy.json) uses author.course. Its starter and answer are JSON strings holding id, title, goal, body, task, pass and fail. The reference answer shows one valid draft. The grader accepts other topics and wording. It invokes the actual compiler, then submits the two test responses to the task grader. A project can use choice, multi, number, text, cloze, match or order. Each export contains one fixed exercise. The pass and fail fixtures stay out of the exported course. The answer key remains visible to anyone who reads that file.

Any trusted plugin may provide an artifact(task, response) hook that returns one compiled course. The player round-trips it through readPackage before granting credit and offers an explicit download after a successful submission. No automatic posting or execution occurs. Ensure the hook is deterministic and uses a unique course ID. Keep all private data out of publishable fields.

## Verification

`npm test` exercises all 81 Academy activities through the built player with simulated DOM controls. It checks no-credit preview, progression, downloaded bytes, reimport and both grades in the new course. `npm run release:check` compares a clean rebuild to the tracked player.

For an optional real browser check run `npm run build` and then `python3 tests/academy_browser.py` with Python Playwright and Chromium installed. The script operates on the generated local catalog, with networking disabled. It checks narrow and wide viewports, a reload, answers, download and reimport. It requires a browser binary in addition to the Python package.
