# Contributing and releasing

## Suggest a change

Open a [GitHub issue](https://github.com/dfromm91/CourseKit/issues/new/choose) for a bug, grading error or extension idea. Identify the question, intended outcome and the smallest example that demonstrates it. Keep private documents, usage logs and progress files off GitHub. The framework and original contributed content use 0BSD (see LICENSE). Only contribute original material or material you have the right to distribute. Retain third-party rights metadata.

## Submit a course or plugin

1. Work on a topic branch. For a course follow [the author guide](docs/authoring.md). Use sources you can reference and include clear rights metadata. Never bundle source documents or learner records.
2. For trusted code follow [the plugin tutorial](docs/plugins.md). Include correct, alternative, wrong and malformed responses. Explain compatibility, field limits and renderer accessibility. Review code and enabled.json before running a checkout.
3. Run `npm run plugins`, `npm test` and `npm run build`. Check the affected lessons offline. If a demo change is intentional, coordinate the release version and refresh the tracked artifacts. Keep unrelated changes separate.
4. Open a pull request to main. Link the issue, list changed identifiers, include test results and disclose unverified claims or missing reviews. Request human review of grading and source support.

## Prepare a release

Use Node 22 or newer from a trusted checkout. Review the difference from the previous release. Bump package.json and add a changelog entry. Bump affected plugin and course versions, preserve existing learner IDs when the task is equivalent, and check exact plugin requirements.

```sh
npm run plugins
npm test
npm run release:refresh
git diff -- demo
npm run release:check
```

Refresh regenerates only the tracked demo distribution in demo/. Check rebuilds from a temporary directory, including the Plugin Lab package. The [release manifest](demo/release.json) pins enabled plugin sources, reusable modules, per-course capability versions, package hashes and the player hash. Inspect any change to a plugin hash without a version bump. A matching hash checks reproducibility and does not establish publisher identity.

Commit reviewed changes and repeat the check on a fresh checkout. After distribution approval, create a GitHub release from that exact commit, tag it with v plus the package version, mark alphas as prereleases, attach the three demo files and include changelog notes and known limitations. Verify the downloaded files against the manifest. A public demo commit alone does not create a tagged release.
