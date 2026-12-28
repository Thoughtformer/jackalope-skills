# Jackalope skills

Seventeen agent skills for taking work from a rough idea to a clean, designed result. Each is a plain `SKILL.md` folder. MIT.

The [Jackalope](https://github.com/Thoughtformer/jackalope) app (v0.5.1 and later) installs this pack and tells each agent on a project team which skill to use when.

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

### uiux-recall
**Does:** before design work, reads what made earlier projects better: type, color, themes, layout, alignment, components, interaction and wording.
**Use it:** before designing or restyling anything.
**Why:** design lessons are usually relearned on every project.

### uiux-improve
**Does:** mines a project's design notes and history, keeps only the decisions that survived and made it better, with the reason and evidence, in your own private library.
**Use it:** after an accepted design change, or when a project is connected or finished.
**Why:** the record compounds across projects. Your library stays in your private folder; nothing of it is in this pack.

### lean-execution
**Does:** the task you gave and nothing else.
**Use it:** when the work is fully specified. It is off until you call it.
**Why:** unrequested refactors, test runs and files cost time and review effort.

### blaze
**Does:** a short spec with checkable acceptance points and listed assumptions, then small ordered task files. Waits for your approval at each.
**Use it:** once the goal is clear, before code.

### tracker
**Does:** answers how code works or why, marking each claim as seen or inferred.
**Use it:** before changing code you do not know.

### showdown
**Does:** runs the checks and the real thing, then reports findings labelled proven or suspected.
**Use it:** before accepting or shipping work.

### campfire
**Does:** turns repeated mistakes into a check, or at last resort one line of instruction. You choose.
**Use it:** after a task, or when something goes wrong twice.

These four are adapted from [mattpocock/skills](https://github.com/mattpocock/skills) (MIT, © Matt Pocock; commit 688f28b: to-spec, to-tickets, code-review, retro) and [pstack](https://github.com/cursor/plugins/tree/main/pstack) (MIT, © Lauren Tan; commit 3f7f415: architect, how, why, prove-it-works, encode-lessons-in-structure), with ideas from [superpowers](https://github.com/obra/superpowers) and [agent-skills](https://github.com/addyosmani/agent-skills) (both MIT).

### scout
**Does:** reads a fixed list of trusted sources about each agent and model, compares them for the jobs you have, and proposes changes to who does what. It changes nothing until you approve.
**Use it:** when a new model or agent appears, when ratings are over 60 days old, or when asked which one should do a job.
**Why:** model advice goes stale quickly, and advice from memory is a guess.

### t3l
**Does:** "toe the line". Looks at every agent terminal in the project, then tells each to carry on where it left off. It skips any agent that is waiting at a question, out of usage or already working, and never answers a prompt for you.
**Use it:** after a restart, a reboot or a usage reset. It needs the Jackalope app and Node.
**Why:** resuming four agents by hand is slow and easy to get wrong.

### almanac
**Does:** the orchestrator records what made teamwork better or worse, with evidence, across all your projects. A lesson becomes a rule only when there is enough evidence and you approve it. Other agents read a copy inside the project.
**Use it:** at the start of work, and after a task or session.
**Why:** without it, every project relearns the same lessons. The library is your own private folder; none of it is in this pack.

## Do they work?
Partly shown. In [a small with-and-without test](evals/RESULTS.md), `roundup`, `antlers` and `tuneup` made the agent stop and involve the user 3 times out of 3, against 0 out of 3 without. `trailhead`, `kindling` and `lean-execution` showed no measured difference. `scout`, `t3l` and `almanac` have not been compared with and without. `almanac` has tests of its rules only. `t3l` has automated or manual checks of its plan only; sending with `--go` has not yet been tried on live agents. `corral` and `backtrail` were run once on a small messy sample project, with no comparison. The test does not measure whether the finished software is better.
