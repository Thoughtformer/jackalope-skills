# Jackalope skills

Eight agent skills for taking work from a rough idea to a clean, designed result. Each is a plain `SKILL.md` folder. MIT.

## Install
| Agent | Command |
|---|---|
| Claude Code | `claude plugin marketplace add Thoughtformer/jackalope-skills` then `claude plugin install jackalope@jackalope` |
| Codex (also used for local models) | `codex plugin marketplace add Thoughtformer/jackalope-skills` then `codex plugin add jackalope@jackalope` |
| Antigravity | `agy plugin install https://github.com/Thoughtformer/jackalope-skills` |
| Gemini CLI | `gemini skills install https://github.com/Thoughtformer/jackalope-skills --path skills` |
| Grok Build | `grok plugin install Thoughtformer/jackalope-skills --trust` (untested) |

Or download the ZIP and copy the folders in `skills/` into your agent's skills folder.

Call one with `/jackalope:name` (Claude Code), `$name` (Codex) or `/name` (others).

## The skills

### trailhead
**Does:** reads the project, says where it stands and recommends one next step, then records progress so any agent can resume.
**Use it:** when opening a project, resuming work or unsure where to start.
**Why:** long work loses its place between sessions and between agents.

### kindling
**Does:** turns a rough idea into a one-page brief: your idea first, then widely different options, the riskiest assumption and what you will not build.
**Use it:** before committing to a new app or feature.
**Why:** ideas offered by a model first tend to anchor people, and studies report less varied ideas in groups using LLMs. Appetite and "not doing" come from [Shape Up](https://basecamp.com/shapeup/1.5-chapter-06).

### roundup
**Does:** asks only the questions that change what gets built, at most five a round, each with a recommended answer.
**Use it:** before any spec or design.
**Why:** an agent that guesses builds the wrong thing confidently.

### antlers
**Does:** UI/UX from brief to critique: your tastes, two or three art directions, design tokens, screenshots, worst-case data and a separate reviewer.
**Use it:** for any screen, site or component.
**Why:** its rules come from repeated real corrections (flicker, clutter, unclear icons, ignored placement instructions), plus WCAG 2.2, [usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) and Anthropic's work on [grading frontend quality](https://anthropic.com/engineering/harness-design-long-running-apps) with a separate evaluator.

### tuneup
**Does:** baselines a messy project, ranks at most eight problems, lets you pick, pins current behaviour with tests, then shows before and after.
**Use it:** on inherited, tangled or fragile code.
**Why:** cleanup without tests or priorities breaks things. See [hotspot analysis](https://understandlegacycode.com/blog/focus-refactoring-with-hotspots-analysis/).

### corral
**Does:** backs up a disordered folder, plans a professional layout, waits for approval, then moves files and fixes references. It archives rather than deletes.
**Use it:** before `git init` on a folder full of loose files and copies.
**Why:** putting disorder into git keeps it in the history.

### backtrail
**Does:** builds a planned, ordered set of commits for work that was never under version control, after a secrets check. It does not backdate or invent versions.
**Use it:** before the first commit or push of existing work.
**Why:** one giant first commit is hard to review, and a faked timeline is a false record.

### lean-execution
**Does:** the task you gave and nothing else.
**Use it:** when the work is fully specified. It is off until you call it.
**Why:** unrequested refactors, test runs and files cost time and review effort.

## Do they work?
Partly shown. In [a small with-and-without test](evals/RESULTS.md), `roundup`, `antlers` and `tuneup` made the agent stop and involve the user 3 times out of 3, against 0 out of 3 without. `trailhead`, `kindling` and `lean-execution` showed no measured difference. `corral` and `backtrail` were run once on a small messy sample project, with no comparison. The test does not measure whether the finished software is better.
