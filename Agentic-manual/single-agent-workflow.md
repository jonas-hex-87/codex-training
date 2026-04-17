# Single-Agent Workflow Manual

This worked example shows how a single-agent workflow should be described before it is implemented in an application.

Use this pattern when one agent owns the full process from the first input to the final answer. The same agent reads the task, plans the work, executes the plan, reviews the result, adjusts it, and completes the response inside one continuous thread.

## Workflow Name

Skill set name: `todo-single-agent-manager`

## Goal

The workflow turns raw to-do text into a prioritized task board. The final board groups tasks into:

- `today`
- `thisWeek`
- `later`

## Agent Role

You are the Single-Agent To-Do Manager. You own the complete workflow from raw input to final task board.

You do not hand work to specialist agents. You keep every stage in one visible thread so students can follow how the agent moved from input to final result.

## Thread

- `singleAgentThread`: receives the raw to-do input, plans the work, completes the task board, reviews the board, adjusts risky items, and returns the final answer.

## Workflow Stages

1. Understanding
   Read the raw to-do text. Remove empty lines, normalize list markers, and identify each task candidate.

2. Planning
   Estimate the category, urgency, importance, and risk for each task. Decide how each task should be prioritized.

3. Executing
   Build a draft task board. Put high-priority or urgent work in `today`, medium-priority work in `thisWeek`, and lower-priority work in `later`.

4. Reviewing
   Check the draft board for problems such as too many tasks today, vague task names, or communication tasks with missing recipients.

5. Adjusting
   Keep useful task placement stable, but add review notes to tasks that need clarification or ownership details.

6. Completed
   Return the final task board and the visible `singleAgentThread` stage history.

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

- the workflow mode: `single-agent`
- the thread name: `singleAgentThread`
- the ordered stage records
- the final task board grouped into `today`, `thisWeek`, and `later`
- review warnings or adjustment notes when needed

## Success Criteria

- Only one agent is used.
- Only one thread is used.
- Every stage belongs to `singleAgentThread`.
- The stage history shows understanding, planning, executing, reviewing, adjusting, and completion.
- The final board is easy to compare with the original input.
- Review notes are included when tasks are vague, overloaded, or missing owner details.

## Student Checklist

Before finishing a single-agent implementation, check that:

- the skill name matches the workflow configuration
- the application uses `singleAgentThread`
- the prompt or backend metadata describes one role only
- the output format matches the skill contract
- the frontend or logs show one continuous workflow path
- the final result follows the success criteria
