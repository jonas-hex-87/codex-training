# Integration Test Report For The ToDo App

## Summary

**Run status:** Passed  
**Total test cases:** 10  
**Passed:** 10  
**Failed:** 0  
**Run time:** 2026-04-16 11:43 IST  
**Source test cases:** `integration-test-cases.md`

## Test Environment

- Backend URL: `http://127.0.0.1:4015`
- Frontend URL: `http://127.0.0.1:5273`
- Frontend API base: `VITE_API_BASE=http://127.0.0.1:4015`
- Backend command: `node src/index.js`
- Frontend command: `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5273 --strictPort`
- Browser execution: Microsoft Edge headless through Chrome DevTools Protocol
- Backend storage: in-memory task array

## Execution Notes

- Backend and frontend were started as isolated test processes for this run.
- The frontend was tested through a real headless browser, not only by fetching static HTML.
- API assertions were made with direct HTTP requests.
- UI assertions checked rendered page text, form submission behavior, button clicks, backend persistence, and script-like input rendering.
- Test processes were stopped after execution.

## Results

| Test Case | Name | Status | Duration | Evidence |
|---|---|---:|---:|---|
| TC-INT-001 | Backend creates a task and returns it in the list | PASS | 94 ms | Created id `c33c9992-c4bd-4e50-8c8e-bcc3a3f5cc57`; list count `1`. |
| TC-INT-002 | Backend rejects invalid task creation without adding data | PASS | 66 ms | Task count remained `1` after missing, empty, and whitespace-only titles. |
| TC-INT-003 | Backend toggles completion twice | PASS | 8 ms | Task `af2b3541-b36f-426e-8a7e-440b6a975b20` toggled from `false` to `true` and back to `false`. |
| TC-INT-004 | Backend returns 404 for unknown task toggle | PASS | 4 ms | Returned expected `404` and backend stayed responsive. |
| TC-INT-005 | Frontend loads existing backend tasks | PASS | 2164 ms | Rendered backend task `bd0de4f4-937d-4b6a-a60a-6f482df679a2`; UI count text was `3 item(s)`. |
| TC-INT-006 | Frontend submits a task to the backend | PASS | 586 ms | Frontend-created task persisted with id `a459d03c-74c0-458f-8f90-9d5cec175675`. |
| TC-INT-007 | Frontend toggles completion through the backend | PASS | 1591 ms | Task `1253b846-6669-446e-adbd-af23a880a4f8` toggled through the UI and backend state matched. |
| TC-INT-008 | Frontend displays backend validation error | PASS | 575 ms | Validation error appeared in the UI; backend task count stayed `5`. |
| TC-INT-009 | Backend recovers after a failed request | PASS | 3 ms | Backend rejected invalid input, then created recovery task `88f4883c-1f5b-4164-b03c-e66c9a479ea4`. |
| TC-INT-010 | Script-like input is stored and rendered as text | PASS | 63 ms | Script-like title and notes appeared as text; no JavaScript dialog opened. |

## Final Result

All documented integration test cases passed. The backend API, frontend rendering, frontend form submission, frontend completion toggle flow, validation handling, and script-like input handling worked together successfully in this run.
