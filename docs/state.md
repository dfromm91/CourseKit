# Alpha 0.1.0-alpha.6

90 of 110 original MVP checklist items checked. See [BACKLOG.md](../BACKLOG.md) for evidence and remaining work. These counts include authoring instructions and individual engineering tasks. They do not measure release readiness.

Five catalog courses (four pilots plus Toolbox), 112 lesson slots, four reusable modules and 28 registered activity types including 18 independent plugins. The [standalone player](../demo/CourseKit.html) is generated from the same tree. Use `npm run release:check` to verify a clean rebuild against the tracked distribution.

Verified locally with Node 24, 45 automated tests, a clean build, byte comparisons and an original two-page PDF retrieval check. Player testing uses a simulated DOM. The Academy simulation covers 26 lessons and 56 exercises including the final download and import. The Discrete Mathematics tests cover 62 lessons, 225 graded activities, 55 written prompts, prerequisite traversal and the three new validator contracts. The optional Chromium test could not launch here because the installed wrapper lacked its browser binary. Desktop Chrome smoke test on the public site passed for the catalog, Studio request generation, pasted course validation, local import and reload. Full visual, keyboard and mobile checks remain open. Source validation checks recorded locations. It does not assess factual entailment. Course Studio now works in the browser with paste/file input, a copyable AI prompt, scoped repair and one-unit expansion. Tests verify the browser-facing compiler contracts, and imports persist when browser storage is available. It has no hosted inference service.

Alpha 6 adds generated AI-facing capability specs and scoped prompts, and an independent two-persona simulated audit; see [the report](usability-audit-alpha6.md). No new hosted resources or provider integration. The site is deployed on [Render](https://coursekit.onrender.com). Public index.html, offline HTML, authoring kit, version and discrete package matched local build bytes. The public-beta checklist is tracked separately in BACKLOG.md.

Next priorities are independent pilot review, browser testing, a fresh-agent authoring trial, and controlled token accounting. Original CourseKit code and content use 0BSD.

See [the plugin guide](plugins.md) for the contributor workflow. The two-lesson Plugin Lab is a separate optional import and is excluded from the four-pilot count.
