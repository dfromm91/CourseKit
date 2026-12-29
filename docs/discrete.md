# Discrete Mathematics — course guide

A first undergraduate discrete mathematics course aimed at self-directed computer science learners. Start with basic algebra and familiarity with integers, fractions and elementary equations. No programming language is required.

Open the [standalone CourseKit player](https://github.com/dfromm91/CourseKit/raw/refs/heads/main/demo/CourseKit.html), choose **Discrete Mathematics**, and select **Start course**. To study out of order, use **Read any lesson** and **Try without credit**. A single-course build is available through `node tools/ck.js build courses/discrete.json`.

## Curriculum

| Unit | Skills |
| --- | --- |
| 1. Logic | Statements, connectives, truth tables, implication and vacuous truth, equivalence, quantifiers, inference and counterexamples |
| 2. Proof | Definitions, direct proof, contrapositive, contradiction, cases, biconditionals, weak and strong induction, invariants |
| 3. Structures | Set algebra, power sets, products, total functions, composition, injections, surjections, bijections, equivalence relations, partial orders, countability and diagonalization |
| 4. Number theory | Division, primes, unique factorization, gcd, lcm, Euclid, Bézout, congruences, modular inverses and CRT |
| 5. Counting | Sum/product rules, permutations, combinations, binomial theorem, inclusion–exclusion, derangements, stars and bars, pigeonhole, double counting |
| 6. Sequences and growth | Sums, recurrences, characteristic roots, asymptotic bounds, divide-and-conquer |
| 7. Probability | Axioms, conditioning, independence, Bayes, distributions, expectation, variance and concentration |
| 8. Graphs | Degrees, walks and connectivity, Euler/Hamilton, trees, searches, DAGs, weighted algorithms, bipartite matchings, coloring, planarity |
| 9. Computation | Boolean algebra, normal forms, finite-state machines, complexity, reductions |
| 10. Assessment | Cumulative interactive questions and independently written arguments |

62 lessons, including one reused pinned module, 225 graded activities and 55 ungraded written prompts. The 40-hour catalog estimate is a planning estimate, not measured completion time; take as long as needed, especially for proof-writing and review.

## How to study

1. Read the definitions and worked examples. Try to reproduce the reasoning without looking.
2. Do the interactive tasks; retry errors after explaining why the original response failed.
3. Write proofs or solutions to the written prompts on paper before revealing model solutions. Compare logical arguments, not exact wording.
4. Complete the cumulative checkpoints and final assessment closed-note. Have another person review proofs where possible. Revisit missed topics and test transfer with unfamiliar problems.

The program checks structured answers, including alternate valid graph selections and congruence witnesses. Written proofs are intentionally self-checked rather than graded by string matching or AI. The answer key is shipped with the local course; this is not a secure examination.

## Where to read next

The course uses original explanations, derived examples and practice questions. Scope was informed by [Oscar Levin's Discrete Mathematics: An Open Introduction, third edition](https://discrete.openmathbooks.org/dmoi3/dmoi.html) and [MIT OpenCourseWare Mathematics for Computer Science reading index](https://live.ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2005/pages/readings/). Source links are topic-level further reading, not exact passage-level verification of every claim. External works retain their own terms.

The curriculum aims for broad first-course coverage rather than all of discrete mathematics. Deeper algebraic combinatorics, generating functions, advanced number theory, graph algorithms, formal proof assistants and automata theory beyond the introductory models are worthwhile follow-on courses. An instructor has not independently reviewed the complete course; learning gains, real-browser accessibility, and held-out exam performance remain unmeasured.

## Reuse and implementation

- Author file: [courses/discrete.json](../courses/discrete.json)
- Shared lesson: [groups@1](../modules/groups.json)
- Structured reading and written-practice model: [author guide](authoring.md#longer-readings-and-written-practice)
- Validators: [plugin guide](plugins.md#grade-structural-answers)
- Verification: `node --test tests/discrete.test.js`, `npm test`, `npm run plugins`, `npm run release:check`
