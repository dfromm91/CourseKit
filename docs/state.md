# Alpha 0.1.0-alpha.14

[CourseKit Academy](academy.md) now opens with a 12-lesson workshop. The full course has 37 lessons and 81 activities. The offline browser walkthrough covers the two labs, Python, the downloadable project and reimport. The original developer lessons retain their IDs.

The [new practice formats](interactions.md) cover evidence selection, construction with decoys and branching decisions. The ARM lab shows the state of four registers after each step. Existing version 1 exercises use the updated controls. The Academy edition adds five activities and retains all 76 earlier tasks.

The [offline Python exercise](python.md) uses a bounded integer interpreter. The visual editor groups specialist activities by subject. Browser tests covered cancellation, adding a test, reload, loop limits and progress at 360 and 1280 pixels.

[Create](https://coursekit.onrender.com/#editor) opens a visual editor with activity search, duplication, undo and redo, prerequisites and resizable matrix controls. [AI and import](https://coursekit.onrender.com/#create) remains a separate workflow. See [Studio](studio.md) for details.

Daily review schedules individual exercises. Personal notes stay in local storage and travel in version 2 progress backups. Earlier progress files still load. Scratch work is scoped to a tab and lesson. No notes or scratch data are included in shared course packages.

The public library contains three courses with 136 lessons and four reusable modules. Ten built-ins and twenty-four [activity plugins](../plugins/enabled.json) provide 34 graded activity types. Two [lesson widgets](widgets.md) let authors add ungraded exploration. The [standalone player](../demo/CourseKit.html) contains the same catalog and reading font as the site.

[Linear Algebra](https://coursekit.onrender.com/#course/linear-algebra) adds 37 lessons. Personal copies support scoped lesson edits with preview and separate progress. Static builds isolate public courses from earlier local drafts. See the [release notes](../CHANGELOG.md).

The [public selection](../tools/published.js) includes Academy, Discrete Mathematics and Linear Algebra. ArmQuest, Plant Powered and Toolbox can still be built by explicit file path. Personal imports remain in the learner’s library. Studio can search all installed tools, include a compact directory or provide all examples without browsing. Imported course updates require confirmation and preservation of existing tasks. Debug mode is tab scoped and gives no credit.

Verification used Node 24 with 92 passing tests, plugin conformance, clean builds, catalog checks and an offline Chromium walkthrough of every Academy activity. The ARM lab, selection, tiles and scenario journeys ran at 360 and 1280 CSS pixels in Chromium. The [guide examples](../tests/interactions.test.js) also compile, round-trip and grade both correct and incorrect submissions. [Review findings and the repeatable test plan](usability-alpha11.md) distinguish browser checks from independent user research. Physical phone keyboards, screen readers, learning outcomes and token savings still need evaluation.

[Backlog](../BACKLOG.md) · [Plugin roadmap](plugin-roadmap.md) · [Prior simulated author audit](usability-audit-alpha6.md)

## Historical checks for Alpha 7

Render deployed [90254cc](https://github.com/dfromm91/CourseKit/commit/90254cc4c5a67e17aaca2200c2256562ca750df6). The public home page, offline player, Toolbox package, catalog index, widget specifications, matrix specification, AI guide and full authoring kit matched the local build byte for byte. The version endpoint reported 0.1.0-alpha.7.

A desktop Chrome walkthrough verified the following on the public site.

- In [the vector lab](../courses/toolbox.json) one arrow-key step changed the input from (1, 2) to (1, 1.5) and the image from (5, 2) to (4, 1.5). The matrix exercise accepted the column (0, −1). The activity picker opened the transpose question without completing the previous sequence.
- The ticket lab reduced the second augmented row to (0, −3, −15). On the number line, typing 1.40 and pressing Right produced 1.41 and passed the square-root check. XP stayed at zero throughout debug mode. Exiting removed the debug banner.
- In [Studio](https://coursekit.onrender.com/#create), searching for “projection widget” narrowed 32 tools to math.plane. With the topic “Linear algebra” and default learner settings, the custom request with this single example used 7,399 characters. Including every example used 20,845 characters. These are prompt character counts only.

This walkthrough covered the hosted desktop build. Offline browser behavior, mobile touch input, assistive technology and independent author review still need separate checks under PL19 and W06.

## Alpha 6 history

90 of 110 original MVP checklist items checked. See [BACKLOG.md](../BACKLOG.md) for evidence and remaining work. These counts include authoring instructions and individual engineering tasks. They do not measure release readiness.

Five catalog courses (four pilots plus Toolbox), 112 lesson slots, four reusable modules and 28 registered activity types including 18 independent plugins. The [standalone player](../demo/CourseKit.html) is generated from the same tree. Use `npm run release:check` to verify a clean rebuild against the tracked distribution.

Verified locally with Node 24, 45 automated tests, a clean build, byte comparisons and an original two-page PDF retrieval check. Player testing uses a simulated DOM. The Academy simulation covers 26 lessons and 56 exercises including the final download and import. The Discrete Mathematics tests cover 62 lessons, 225 graded activities, 55 written prompts, prerequisite traversal and the three new validator contracts. The optional Chromium test could not launch here because the installed wrapper lacked its browser binary. Desktop Chrome smoke test on the public site passed for the catalog, Studio request generation, pasted course validation, local import and reload. Full visual, keyboard and mobile checks remain open. Source validation checks recorded locations. It does not assess factual entailment. Course Studio now works in the browser with paste/file input, a copyable AI prompt, scoped repair and one-unit expansion. Tests verify the browser-facing compiler contracts, and imports persist when browser storage is available. It has no hosted inference service.

Alpha 6 adds generated AI-facing capability specs and scoped prompts, and an independent two-persona simulated audit; see [the report](usability-audit-alpha6.md). No new hosted resources or provider integration. The site is deployed on [Render](https://coursekit.onrender.com). Public index.html, offline HTML, authoring kit, version and discrete package matched local build bytes. The public-beta checklist is tracked separately in BACKLOG.md.

Next priorities are independent pilot review, browser testing, a fresh-agent authoring trial, and controlled token accounting. Original CourseKit code and content use 0BSD.

See [the plugin guide](plugins.md) for the contributor workflow. The two-lesson Plugin Lab is a separate optional import and is excluded from the public catalog.
