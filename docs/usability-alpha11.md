# Alpha 11 usability review

These were simulated tasks in offline Chromium. No participants were recruited. The baseline used a copy of the published Alpha 10 page. The follow-up used the Alpha 11 build with clean browser profiles and synthetic progress.

## Findings and follow-up

| Task | Problem identified | Follow-up |
| --- | --- | --- |
| Build a matrix product | The editor arranged cells differently from the player. Repeated numeric labels made cells hard to identify. | Checked the grid visually and resized a product to 3 × 4 times 4 × 1. Row and column labels identify cells. |
| Recover from a mistake | Removing an exercise left no undo. Saving an incomplete exercise moved focus to the top. | Duplicated, deleted, undid and redid an exercise. The empty question received focus after a save attempt. |
| Find an activity | A long list required knowing the exercise name. | Searched for “matrix product” and selected a result. Opened all 23 advanced starter previews at 360 px and checked for overflow in the form and dialog. |
| Review an error | Lesson-level links could open the wrong exercise. | With two questions due in one lesson, the later question missed on the first try opened first. Next review opened the other question. |
| Move between devices | Authors and learners need to know what travels with each file. | Restored progress in a fresh profile. The note survived, scratch work stayed behind, and neither appeared in the course export. |

## Repeat at each release

1. Before changing the workflow, try a task without opening the guide. Record where progress stops, the browser, width and a minimal reproduction.
2. After editing, run the affected journey at phone and desktop widths. Check tab order, focus, overflow, error recovery and whether a reload loses work. Add a regression test for each reproducible blocker.
3. Before release, run `npm test` and `npm run review:ui` from the project root. The latter builds the player and uses Python 3, Playwright and Chromium. Set `CHROMIUM` to an executable path if using a local browser instead of Playwright's installed Chromium. These are optional development tools. The player runs offline.
4. Record results and unresolved issues in the backlog. Recheck them at the next review. Keep participant files and personal notes out of the repository.

## Next observed review

Ask each participant to think aloud. Give them the goal, withhold hints until they get stuck, and record unassisted completion, wrong turns, data loss and the first point of hesitation. Use sample content.

- **First-time author.** Build a two-question lesson from a blank page. Try a wrong answer, correct the key and share the course.
- **Returning author.** Make a harder copy of a lesson. Add a prerequisite, resize a matrix and recover a deleted exercise. Check the original still works.
- **Learner.** Find yesterday's missed question, work it out, keep a reminder and move to a fresh browser. Predict which files contain personal information before opening them.

Include a physical phone with the keyboard open and a screen reader session. Emulated widths cannot establish real keyboard clearance or screen reader usability. Completing the scripted course checks navigation and grading. Measuring retention requires a later independent assessment.
