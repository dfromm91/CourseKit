# Teach a repair or a decision

Start in the [visual editor](https://coursekit.onrender.com/#editor). Choose **Write first lesson**, add a reading and choose **Browse types**. Use **Try exercise** to test both a plausible mistake and a correct answer. The JSON examples below each represent one item in a lesson’s `tasks` array.

| What do you need to observe? | Exercise | Editor group |
| --- | --- | --- |
| Which lines support a conclusion? | [Select lines](../catalog/specs/text.select.json) | Reading & writing |
| Can the learner build a valid answer and leave out distractions? | [Build from tiles](../catalog/specs/sequence.build.json) | Reading & writing |
| Does a program work across several inputs? | [ARM register lab](../catalog/specs/arm.words.json) or [Python](python.md) | Programming |
| Can the learner use the consequence of one decision to make the next? | [Branching scenario](../catalog/specs/scenario.path.json) | Data & planning |

## A guided repair

[Try the Academy lesson](https://coursekit.onrender.com/#course/academy/repair-lab). A report shows 15 tiles for three trays of six. Someone who can spot the wrong total might still need help locating the bad instruction or fixing the general rule. Use the following progression to tell those skills apart.

1. **Locate.** Label the faulty example explicitly. The program stores twice the input in `w1` and four times the input in `w2`. The final instruction accidentally adds the original input to `w2`. Ask for the line where the calculation first goes wrong.
2. **Construct.** Offer tiles for addition and subtraction. Accept both operand orders for addition. Leave the learner to choose the operation and build the line.
3. **Transfer.** Remove the tiles. Ask for the entire program. With input zero, both the faulty and repaired rules return zero. Run three as well and compare the register traces.
4. **Check for guessing.** Show a correct version and let the learner select **No lines match**. This catches a strategy of always picking the last line.

### Selection by line ID

Use numbered lines when where a statement appears matters. Use `multi` for independent options. Split a paragraph into sentences yourself to control what the learner can select.

```json
{
  "id": "evidence",
  "type": "text.select",
  "q": "Select all statements that report a count from the sample.",
  "lines": [
    ["size", "We tried ten pens."],
    ["taste", "The blue one felt best."],
    ["dry", "Two pens had dried out."]
  ],
  "answers": [["size", "dry"]],
  "why": "Ten gives the sample size. Two records a result. A preference gives neither count."
}
```

Add 2–24 single lines, each up to 500 characters. Reordering lines keeps their IDs. Identical text at two positions still identifies two distinct pieces of evidence. The player checks the set of selected IDs, ignores click order and reports extra and missing line numbers relative to the closest accepted answer. For a passage with no matching evidence, use `"answers": [[]]` alone. A learner must explicitly select **No lines match** to submit an empty set.

### Accepted sequences

Use `order` when every item belongs and there is one correct order. Use `sequence.dependencies` to allow any order consistent with prerequisites. Use tiles when choosing what to include is part of the task.

```json
{
  "id": "sentence",
  "type": "sequence.build",
  "q": "Red and Blue are two pens. Build a sentence saying both work.",
  "tiles": [["r","Red"],["b","Blue"],["and","and"],["verb","work."],["bad","works."]],
  "answers": [["r","and","b","verb"],["b","and","r","verb"]],
  "why": "Two named pens joined by and take a plural verb. Either pen can come first."
}
```

Use 2–16 tiles of up to 100 characters each. Select a tile to add it, then move or remove it with the list controls. **Reset** returns all tiles. If a word occurs twice, give each copy a separate ID. The grader allows either copy of an identical label at a given position and rejects reusing an ID. It compares the ordered labels and points to the first divergence from the best matching prefix. The joined preview is for reading. A command built from tiles is never executed.

Both controls accept 1–8 different keys. In the editor, build the key with the same controls learners use, then choose **+ Alternative answer** if needed. In JSON use unique IDs matching `^[a-z][a-z0-9-]{0,31}$` within each list. Equivalent keys are rejected. Test a reversed order, an extra selection and each permitted alternative before sharing.

### Running a register exercise

```json
{
  "id": "triple",
  "type": "arm.words",
  "q": "Return three times the input in w0, wrapping to 32 bits.",
  "cases": [[0,0],[4,12],[11,33],[4294967295,4294967293]],
  "answer": "add w1, w0, w0\nadd w0, w1, w0",
  "why": "Save twice the input in w1 so the original is still available for the last addition."
}
```

The input goes into `w0`. Registers `w1`–`w3` begin at zero. Use 1–10 lines of `mov wD, value`, `add wD, wS, value` or `sub wD, wS, value`. A value is a register or a decimal literal from `#0` to `#999`. Each write wraps modulo 2³². Omit labels, comments and `ret`. This small teaching interpreter has no memory, native assembler or system calls.

**Run** (Ctrl or Command + Enter) shows the result and trace for one unsigned input from 0 to 4294967295. **Run tests** checks all 2–10 cases and expands the first failure. Look at the last correct row and predict the next change. Only **Check answer** records an attempt in graded practice. The compiler checks the reference program against every case. Any program matching those outputs passes, so include cases that distinguish common incorrect solutions. Finite tests cannot prove the general rule.

Code drafts use browser storage keyed by course, edition, lesson and exercise when available. A preview starts fresh. Resetting replaces the draft. Existing `arm.words` version 1 tasks get the lab when opened in the updated player. Older downloaded HTML players need to be replaced to get new controls.

## Branching decisions

Try the third exercise in [Academy’s path lesson](https://coursekit.onrender.com/#course/academy/path). Prerequisites govern access to lessons. A branching exercise stays inside one task and shows a consequence after each choice.

```json
{
  "id": "dispatch",
  "type": "scenario.path",
  "q": "Help a customer find a delayed parcel.",
  "start": "request",
  "scenes": [
    {"id":"request","text":"The receipt includes a tracking number. What do you do first?",
     "choices":[
       {"id":"check","label":"Read the latest scan","next":"depot","feedback":"The carrier says it is waiting at a pickup point."},
       {"id":"guess","label":"Promise delivery today","next":"retry","feedback":"The receipt gives no delivery date."}
     ]},
    {"id":"depot","text":"The scan includes the collection address. What do you share?",
     "choices":[
       {"id":"send","label":"The pickup details","next":"found","feedback":"The customer knows where to go."},
       {"id":"wait","label":"A guessed delivery window","next":"retry","feedback":"A pickup scan gives no delivery window."}
     ]},
    {"id":"found","text":"The customer can collect the parcel.","pass":true},
    {"id":"retry","text":"Use the recorded status before making a promise.","pass":false}
  ],
  "why": "The latest scan identifies both the parcel's status and the next action."
}
```

Choose a starting scene. Add endings for success and retry, then connect each choice to a destination. Multiple choices can reach the same scene. Use 3–16 scenes, all reachable from the start, with no loops. Each decision has 2–5 choices with distinct labels and IDs local to that scene. Follow the same ID rules as lines. Scene text allows 600 characters, choice labels 140 and feedback 300. Endings have a boolean `pass` and no choices.

**Review decisions** shows earlier choices and feedback. **Restart scenario** discards the current path. A submitted retry still counts as an attempt in graded practice. Only finished paths can be checked. The reader returns choice IDs, such as `["check","send"]`. The grader replays each transition from the start and reads the authored ending. It rejects skipped or extra steps and ignores any claim of success from the learner. Test a retry at each fork as well as a passing path.

## Extension and verification notes

These exercises use synchronous API 1. The player keeps the unfinished path in the current control. Removing the exercise discards it, including its local event handlers. The scenario uses no timers, document listeners or external resources. Media with asynchronous loading or playback still needs an explicit stop and cleanup contract. Preview awards no XP. Packages carry data and version locks. The player must already include each requested activity.

See [plugin authoring](plugins.md), [line and tile tests](../tests/parts.test.js), [path tests](../tests/scenario.test.js) and the [offline lab walkthrough](../tests/arm_browser.py). Run `npm test` and, with Chromium and Python Playwright available, `npm run review:ui` to check the editor, grading, export and reimport.
