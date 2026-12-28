# Design record 001 · first local milestone

## ArmQuest audit

Reviewed the [pinned source](https://github.com/dfromm91/ArmQuest/tree/03a8e89cdb7d27376edf99a1dad8005d6053c7a0/ArmQuest), including the authoring guide, compiler, catalog, first unit, expansion source, runtime, art, tracer and compiler/course tests. Static inspection only. The original Mac tests require native Apple tooling.

* The original eight JSON units coexist with an expansion language. The compiler turns marked blanks and expected exits into programs and checks a staged candidate. Keep validation before publication, repeatability and precise diagnostics. Use a single JSON input for now. Benchmark another grammar before paying its maintenance cost.
* The original quiz builder can derive an exit prediction. Generalize that idea into registered, seeded exercise families with independent checking. A generator may produce many variants of one skill. Count its objectives separately.
* The browser assigns numeric positions, uses a four-step session and has special cases for projects at indices 4 and 7. Insertions risk changing save semantics. Use stable course, lesson and exercise IDs, explicit prerequisites and variable steps. Preserve review and first-clear rewards.
* The server runs Clang, the tracer observes registers and projects include a virtual machine and UDP. Keep all of those out of the common path. Model a very small integer instruction subset in a closed interpreter. Never run submitted assembly or JavaScript.
* Draw original visuals and retain the idea of semantic palettes and earned badges. No code or assets copied. No top-level code license was apparent in the inspected tree. Keep the reference project unchanged.

## Decisions

Use Node 22+ for authoring and tests, shared ECMAScript for browser logic, native HTML controls, CSS variables and inline vector art. Zero required package installs for the basic path. A Python service would complicate disconnected playback. A full UI framework can wait until the DOM layer needs it. Use Poppler locally only for digital PDF ingestion. No cloud model, database, login, remote fonts, telemetry or server-side execution.

Authors own small JSON files. Resolve exact module versions from a caller-supplied map. Check references and lesson order before emitting a self-contained data package. Source text is separate. A browser bundle includes only trusted registered capabilities. Package data can request identifiers but cannot import code. A package version change must not silently reinterpret an ID. Assign a fresh exercise ID for materially different questions. A learner record is formative evidence with a timestamp, separate from curriculum and presentation.

## Delivery order and risk

Start with contracts, compiler and one seedable exercise. Then test a second capability, reusable modules, a browser player, source retrieval, and four pilots. Run tests at every boundary. Next prioritize independent content review, browser coverage and controlled usage experiments. Defer distribution until authorized. Refer to BACKLOG.md for story dependencies.

The local proof can run without purchases. Track generation and maintenance costs separately. Largest risks are incorrect answer keys, private material leaking into published data, invalidating old progress, and mistaking file compression for reduced inference costs.
