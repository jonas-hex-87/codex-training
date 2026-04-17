import React, { useState } from "react";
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

function App() {
  const [text, setText] = useState(SAMPLE_TODOS);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isRunning, setIsRunning] = useState(false);

  function runWorkflow(event) {
    event.preventDefault();

    if (!text.trim()) {
      setError("Add a few tasks before running the manual workflow.");
      return;
    }

    setError("");
    setResult(null);
    setIsRunning(true);

    window.setTimeout(() => {
      setResult(runSingleAgentWorkflow(text));
      setIsRunning(false);
    }, 350);
  }

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <p className="eyebrow">Agentic Manual</p>
          <h1>Single-Agent Workflow Runner</h1>
          <p>
            Run the `todo-single-agent-manager` skill through one visible `singleAgentThread`.
          </p>
        </div>
        <div className="contract">
          <span>Skill</span>
          <strong>todo-single-agent-manager</strong>
          <span>Thread</span>
          <strong>singleAgentThread</strong>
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
        <WorkflowThread isRunning={isRunning} thread={result?.threads[0]} />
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
        {isRunning ? "Running workflow..." : "Execute Agentic-manual workflow"}
      </button>
    </form>
  );
}

function WorkflowThread({ isRunning, thread }) {
  const activeThread = thread || {
    id: "singleAgentThread",
    title: "Single Agent Thread",
    agent: "Single Agent",
    stages: []
  };

  return (
    <section className="panel thread-card" aria-label="singleAgentThread">
      <div className="thread-header">
        <span>{activeThread.agent}</span>
        <h2>{activeThread.title}</h2>
        <p>
          Understanding, Planning, Executing, Reviewing, Adjusting, and Completed stay in one
          thread.
        </p>
      </div>
      {activeThread.stages.length ? (
        <div className="stages">
          {activeThread.stages.map((stage) => (
            <StageCard key={stage.id} stage={stage} />
          ))}
        </div>
      ) : (
        <p className="empty">
          {isRunning ? "Building the single-agent thread..." : "Run the workflow to reveal the stage history."}
        </p>
      )}
    </section>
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
          <p className="eyebrow">Final Output</p>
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
    return <p className="review-note">Review notes appear after the workflow runs.</p>;
  }

  return (
    <div className="review-note">
      <strong>{review.warnings.length ? "Review warnings" : "Review passed"}</strong>
      <span>{review.warnings.length ? review.warnings.join(" ") : "No adjustments needed."}</span>
    </div>
  );
}

function runSingleAgentWorkflow(rawText) {
  const parsed = parseTodos(rawText);
  const planned = enrichTodos(parsed);
  const board = buildBoard(planned);
  const review = reviewPlan(planned, board);
  const adjustedBoard = adjustBoard(board, review);

  const stages = [
    makeStage("Understanding", "Read the raw list and cleaned it into task candidates.", {
      input: rawText.trim(),
      decision: `Found ${parsed.length} task candidates.`,
      handoff: "Use the cleaned tasks as the planning input.",
      changed: parsed.map((task) => task.title)
    }),
    makeStage("Planning", "Estimated category, urgency, importance, and priority for each task.", {
      input: `${parsed.length} cleaned tasks`,
      decision: "Use keyword signals to score urgency and group related work.",
      handoff: "Pass enriched tasks to execution.",
      changed: planned.map((task) => `${task.title}: ${task.category}, P${task.priority}`)
    }),
    makeStage("Executing", "Built the first task board from the enriched list.", {
      input: "Scored tasks",
      decision: "Place high urgency tasks today, medium tasks this week, and low urgency tasks later.",
      handoff: "Send board to review.",
      changed: summarizeBoard(board)
    }),
    makeStage(
      "Reviewing",
      "Checked vague tasks, overload, and missing ownership details.",
      {
        input: "Draft task board",
        decision: review.warnings.length
          ? "The plan needs small adjustments before completion."
          : "The plan is ready without adjustment.",
        handoff: "Send warnings to adjustment.",
        changed: review.warnings
      },
      review.warnings.length ? "warning" : "done"
    ),
    makeStage(
      "Adjusting",
      "Added review notes and marked risky tasks for clarification.",
      {
        input: "Review warnings",
        decision: review.warnings.length
          ? "Keep task placement stable, but annotate risks so the user can fix them."
          : "No changes needed.",
        handoff: "Return final board.",
        changed: review.adjustments
      },
      review.warnings.length ? "done" : "skipped"
    ),
    makeStage("Completed", "Returned one continuous workflow thread and the final to-do board.", {
      input: "Adjusted board",
      decision: "Expose the whole reasoning trail in a single thread.",
      handoff: "singleAgentThread",
      changed: summarizeBoard(adjustedBoard)
    })
  ];

  return {
    mode: "single-agent",
    threadName: "singleAgentThread",
    stages,
    threads: [
      {
        id: "singleAgentThread",
        title: "Single Agent Thread",
        agent: "Single Agent",
        stages
      }
    ],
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

function makeStage(title, message, details, status = "done") {
  return {
    id: `single-agent-${title}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    title,
    agent: "Single Agent",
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
