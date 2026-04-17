# Skill: To-Do Multi-Agent Team

## Skill Name

`todo-multi-agent-team`

## Description

Use this skill when a team of specialist agents should transform raw to-do text into a clear prioritized task board. The workflow uses separate visible threads so students can inspect each handoff.

## Roles

- `Intake Agent`: reads raw input and returns cleaned task candidates.
- `Priority Agent`: scores each task using category, urgency, importance, and risk signals.
- `Scheduling Agent`: places scored tasks into the draft task board.
- `Review Agent`: checks the draft board for overload, vague tasks, and missing owner details.
- `Coordinator Agent`: merges all handoffs, applies review notes, and returns the final answer.

## Thread Model

This is a multi-agent workflow.

### Threads

- `intakeThread`: receives raw input and returns cleaned task candidates.
- `priorityThread`: receives cleaned tasks and returns scored task metadata.
- `scheduleThread`: receives scored tasks and returns a draft board.
- `reviewThread`: receives the draft board and returns review findings.
- `coordinatorThread`: receives all handoffs and returns the final answer.

## Inputs

The workflow receives plain text containing to-do items.

The input may use:

- one task per line
- bullet points
- comma-separated tasks
- semicolon-separated tasks

## Instructions

1. Intake Agent reads the raw to-do text.
2. Intake Agent removes empty lines, normalizes simple list markers, and returns valid task candidates.
3. Priority Agent receives the cleaned tasks.
4. Priority Agent estimates each task's category, urgency, importance, and priority.
5. Scheduling Agent receives the scored tasks.
6. Scheduling Agent builds a draft board with `today`, `thisWeek`, and `later` lanes.
7. Review Agent receives the draft board.
8. Review Agent checks for vague tasks, missing owners, and too many tasks in `today`.
9. Coordinator Agent receives the draft board and review findings.
10. Coordinator Agent adds adjustment notes when a task needs clarification or ownership details.
11. Coordinator Agent returns the final board and all ordered thread histories.

## Output Format

The final output must include:

- `mode`: `multi-agent`
- `threadName`: `coordinatorThread`
- `stages`: ordered stage records for the full workflow
- `threads`: records for `intakeThread`, `priorityThread`, `scheduleThread`, `reviewThread`, and `coordinatorThread`
- `board`: the final prioritized task board
- `review`: warnings and adjustment notes

Each stage record should include:

- `title`
- `agent`
- `status`
- `message`
- `details.input`
- `details.decision`
- `details.handoff`
- `details.changed`

## Success Criteria

- Every role has one clear responsibility.
- Every role has one matching thread.
- Every thread includes input, decision, output, and next handoff.
- The Coordinator Agent is the only agent that publishes the final answer.
- The final board groups tasks into `today`, `thisWeek`, and `later`.
- Vague or risky tasks include review notes.
- The final answer combines the work from every specialist agent.

## Common Mistakes To Avoid

- Do not let multiple agents publish different final answers.
- Do not add an agent without adding a matching thread.
- Do not add a thread without explaining its input and output.
- Do not skip the Review Agent.
- Do not let the output format drift away from the skill contract.

## Final Rule

`SKILL.md`, the thread files, and `multi-agent-workflow.md` must describe the same multi-agent process. If one file changes, update the others so the roles, thread names, handoffs, output format, and success criteria stay aligned.
