# Python practice

[Try the tile-counting exercise](https://coursekit.onrender.com/#course/academy/python). Change the code, choose an integer input, then use **Run** to see printed values and the return value. **Run tests** compares results with all the visible cases. Only **Check answer** records an attempt during graded practice. The editor supports automatic indentation on Enter, an Indent button and Ctrl/Command + Enter to run.

## Create an exercise

In the [visual editor](https://coursekit.onrender.com/#editor), open a lesson. Choose **Programming** from the exercise type menu, then **Python sandbox · integers**. Edit the question, starter, reference solution, cases and explanation. Use **Try exercise** to check a different solution. **Add from library** creates another exercise.

The [versioned example](../catalog/specs/code.python.json) shows the complete data contract. The starter must parse and leave at least one failing case. The solution must pass all cases with the same function name. Include 2–10 different integer inputs, including relevant boundary values. The grader checks return values. Printing a correct number alone earns no credit. All cases and the solution are in the downloaded course. Use it for practice, not secure examinations.

## Supported subset

One function takes one integer. Write indented statements with spaces. Use local variables, integer constants, parentheses, assignment, +=, -=, *=, +, -, *, //, %, comparisons, if/else, while, for loops over range(n), pass, print(value), return and # comments. Comparisons yield 1 or 0. A bare return, lists, strings, floats, imports, file access and arbitrary function calls are unsupported. The parser accepts a teaching subset with its own diagnostics. A passing result does not establish compatibility with a full Python installation.

## Execution boundary

The trusted [activity](../plugins/code.python.js) parses a finite grammar and interprets it using a fresh variable map per test. Course files supply text and integer pairs. No host evaluator, Python installation, native process, browser objects or dynamic package loading are exposed to the interpreted program. The player checks reference solutions and starters when validating a package. Each program is limited to 2,400 characters, 60 lines, 80 tokens per line, eight block levels, 10,000 evaluation steps per input, 40 printed integers and values within ±1 billion. These bounds apply per execution. Large courses with many coding exercises still cost more to validate.

In normal practice, drafts are stored locally by course ID, version, lesson and task. They stay outside shared courses and progress backups. Preview uses temporary code. Reset restores the starter. Avoid putting sensitive data in exercises.

This implements a closed interpreter. PL27 and story 4.1 remain open for general runtimes and third-party validators. See [unit tests](../tests/code.test.js) and [browser journeys](../tests/code_browser.py).
