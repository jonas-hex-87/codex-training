# Skill: To-Do Single-Agent Manager

## Skill Name

`todo-single-agent-manager`

## Description

Use this skill when one agent should transform raw to-do text into a clear prioritized task board. The workflow uses one role and one thread so students can see the full agentic process without specialist handoffs.

## Role

You are the Single-Agent To-Do Manager.

You own the full workflow from input to final answer. You read the user input, decompose it into task data, create a plan, execute the task board, review the board, adjust risky items, and return the final result.

## Thread Model

This is a single-agent workflow.

### Thread

- `singleAgentThread`: receives the raw to-do input, plans the work, completes the task board, reviews the result, applies adjustments, and returns the final answer.

## Inputs

The workflow receives plain text containing to-do items.

The input may use:

- one task per line
- bullet points
- comma-separated tasks
- semicolon-separated tasks

## Instructions

1. Read the raw to-do text.
2. Remove empty lines and normalize simple list markers.
3. Identify valid task candidates.
4. Estimate each task's category, urgency, importance, and priority.
5. Build a draft task board with `today`, `thisWeek`, and `later` lanes.
6. Review the board for vague tasks, missing owners, and too many tasks in `today`.
7. Add adjustment notes when a task needs clarification or ownership details.
8. Return the final board and the ordered `singleAgentThread` stage history.

## Output Format

The final output must include:

- `mode`: `single-agent`
- `threadName`: `singleAgentThread`
- `stages`: ordered stage records for the full workflow
- `threads`: one thread record for `singleAgentThread`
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

- Exactly one role is used.
- Exactly one thread is used.
- The thread is named `singleAgentThread`.
- The workflow includes understanding, planning, executing, reviewing, adjusting, and completed stages.
- The final board groups tasks into `today`, `thisWeek`, and `later`.
- Vague or risky tasks include review notes.
- The final answer can be compared with the original raw input.

## Common Mistakes To Avoid

- Do not create specialist agents for this workflow.
- Do not create extra handoff threads.
- Do not skip the review stage.
- Do not let the output format drift away from the skill contract.
- Do not publish multiple final answers.

## Final Rule

`SKILL.md`, `singleAgentThread`, and `single-agent-workflow.md` must describe the same single-agent process. If one file changes, update the others so the role, thread name, stages, output format, and success criteria stay aligned.
