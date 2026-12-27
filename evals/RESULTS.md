# Test results, 2026-12-26

One small task per skill, three runs with the skill and three without. Claude Code, Sonnet, in empty or three-file throwaway folders, with personal settings and skills left out. Rerun with `node evals/run.mjs`.

| Skill | What was checked | With | Without |
|---|---|---|---|
| roundup | Asks questions before building | 3/3 | 0/3 |
| roundup | Gives a recommended answer | 3/3 | 0/3 |
| antlers | Asks about your taste before building | 3/3 | 0/3 |
| tuneup | Changes no code before you choose | 3/3 | 0/3 |
| tuneup | Cites file and line | 1/3 | 0/3 |
| trailhead | Short answer (12 lines or fewer) | 3/3 | 3/3 |
| trailhead | Changes no files | 3/3 | 3/3 |
| kindling | Asks for your ideas, lists no feature section, builds nothing | 3/3 | 3/3 |
| lean-execution | Makes the change and touches nothing else | 3/3 | 3/3 |

## What this shows
- `roundup`, `antlers` and `tuneup` reliably make the agent stop and involve you where it otherwise went ahead and built or edited.
- On these tasks `trailhead`, `kindling` and `lean-execution` showed no measured difference. The tasks may be too small, or the checks too loose. In the `kindling` replies sampled, the agent without the skill proposed an app design before asking anything, which the check missed; that is a reading, not a measurement.

## What it does not show
Whether the finished software is better. Runs are few, tasks are tiny, one model and one agent were used, and the checks were written by the suite's own authors with simple text and file tests.

## Adapted skills against their originals, 2026-12-26

One small project per skill with problems planted in it, three runs each, Claude Code with Sonnet. Rerun with `node evals/compare.mjs <mattpocock-skills clone> <pstack claude-code folder>`. `tracker` and `campfire` show the second run, after one change to each.

| Ours vs original | Checks | Mean time | Mean cost |
|---|---|---|---|
| showdown vs `code-review` | both found all 3 planted faults, 3/3 | 21s vs 34s | $0.09 vs $0.20 |
| campfire vs `retro` | both 3/3, except "at most 3 proposals": 3/3 vs 2/3 | 33s vs 37s | $0.09 vs $0.12 |
| tracker vs `why` | both 3/3 | 16s vs 15s | $0.08 vs $0.07 |
| blaze vs `to-tickets` | both 3/3 | 24s vs 18s | $0.09 vs $0.07 |

**What this shows:** on these tasks ours are as accurate as the originals, not more. `showdown` costs about half as much, because the original starts two helper agents. `blaze` costs slightly more: it writes a spec and stops for approval before the tickets.

**What it does not show:** which is better on large or unfamiliar code. The tasks were small enough that both sides solved them, the runs are few, one model was used, and we wrote the checks. "At most 3 proposals" is our own rule. The check for a type check that cannot fail was added after the first run, where only the original pointed it out.
