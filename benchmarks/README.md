# Measuring efficiency

Run `npm run bench`. The fixture compiles Plant Powered and Discrete Mathematics twice, once with a module reference and once with an inlined copy. Structural equality is required. The second comparison expands 24 deterministic multiplication prompts and contrasts them with a template and seed interval. These are UTF-8 bytes of minified JSON. The interval is a benchmark convention, not course syntax.

| Representation | Bytes |
| --- | ---: |
| Two courses with inline copies | 168,160 |
| Two courses with an existing module | 167,116 |
| Two courses plus the module once | 167,648 |
| 24 explicit practice questions | 4,451 |
| One generator and a seed interval | 200 |

These figures omit prompts, repairs, code, runtime size, human work and training outcomes. No inference cost reduction has been measured.

## Controlled trial to run next

Freeze a source, objectives, accessibility requirements and independent held-out answer keys. Use the same model version, settings, tool access and stop conditions. Randomize order across at least five fresh runs per arm. Compare standalone generation, an existing player with explicit tasks, seeded generators and a pinned module library. Then request one new objective and one source correction. Repeat on a second subject. For syntax experiments hold the player and the normalized curriculum constant.

Measure uncached input, cached input, output, calls, repair count, elapsed time and actual charge per accepted objective. Cached and reasoning subsets may already be included in provider totals. Never add them twice. Mark missing records unknown. Report medians, ranges and failure rates. Record framework and module construction separately and amortize over 1, 10 and 100 courses. Reject invalid builds, unsupported facts and wrong keys. Blind reviewers to method. Report held-out performance and instructional quality before interpreting token savings.

## Count measured requests

`node tools/ck.js usage .private/usage.json` takes an array of normalized provider records such as `[{"id":"call-1","input":100,"cached":60,"output":50,"reasoning":25}]`. Input and output must already include their corresponding subsets. That example totals 150 with 40 uncached input tokens. Normalize providers that report cache reads separately before ingestion. Use one unique ID per call including retries and repairs. Unknown optional breakdowns aggregate to null. Missing totals, impossible subsets and duplicate requests fail. Keep logs private.
