# CourseKit

A course is a JSON file. The player handles exercises, feedback, review timing and progress. Start with one learning objective, reuse a lesson where it fits, then generate only the missing material.

Inspired by [ArmQuest](https://github.com/dfromm91/ArmQuest). **Early alpha** · [MVP checklist](BACKLOG.md) · [Project status](docs/state.md) · [Architecture and ArmQuest audit](docs/architecture.md).

## Play

Download [CourseKit.html](https://github.com/dfromm91/CourseKit/raw/refs/heads/main/demo/CourseKit.html) and open the saved file in a modern browser. The four pilots run offline with no account, subscription or API key. External reading links need a connection. Start with **CourseKit Academy → View course → Start course**.

| Pilot | Lessons | Try this |
| --- | ---: | --- |
| CourseKit Academy | 6 | Repair an answer key and put a release in order |
| ArmQuest | 6 | Write a short program for a four-register teaching model |
| Discrete mathematics | 9 | Work through logic, counting and graph problems |
| Plant Powered | 8 | Assemble a grocery basket within a budget using mock prices |

The gear switches themes and saves or restores progress. Local file storage varies between browsers. Save a backup before moving the file. Imported courses stay in the current session. Keep the .coursekit file for next time.

## Build from source

Use Node 22 or newer. The core has zero package dependencies. Run these commands from the repository root.

```sh
npm test
npm run build
npm run preview
```

Open [the local preview](http://127.0.0.1:4173). Restart preview after each build. You can also open `dist/index.html` directly. To host independently, copy that file to a static directory. It embeds course data, styles, original pixel art and the runtime. Only deploy material you have permission to share.

## Make your own

```sh
node tools/ck.js capabilities
node tools/ck.js new demo.json
node tools/ck.js check demo.json
node tools/ck.js build demo.json
```

Edit demo.json between creation and validation. The last command builds just that course. Import `dist/stacks.coursekit` into the four-course player or put the author JSON in `courses/` and run `npm run build` for a combined library. Use `node tools/ck.js inspect demo.json` to inspect expanded data.

For AI-assisted authoring give an agent the [builder instructions](skills/course-builder/SKILL.md). Try “Build one unit about ratios using the equal-groups lesson. Add one new assessment. Validate it and report any missing evidence.” The player itself never needs a model.

Read the [author and extension guide](docs/authoring.md) for the format, PDF workflow and plugin example. Run `npm run bench` to compare [representation sizes](benchmarks/README.md). Token-cost experiments remain open.

## Build in public

The checklist identifies work and evidence. To report a problem, open an issue with your browser or Node version, a minimal reproducible input, expected result and actual result. Remove private sources, usage logs and learner records. Discuss proposed changes before submitting. Follow [AGENTS.md](AGENTS.md) for verification. No license has been selected.
