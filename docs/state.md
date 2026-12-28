# Alpha 0.1.0-alpha.3

89 of 110 checklist items checked. See [BACKLOG.md](../BACKLOG.md) for evidence and remaining work. These counts include authoring instructions and individual engineering tasks. They do not measure release readiness.

Four pilot courses, 49 lesson slots, one shared lesson and fourteen registered activity types including four independent plugins. The [standalone player](../demo/CourseKit.html) is generated from the same tree. Use `npm run release:check` to verify a clean rebuild against the tracked distribution.

Verified locally with Node 24, 29 automated tests, a clean build, byte comparisons and an original two-page PDF retrieval check. Player testing uses a simulated DOM. The Academy simulation covers 26 lessons and 56 exercises including the final download and import. The optional Chromium test could not launch here because the installed wrapper lacked its browser binary. Visual, keyboard and mobile checks remain open. Source validation checks recorded locations. It does not assess factual entailment. The builder runs through an authoring agent and local tools. It has no hosted inference service.

Next priorities are pilot review, browser testing, a fresh-agent authoring trial, and controlled token accounting. No license has been chosen.

See [the plugin guide](plugins.md) for the contributor workflow. The two-lesson Plugin Lab is a separate optional import and is excluded from the four-pilot count.
