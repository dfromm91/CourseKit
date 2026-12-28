# Alpha 0.1.0-alpha.2

88 of 110 checklist items checked. See [BACKLOG.md](../BACKLOG.md) for evidence and remaining work. These counts include authoring instructions and individual engineering tasks. They do not measure release readiness.

Four pilot courses, 29 lesson slots, one shared lesson and twelve registered activity types including two independent plugins. The [standalone player](../demo/CourseKit.html) is generated from the same tree. Use `npm run release:check` to verify a clean rebuild against the tracked distribution.

Verified locally with Node 24, 25 automated tests, a clean build, byte comparisons and an original two-page PDF retrieval check. Player testing uses a simulated DOM. Real browser, keyboard and mobile checks are pending. Source validation checks recorded locations. It does not assess factual entailment. The builder runs through an authoring agent and local tools. It has no hosted inference service.

Next priorities are pilot review, browser testing, a fresh-agent authoring trial, and controlled token accounting. No license has been chosen.

See [the plugin guide](plugins.md) for the contributor workflow. The two-lesson Plugin Lab is a separate optional import and is excluded from the four-pilot count.
