import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const SAMPLE_TODOS = `Submit project update today
Email mentor about review notes
Prepare slides for Friday demo
Buy snacks for study group
Read agentic workflow chapter
Plan something for later`;

const CATEGORY_KEYWORDS = [
  { category: "learning", words: ["study", "learn", "read", "practice", "course", "chapter"] },
  { category: "communication", words: ["email", "call", "message", "reply", "meet"] },
  { category: "delivery", words: ["submit", "send", "publish", "deploy", "share"] },
  { category: "home", words: ["buy", "clean", "cook", "laundry", "snacks"] },
  { category: "planning", words: ["plan", "schedule", "prepare", "outline", "slides"] }
];

const URGENT_WORDS = ["today", "urgent", "asap", "now", "tonight", "deadline"];
const SOON_WORDS = ["tomorrow", "soon", "week", "friday", "monday", "next"];
const VAGUE_WORDS = ["stuff", "things", "misc", "something", "later"];

const PLACEHOLDER_THREADS = [
  { id: "intakeThread", title: "Intake Thread", agent: "Intake Agent", stages: [] },
  { id: "priorityThread", title: "Priority Thread", agent: "Priority Agent", stages: [] },
  { id: "scheduleThread", title: "Schedule Thread", agent: "Scheduling Agent", stages: [] },
  { id: "reviewThread", title: "Review Thread", agent: "Review Agent", stages: [] },
  { id: "coordinatorThread", title: "Coordinator Thread", agent: "Coordinator Agent", stages: [] }
];

function App() {
  const [text, setText] = useState(SAMPLE_TODOS);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isRunning, setIsRunning] = useState(false);

  function runWorkflow(event) {
    event.preventDefault();

    if (!text.trim()) {
      setError("Add a few tasks before running the multi-agent workflow.");
      return;
    }

    setError("");
    setResult(null);
    setIsRunning(true);

    window.setTimeout(() => {
      setResult(runMultiAgentWorkflow(text));
      setIsRunning(false);
    }, 350);
  }

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <p className="eyebrow">Agentic Manual</p>
          <h1>Multi-Agent Workflow Runner</h1>
          <p>
            Run the `todo-multi-agent-team` skill across specialist threads and publish through
            `coordinatorThread`.
          </p>
        </div>
        <div className="contract">
          <span>Skill</span>
          <strong>todo-multi-agent-team</strong>
          <span>Final Thread</span>
          <strong>coordinatorThread</strong>
        </div>
      </header>

      <section className="layout">
        <WorkflowForm
          error={error}
          isRunning={isRunning}
          onRun={runWorkflow}
          onSample={() => setText(SAMPLE_TODOS)}
          setText={setText}
          text={text}
        />
        <WorkflowThreads isRunning={isRunning} result={result} />
      </section>

      <TaskBoard board={result?.board} review={result?.review} />
    </main>
  );
}

function WorkflowForm({ error, isRunning, onRun, onSample, setText, text }) {
  return (
    <form className="panel input-panel" onSubmit={onRun}>
      <div className="panel-heading">
        <div>
          <h2>Raw To-Do Input</h2>
          <p>One task per line, or separate tasks with commas and semicolons.</p>
        </div>
        <button className="secondary" type="button" onClick={onSample}>
          Load Sample
        </button>
      </div>
      <textarea
        aria-label="Raw to-do text"
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={14}
      />
      {error ? <p className="error">{error}</p> : null}
      <button type="submit" disabled={isRunning}>
        {isRunning ? "Running agents..." : "Execute multi-agent workflow"}
      </button>
    </form>
  );
}

function WorkflowThreads({ isRunning, result }) {
  const threads = useMemo(() => result?.threads || PLACEHOLDER_THREADS, [result]);

  return (
    <section className="workflow" aria-label="Multi-agent workflow threads">
      {threads.map((thread) => (
        <ThreadCard key={thread.id} isRunning={isRunning} thread={thread} />
      ))}
    </section>
  );
}

function ThreadCard({ isRunning, thread }) {
  return (
    <article className="panel thread-card">
      <div className="thread-header">
        <span>{thread.agent}</span>
        <h2>{thread.title}</h2>
      </div>
      {thread.stages.length ? (
        <div className="stages">
          {thread.stages.map((stage) => (
            <StageCard key={stage.id} stage={stage} />
          ))}
        </div>
      ) : (
        <p className="empty">
          {isRunning ? "Waiting for specialist handoff..." : "Run the workflow to reveal this thread."}
        </p>
      )}
    </article>
  );
}

function StageCard({ stage }) {
  return (
    <article className="stage-card">
      <div className="stage-top">
        <span className={`status ${stage.status}`}>{stage.status}</span>
        <h3>{stage.title}</h3>
      </div>
      <p>{stage.message}</p>
      <dl>
        <Detail label="Input" value={stage.details.input} />
        <Detail label="Decision" value={stage.details.decision} />
        <Detail label="Handoff" value={stage.details.handoff} />
        <Detail label="Changed" value={stage.details.changed} />
      </dl>
    </article>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{formatValue(value)}</dd>
    </div>
  );
}

function TaskBoard({ board, review }) {
  const lanes = [
    ["today", "Today"],
    ["thisWeek", "This Week"],
    ["later", "Later"]
  ];

  return (
    <section className="board" aria-label="Final prioritized task board">
      <div className="board-heading">
        <div>
          <p className="eyebrow">Coordinator Output</p>
          <h2>Prioritized Task Board</h2>
        </div>
        <ReviewSummary review={review} />
      </div>
      <div className="lanes">
        {lanes.map(([key, title]) => (
          <article className="panel lane" key={key}>
            <h3>{title}</h3>
            {board?.[key]?.length ? (
              <ul>
                {board[key].map((task) => (
                  <li key={task.id}>
                    <strong>{task.title}</strong>
                    <span>
                      {task.category} - P{task.priority}
                    </span>
                    {task.notes.length ? <em>{task.notes.join(" ")}</em> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty">No tasks yet.</p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

function ReviewSummary({ review }) {
  if (!review) {
    return <p className="review-note">Review findings appear after the agents run.</p>;
  }

  return (
    <div className="review-note">
      <strong>{review.warnings.length ? "Review warnings" : "Review passed"}</strong>
      <span>{review.warnings.length ? review.warnings.join(" ") : "No adjustments needed."}</span>
    </div>
  );
}

function runMultiAgentWorkflow(rawText) {
  const parsed = parseTodos(rawText);
  const enriched = enrichTodos(parsed);
  const board = buildBoard(enriched);
  const review = reviewPlan(enriched, board);
  const adjustedBoard = adjustBoard(board, review);

  const threads = [
    makeThread("intakeThread", "Intake Thread", "Intake Agent", [
      makeStage("Understanding", "Intake Agent", "Cleaned the messy input into explicit to-do items.", {
        input: rawText.trim(),
        decision: `Accept ${parsed.length} non-empty tasks.`,
        handoff: "Cleaned task list for Priority Agent.",
        changed: parsed.map((task) => task.title)
      })
    ]),
    makeThread("priorityThread", "Priority Thread", "Priority Agent", [
      makeStage("Planning", "Priority Agent", "Assigned urgency, importance, and category signals.", {
        input: "Cleaned task list",
        decision: "Urgent words and delivery verbs raise priority.",
        handoff: "Scored tasks for Scheduling Agent.",
        changed: enriched.map((task) => `${task.title}: ${task.category}, P${task.priority}`)
      })
    ]),
    makeThread("scheduleThread", "Schedule Thread", "Scheduling Agent", [
      makeStage("Executing", "Scheduling Agent", "Placed tasks into today, this week, and later lanes.", {
        input: "Scored task list",
        decision: "Use priority score first, then urgency hints.",
        handoff: "Draft board for Review Agent.",
        changed: summarizeBoard(board)
      })
    ]),
    makeThread("reviewThread", "Review Thread", "Review Agent", [
      makeStage(
        "Reviewing",
        "Review Agent",
        "Checked vague tasks, missing owners, and overloaded today lane.",
        {
          input: "Draft board",
          decision: review.warnings.length ? "Send warnings to Coordinator Agent." : "Approve the board.",
          handoff: "Review findings for Coordinator Agent.",
          changed: review.warnings
        },
        review.warnings.length ? "warning" : "done"
      )
    ]),
    makeThread("coordinatorThread", "Coordinator Thread", "Coordinator Agent", [
      makeStage(
        "Adjusting",
        "Coordinator Agent",
        "Merged agent handoffs and applied review notes.",
        {
          input: "Draft board and review findings",
          decision: review.warnings.length
            ? "Annotate risky tasks while preserving useful scheduling."
            : "Publish board as reviewed.",
          handoff: "Final board for the learner.",
          changed: review.adjustments
        },
        review.warnings.length ? "done" : "skipped"
      ),
      makeStage("Completed", "Coordinator Agent", "Returned separate threads plus the final coordinated plan.", {
        input: "All agent handoffs",
        decision: "Show each specialist contribution alongside the final result.",
        handoff: "coordinatorThread",
        changed: summarizeBoard(adjustedBoard)
      })
    ])
  ];

  return {
    mode: "multi-agent",
    threadName: "coordinatorThread",
    stages: threads.flatMap((thread) => thread.stages),
    threads,
    board: adjustedBoard,
    review
  };
}

function parseTodos(rawText) {
  return rawText
    .split(/\r?\n|;|,/)
    .map((line) => line.trim().replace(/^[-*]\s*/, ""))
    .filter(Boolean)
    .map((title, index) => ({
      id: `task-${index + 1}`,
      title
    }));
}

function enrichTodos(tasks) {
  return tasks.map((task) => {
    const lowerTitle = task.title.toLowerCase();
    const urgency = getSignalScore(lowerTitle, URGENT_WORDS, 3) + getSignalScore(lowerTitle, SOON_WORDS, 1);
    const importance = /submit|send|deliver|deadline|exam|project|client|manager/.test(lowerTitle) ? 3 : 1;
    const priority = Math.min(5, Math.max(1, urgency + importance));
    const category = getCategory(lowerTitle);
    const isVague = VAGUE_WORDS.some((word) => lowerTitle.includes(word)) || task.title.length < 8;
    const needsOwner = /call|email|meet|message|send/.test(lowerTitle) && !/to |with |for |about /.test(lowerTitle);

    return {
      ...task,
      category,
      urgency,
      importance,
      priority,
      isVague,
      needsOwner,
      notes: []
    };
  });
}

function getSignalScore(value, words, score) {
  return words.some((word) => value.includes(word)) ? score : 0;
}

function getCategory(value) {
  const match = CATEGORY_KEYWORDS.find((entry) =>
    entry.words.some((word) => value.includes(word))
  );

  return match ? match.category : "general";
}

function buildBoard(tasks) {
  return tasks.reduce(
    (board, task) => {
      if (task.priority >= 4 || task.urgency >= 3) {
        board.today.push(task);
      } else if (task.priority >= 2 || task.urgency > 0) {
        board.thisWeek.push(task);
      } else {
        board.later.push(task);
      }

      return board;
    },
    { today: [], thisWeek: [], later: [] }
  );
}

function reviewPlan(tasks, board) {
  const warnings = [];
  const vagueTasks = tasks.filter((task) => task.isVague);
  const missingOwnerTasks = tasks.filter((task) => task.needsOwner);

  if (board.today.length > 4) {
    warnings.push("Today has more than four tasks; consider moving lower priority work.");
  }

  if (vagueTasks.length) {
    warnings.push(`Clarify vague tasks: ${vagueTasks.map((task) => task.title).join(", ")}.`);
  }

  if (missingOwnerTasks.length) {
    warnings.push(`Add recipient or owner details for: ${missingOwnerTasks.map((task) => task.title).join(", ")}.`);
  }

  return {
    warnings,
    adjustments: warnings.length
      ? ["Added review notes to tasks that need clarification before execution."]
      : ["No adjustments needed."]
  };
}

function adjustBoard(board, review) {
  if (!review.warnings.length) {
    return board;
  }

  return Object.fromEntries(
    Object.entries(board).map(([lane, tasks]) => [
      lane,
      tasks.map((task) => ({
        ...task,
        notes: [
          ...task.notes,
          ...(task.isVague ? ["Clarify the exact action."] : []),
          ...(task.needsOwner ? ["Add recipient or owner."] : [])
        ]
      }))
    ])
  );
}

function makeThread(id, title, agent, stages) {
  return { id, title, agent, stages };
}

function makeStage(title, agent, message, details, status = "done") {
  return {
    id: `${agent}-${title}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    title,
    agent,
    status,
    message,
    details
  };
}

function summarizeBoard(board) {
  return {
    today: board.today.length,
    thisWeek: board.thisWeek.length,
    later: board.later.length
  };
}

function formatValue(value) {
  if (Array.isArray(value)) {
    return value.length ? value.join(", ") : "None";
  }

  if (value && typeof value === "object") {
    return Object.entries(value)
      .map(([key, count]) => `${formatLabel(key)}: ${count}`)
      .join(", ");
  }

  return String(value || "None");
}

function formatLabel(value) {
  return value.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
