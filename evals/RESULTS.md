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
