# Course Studio

[Visual editor](https://coursekit.onrender.com/#editor) · [AI & import](https://coursekit.onrender.com/#create)

## Create a course from scratch

1. Select **Create** in the top navigation. Enter a course title, choose a cover and theme and set an estimated duration. New courses allow learners to start anywhere unless you check **Unlock lessons in order**. Review **Author and usage rights** before sharing. The initial author is “Independent author” and the rights field defaults to “All rights reserved”.
2. Choose **Write first lesson**. Name the unit and lesson, then write the reading. Add an example, reading sections, written practice with model answers, or an interactive lab as needed.
3. Under **Practice**, choose an exercise type. For multiple choice, enter options, mark the correct one and explain your answer. Each lesson needs at least one graded exercise. The seven common types start blank. Advanced types start with an editable example from the installed catalog. Replace the sample content and verify the answers. Some advanced fields use a fixed number of rows or require domain-specific syntax.
4. Choose **Try exercise** to test a question, or **Preview lesson** to see its reading, lab and exercises. Preview never awards XP. Other lessons can still be incomplete. Use **Course outline** to switch lessons, add units and reorder items. On a phone, tap the outline to expand it.
5. **Review & save** checks every lesson. Choose **Save to library** to start learning, or **Download JSON** to take your complete course to another device. Import the file through the library. Course files exclude learner progress.

One new draft and one draft per edited course can be kept in browser storage. Drafts are local to that site or offline file. Save or download your work before clearing browser data. **Start over** discards the current new draft after confirmation. **Reset draft** returns an existing course to its saved edition.

Use **Edit course** on a personal course to reopen the full editor. Updates keep existing prerequisites unless you change them. When an exercise is altered or removed, CourseKit offers a separate edition with independent progress. For a built-in course, use **Customize course**, create a copy, then open that copy from the library.

## Revise a course

- **Browse types** replaces the current exercise after confirmation if it contains work. **Add from library** adds a separate exercise. Search by topic, activity name or keyword. Review any example text and explanations after changing parameters.
- **Duplicate** copies an exercise. **Duplicate lesson** copies a lesson and its exercises with a new lesson ID and an independent competency.
- **Undo** and **Redo** apply within the current editor session. They group typing in a field and retain up to 30 changes, subject to a memory limit. Reloading keeps the draft and clears undo history.
- In **Prerequisites**, select what a learner needs to complete first. Choices that would create a cycle or remove an assessment requirement are disabled. In a new draft, automatic sequencing overrides manual dependencies. Turn it off to use your own.
- Matrix multiplication automatically matches the inner dimensions. Row reduction keeps the constants in the final column when you resize the system. Shrinking a grid drops excess cells. Use Undo to recover them.

## Make a course with AI

1. Open CourseKit and choose **Create → AI & import**. Enter topic, experience, depth and goal. Optional customization selects theme and practice tools: Basic (shortest request), Recommended (up to five topic-matched tools), or Custom. Try the sample response without an AI first.
2. Copy the request into your AI chat. If you have a PDF or notes, attach them there rather than to the CourseKit site. Respect your AI provider's file limits and the source's rights.
3. Ask the AI for one complete JSON file. Download it, or copy its complete JSON response. Paste or import it in Course Studio and choose **Check my course**.
4. Add the validated course to your library, or download its portable package. If the file is invalid, follow the correction request. Format/answer checks are not factual or pedagogical review.
5. Choose **Add a unit to my course** later. It sends a compact outline with existing competency IDs, not the full course. Import the AI's new unit response, which must name the selected course ID and base version. Older unbound responses must be regenerated or explicitly given the correct identity. The compiler preserves original lesson/task IDs and validates the entire merged course.

An alternative is to download the reusable authoring kit from Studio. Attach it to an AI conversation with your learning goals. The kit is also generated to dist/CourseKit-authoring-kit.txt.

## Host on Render or any static CDN

Node 22+ is required for the build only:

~~~sh
npm test
npm run build:site
~~~

Serve dist/ as a static directory. Render configuration: repository dfromm91/CourseKit, branch main, build command npm run build:site, publish directory dist. Use a static site resource, not a web service. Hash routes do not need a catch-all redirect. No server, database, secrets, API calls or ongoing compute instance are required. Hosting bandwidth and build usage remain subject to the selected provider's workspace terms.

The build produces index.html (public player), CourseKit.html (identical offline copy), CourseKit-authoring-kit.txt, version.json, AI.md, a catalog of versioned capabilities and reusable modules, and .coursekit files. Run npm run release:check to verify the tracked standalone artifact.

## Privacy and limits

The app uses trusted build-time validators. It never executes newly imported code. Import text is bounded to 1 MB; at most 25 personal courses per browser. Local browser storage can be cleared or fail; export course files and progress backups. Updating a personal course through the unit workflow preserves IDs and completion records. Personal course packages are not submitted to the public catalog. Do not paste sensitive material into any AI without checking its data-handling terms. The static hosting provider may receive ordinary request metadata. No CourseKit analytics or model calls are added.

The AI kit does not guarantee that every AI can generate correct JSON or high-quality lessons. The nontechnical path has contract and end-to-end simulated tests plus a live desktop Chrome smoke test for prompt creation, paste validation, local import and reload; independent user research, broad device/accessibility checks, factual review and community publishing remain open.

See [the two-persona audit](usability-audit-alpha6.md) for observed failures, fixes and limitations. Recommendations are heuristics, not semantic assessment. Unknown configuration fields are advisory warnings; they are still omitted from portable packages. Reimporting a removed ID with saved progress requires confirmation; use a new ID for unrelated course content.

## Customize an existing course

[Customize Linear Algebra](https://coursekit.onrender.com/#copy/linear-algebra) or choose **Customize course** on any course page. Name your copy and select a lesson. Ask for extra exercises, a different pace or a lab. Copy the request to your preferred AI and paste its JSON response back, or start a manual draft. Choose **Preview changes** and review the lesson before saving.

Each copy starts with separate progress and keeps the source credits and original exercises. Edits apply to one lesson at a time. CourseKit checks the course, lesson and revision before accepting an edit. Check the answers yourself, too. Your copy lives in this browser. Download its course package and back up progress separately before switching devices.

## Review a draft visually

In Create a course, paste a response, load a file or try the sample. Select **Form View**, choose a lesson and open an exercise. Edits immediately update the draft. Use **Raw JSON** to inspect the result or change nested tables, rules or plugin-specific structures. Inline validation catches empty text and invalid exercises. **Check my course** validates the whole draft before saving. A personal course also offers **Edit a lesson → Open in Form View**.

Review before and after values by lesson and exercise ID. A changed ID appears as a removal and an addition. Select **Preview correction** to inspect an AI repair before applying it. Compatible imports require confirmation. A conflicting ID, changed graded task or removed task offers a separate copy with fresh progress. Download a backup before clearing site data.

## Work through a long document

Expand **Split a long text or Markdown source**. Paste text or choose a .txt or .md file up to 1 MB. Paste extracted text for PDFs. Choose a character limit and prepare parts. Heading mode groups Markdown sections that fit together. Long sections split near a line or word boundary. The character limit applies to source text, excluding request instructions.

Keep the source tab open. Copy the course request and first part into the same AI message. Import the result in a second tab. For subsequent parts use **Add a unit** with the current saved course, include its generated request and the selected part, and review each new unit before saving. Only the text you share leaves the player.

Studio and the CLI check for duplicate options after case and whitespace normalization and explanations that repeat an option of five or more characters. Read the explanation before changing it. Exact duplicate options and missing explanations still fail compilation.
