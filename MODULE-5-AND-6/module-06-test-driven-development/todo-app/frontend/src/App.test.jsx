import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import App from './App';

function jsonResponse(body, ok = true, statusText = 'OK') {
  return {
    ok,
    statusText,
    json: async () => body
  };
}

describe('App', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  test('loads and displays tasks from the backend', async () => {
    globalThis.fetch.mockResolvedValueOnce(
      jsonResponse([
        {
          id: 'task-1',
          title: 'Buy notebooks',
          notes: 'For class',
          due: '2026-04-20',
          completed: false,
          createdAt: '2026-04-16T10:00:00.000Z'
        }
      ])
    );

    render(<App />);

    expect(await screen.findByText('Buy notebooks')).toBeTruthy();
    expect(screen.getByText('For class')).toBeTruthy();
    expect(screen.getByText('1 item(s)')).toBeTruthy();
    expect(globalThis.fetch).toHaveBeenCalledWith('http://localhost:4000/tasks', undefined);
  });

  test('submits a new task, clears the form, and prepends the created task', async () => {
    const user = userEvent.setup();
    globalThis.fetch
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(
        jsonResponse(
          {
            id: 'created-task',
            title: 'Write tests',
            notes: 'Keep modules separated',
            due: '2026-04-20',
            completed: false,
            createdAt: '2026-04-16T10:00:00.000Z'
          },
          true
        )
      );

    render(<App />);

    await screen.findByText('No tasks yet. Submit one above.');
    await user.type(screen.getByLabelText('Task title'), 'Write tests');
    await user.type(screen.getByLabelText('Optional due date'), '2026-04-20');
    await user.type(screen.getByLabelText('Notes/details'), 'Keep modules separated');
    await user.click(screen.getByRole('button', { name: 'Save task to backend' }));

    await screen.findByText('Task saved to the backend.');
    expect(screen.getByText('Write tests')).toBeTruthy();
    expect(screen.getByText('Keep modules separated')).toBeTruthy();
    expect(screen.getByLabelText('Task title').value).toBe('');
    expect(screen.getByLabelText('Optional due date').value).toBe('');
    expect(screen.getByLabelText('Notes/details').value).toBe('');
    expect(JSON.parse(globalThis.fetch.mock.calls[1][1].body)).toEqual({
      title: 'Write tests',
      due: '2026-04-20',
      notes: 'Keep modules separated'
    });
  });

  test('shows an error when task creation fails', async () => {
    const user = userEvent.setup();
    globalThis.fetch
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(jsonResponse({ error: 'Task title is required.' }, false, 'Bad Request'));

    render(<App />);

    await screen.findByText('No tasks yet. Submit one above.');
    await user.type(screen.getByLabelText('Task title'), 'Rejected task');
    await user.click(screen.getByRole('button', { name: 'Save task to backend' }));

    expect(await screen.findByText('Task title is required.')).toBeTruthy();
  });

  test('toggles a task completion state through the backend', async () => {
    const user = userEvent.setup();
    globalThis.fetch
      .mockResolvedValueOnce(
        jsonResponse([
          {
            id: 'task-1',
            title: 'Toggle me',
            notes: '',
            due: null,
            completed: false,
            createdAt: '2026-04-16T10:00:00.000Z'
          }
        ])
      )
      .mockResolvedValueOnce(
        jsonResponse({
          id: 'task-1',
          title: 'Toggle me',
          notes: '',
          due: null,
          completed: true,
          createdAt: '2026-04-16T10:00:00.000Z'
        })
      );

    render(<App />);

    await screen.findByText('Toggle me');
    await user.click(screen.getByRole('button', { name: 'Mark complete' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Mark undone' })).toBeTruthy();
    });
    expect(globalThis.fetch).toHaveBeenLastCalledWith(
      'http://localhost:4000/tasks/task-1/complete',
      { method: 'PATCH' }
    );
  });
});
