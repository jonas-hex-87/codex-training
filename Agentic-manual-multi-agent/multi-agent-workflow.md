# Multi-Agent Workflow Manual

This worked example shows how a multi-agent workflow should be described before it is implemented in an application.

Use this pattern when separate specialist agents should own separate stages of work. Each agent writes to its own visible thread, then a coordinator combines the handoffs into one final answer.

## Workflow Name

Skill set name: `todo-multi-agent-team`

## Goal

The workflow turns raw to-do text into a prioritized task board. The final board groups tasks into:

- `today`
- `thisWeek`
- `later`

## Agent Roles

- `Intake Agent`: cleans the raw input and identifies valid task candidates.
- `Priority Agent`: assigns category, urgency, importance, and priority signals.
- `Scheduling Agent`: places tasks into the draft board lanes.
- `Review Agent`: checks the draft board for risks and missing details.
- `Coordinator Agent`: merges handoffs, applies review notes, and publishes the final answer.

## Threads

- `intakeThread`: raw input to cleaned task candidates.
- `priorityThread`: cleaned tasks to scored task metadata.
- `scheduleThread`: scored tasks to draft task board.
- `reviewThread`: draft task board to review warnings.
- `coordinatorThread`: all handoffs to final prioritized task board.

## Workflow Stages

1. Understanding
   Intake Agent reads the raw to-do text, removes empty lines, normalizes list markers, and returns task candidates.

2. Planning
   Priority Agent receives the cleaned tasks and estimates category, urgency, importance, and priority.

3. Executing
   Scheduling Agent receives the scored tasks and builds a draft board with `today`, `thisWeek`, and `later` lanes.

4. Reviewing
   Review Agent receives the draft board and checks for too many tasks today, vague task names, or communication tasks with missing recipients.

5. Adjusting
   Coordinator Agent receives the draft board and review findings, then adds review notes to risky tasks.

6. Completed
   Coordinator Agent returns the final board and all visible agent threads.

## Input

The workflow receives plain text containing one or more to-do items.

Example:

```text
Submit project update today
Email mentor about review notes
Prepare slides for Friday demo
Buy snacks for study group
Read agentic workflow chapter
Plan something for later
```

## Output

The final response should include:

- the workflow mode: `multi-agent`
- the final publishing thread: `coordinatorThread`
- one thread record for every specialist agent
- the ordered stage records
- the final task board grouped into `today`, `thisWeek`, and `later`
- review warnings or adjustment notes when needed

## Success Criteria

- Multiple specialist agents are used.
- Every agent has one matching visible thread.
- Each thread names its input, decision, output, and next handoff.
- Only the Coordinator Agent publishes the final answer.
- The final board combines the work from all specialist agents.
- Review notes are included when tasks are vague, overloaded, or missing owner details.

## Student Checklist

Before finishing a multi-agent implementation, check that:

- the skill name matches the workflow configuration
- every role has a matching thread
- every thread has a clear handoff target
- only `coordinatorThread` returns the final completed answer
- the output format matches the skill contract
- the frontend or logs show separate specialist lanes
- the final result follows the success criteria
