# Integration Test Cases For The ToDo App

## Scope

These integration test cases verify that the backend API and frontend React app work correctly across module boundaries. They focus on real request/response behavior, state persistence during a running backend session, and user flows that depend on backend communication.

## Test Environment

- Backend URL: `http://localhost:4015` or the configured `PORT`
- Frontend URL: `http://localhost:5273`
- Frontend API base: `VITE_API_BASE=http://localhost:4015`
- Backend storage: in-memory task array
- Test data rule: use unique task titles for every run, such as `Integration task <timestamp>`

## TC-INT-001: Backend Creates A Task And Returns It In The List

**Objective:** Confirm that `POST /tasks` creates a task and `GET /tasks` returns the same task.

**Preconditions:**
- Backend server is running.
- No specific frontend setup is required.

**Test Data:**

```json
{
  "title": "Integration task 001",
  "due": "2026-04-20",
  "notes": "Created by integration test"
}
```

**Steps:**
1. Send `POST /tasks` with the test payload.
2. Verify the response status is `201`.
3. Store the returned task `id`.
4. Send `GET /tasks`.
5. Search the returned array for the stored task `id`.

**Expected Result:**
- The created task is returned with an `id`.
- The title is trimmed and stored correctly.
- The task has `completed: false`.
- `createdAt` is present.
- `GET /tasks` includes the created task.

**Priority:** High

## TC-INT-002: Backend Rejects Invalid Task Creation Without Adding Data

**Objective:** Confirm invalid task payloads are rejected and do not modify the task list.

**Preconditions:**
- Backend server is running.

**Test Data:**

```json
{}
```

```json
{
  "title": ""
}
```

```json
{
  "title": "   "
}
```

**Steps:**
1. Send `GET /tasks` and record the current item count.
2. Send `POST /tasks` with each invalid payload.
3. Verify each response status is `400`.
4. Send `GET /tasks` again.
5. Compare the final item count with the original item count.

**Expected Result:**
- Each invalid request returns `400`.
- Each response contains `Task title is required.`
- The task list count does not increase.

**Priority:** High

## TC-INT-003: Backend Toggles Completion Twice

**Objective:** Confirm that a task can move from incomplete to complete and back to incomplete.

**Preconditions:**
- Backend server is running.
- A valid task can be created through `POST /tasks`.

**Test Data:**

```json
{
  "title": "Integration toggle task"
}
```

**Steps:**
1. Send `POST /tasks` with the test payload.
2. Store the returned task `id`.
3. Send `PATCH /tasks/:id/complete`.
4. Verify the response has `completed: true`.
5. Send `PATCH /tasks/:id/complete` again.
6. Verify the response has `completed: false`.
7. Send `GET /tasks` and confirm the stored task has `completed: false`.

**Expected Result:**
- The first patch marks the task complete.
- The second patch marks the task incomplete.
- The final state returned by `GET /tasks` matches the second patch response.

**Priority:** High

## TC-INT-004: Backend Returns 404 For Unknown Task Toggle

**Objective:** Confirm the backend handles completion toggles for missing task IDs safely.

**Preconditions:**
- Backend server is running.

**Test Data:**
- Task ID: `missing-task-id`

**Steps:**
1. Send `PATCH /tasks/missing-task-id/complete`.
2. Verify the response status.
3. Verify the response body.

**Expected Result:**
- Response status is `404`.
- Response body contains `Task not found.`
- The backend remains responsive after the failed request.

**Priority:** High

## TC-INT-005: Frontend Loads Existing Backend Tasks

**Objective:** Confirm the frontend fetches tasks from the backend and renders them.

**Preconditions:**
- Backend server is running.
- Frontend app is running.
- Frontend `VITE_API_BASE` points to the backend URL.
- At least one task exists in the backend.

**Test Data:**

```json
{
  "title": "Frontend load integration task",
  "notes": "Visible in UI"
}
```

**Steps:**
1. Create a task through `POST /tasks`.
2. Open the frontend URL.
3. Wait for the task list to load.
4. Search the page for the created task title and notes.

**Expected Result:**
- The frontend calls the backend task list endpoint.
- The created task title appears in the UI.
- The task notes appear in the UI.
- The item count matches the number of tasks returned by the backend.

**Priority:** High

## TC-INT-006: Frontend Submits A Task To The Backend

**Objective:** Confirm a task submitted through the frontend is persisted by the backend.

**Preconditions:**
- Backend server is running.
- Frontend app is running.
- Frontend `VITE_API_BASE` points to the backend URL.

**Test Data:**
- Title: `Frontend submit integration task`
- Due date: `2026-04-20`
- Notes: `Created from the React form`

**Steps:**
1. Open the frontend URL.
2. Enter the title, due date, and notes.
3. Click `Save task to backend`.
4. Wait for the success message.
5. Send `GET /tasks` directly to the backend.
6. Search the backend response for the submitted title.

**Expected Result:**
- The frontend displays `Task saved to the backend.`
- The new task appears in the frontend task list.
- The backend task list contains the submitted task.
- The saved task has `completed: false`.

**Priority:** High

## TC-INT-007: Frontend Toggles Completion Through The Backend

**Objective:** Confirm frontend toggle actions update backend state.

**Preconditions:**
- Backend server is running.
- Frontend app is running.
- Frontend `VITE_API_BASE` points to the backend URL.
- At least one incomplete task exists.

**Test Data:**
- Existing task title: `Frontend toggle integration task`

**Steps:**
1. Create a task through `POST /tasks`.
2. Open the frontend URL.
3. Locate the created task.
4. Click `Mark complete`.
5. Send `GET /tasks` directly to the backend.
6. Verify the task has `completed: true`.
7. Click `Mark undone`.
8. Send `GET /tasks` again.
9. Verify the task has `completed: false`.

**Expected Result:**
- The frontend button text changes after each toggle.
- The backend state changes after each frontend action.
- The frontend and backend remain consistent.

**Priority:** High

## TC-INT-008: Frontend Displays Backend Validation Error

**Objective:** Confirm backend validation errors are surfaced in the frontend.

**Preconditions:**
- Backend server is running.
- Frontend app is running.
- Frontend `VITE_API_BASE` points to the backend URL.
- The test can bypass or control browser required-field validation if automated.

**Test Data:**
- Title: whitespace-only value

**Steps:**
1. Open the frontend URL.
2. Submit a payload that reaches the backend with an invalid title.
3. Wait for the frontend status message.

**Expected Result:**
- Backend returns `400`.
- Frontend displays `Task title is required.`
- No invalid task appears in the frontend list.
- No invalid task appears in `GET /tasks`.

**Priority:** Medium

## TC-INT-009: Backend Recovers After A Failed Request

**Objective:** Confirm a failed request does not prevent later valid requests.

**Preconditions:**
- Backend server is running.

**Test Data:**

Invalid payload:

```json
{
  "title": ""
}
```

Valid payload:

```json
{
  "title": "Recovery integration task"
}
```

**Steps:**
1. Send `POST /tasks` with the invalid payload.
2. Verify the response status is `400`.
3. Send `POST /tasks` with the valid payload.
4. Verify the response status is `201`.
5. Send `GET /tasks`.
6. Confirm the valid task appears in the list.

**Expected Result:**
- The failed request does not crash or corrupt the backend.
- The valid request succeeds after the failed request.
- The backend remains responsive.

**Priority:** Medium

## TC-INT-010: Script-Like Input Is Stored And Rendered As Text

**Objective:** Confirm script-like task content does not execute when passed from backend to frontend.

**Preconditions:**
- Backend server is running.
- Frontend app is running.
- Frontend `VITE_API_BASE` points to the backend URL.

**Test Data:**

```json
{
  "title": "<script>alert('xss')</script>",
  "notes": "<img src=x onerror=alert('xss')>"
}
```

**Steps:**
1. Send `POST /tasks` with the script-like payload.
2. Open or refresh the frontend URL.
3. Wait for the task list to load.
4. Observe the rendered title and notes.
5. Check that no alert or injected behavior runs.

**Expected Result:**
- The task is displayed as text.
- No script executes.
- The frontend remains usable.

**Priority:** High

## Suggested Automation Split

- Backend integration tests can run with Node's built-in test runner and direct HTTP requests.
- Frontend integration tests can run with a browser automation tool such as Playwright.
- Keep backend and frontend integration suites separate so API failures and UI failures are easy to diagnose.
