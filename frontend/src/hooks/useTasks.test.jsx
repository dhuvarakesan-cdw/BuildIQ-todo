import { act, StrictMode, useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import useTasks from './useTasks.js';

let root;
let taskState;

function TaskStateProbe({ onCommit }) {
  const state = useTasks();

  useLayoutEffect(() => {
    onCommit(state);
  }, [onCommit, state]);

  return null;
}

beforeEach(() => {
  root = createRoot(document.createElement('div'));
  act(() => {
    root.render(
      <StrictMode>
        <TaskStateProbe onCommit={(state) => { taskState = state; }} />
      </StrictMode>,
    );
  });
});

afterEach(() => {
  act(() => root.unmount());
});

/** Run 84c8b74065784fc7ad0984714a359440, TASK-002, AC-003: verifies valid CRUD targets. */
test('normalizes creation and updates, then deletes only the selected task', () => {
  expect(taskState.tasks).toEqual([]);

  let first;
  let second;
  act(() => {
    first = taskState.createTask({ title: '  First  ', priority: 'High' });
    second = taskState.createTask({ title: 'Second' });
  });

  expect(first).toMatchObject({ ok: true, task: { title: 'First', status: 'Pending' } });
  expect(second.ok).toBe(true);
  expect(taskState.tasks).toEqual([first.task, second.task]);
  expect(first.task.id).not.toBe(second.task.id);

  let updated;
  act(() => {
    updated = taskState.updateTask(first.task.id, {
      id: second.task.id,
      createdAt: 'not a timestamp',
      title: '  Edited  ',
      status: 'Completed',
    });
  });

  expect(updated).toMatchObject({
    ok: true,
    task: {
      ...first.task,
      title: 'Edited',
      status: 'Completed',
      updatedAt: expect.any(String),
    },
  });
  expect(taskState.getTaskById(first.task.id)).toBe(updated.task);
  expect(taskState.getTaskById(second.task.id)).toBe(second.task);

  act(() => {
    expect(taskState.deleteTask(first.task.id)).toEqual(updated);
  });

  expect(taskState.getTaskById(first.task.id)).toBeUndefined();
  expect(taskState.tasks).toEqual([second.task]);
});

/** Run 84c8b74065784fc7ad0984714a359440, TASK-002, AC-003: verifies rejected operations are inert. */
test('returns validation errors and leaves the task array unchanged', () => {
  act(() => {
    taskState.createTask({ title: 'Keep this task' });
  });

  const { tasks } = taskState;
  const [existing] = tasks;
  act(() => {
    expect(taskState.createTask({ title: '  ', priority: 'Urgent' })).toEqual({
      ok: false,
      errors: { title: 'Title is required.', priority: 'Select a valid priority.' },
    });
    expect(taskState.updateTask(existing.id, { title: '', status: 'Blocked' })).toEqual({
      ok: false,
      errors: { title: 'Title is required.', status: 'Select a valid status.' },
    });
    expect(taskState.updateTask('missing', { title: 'Should not be added' })).toEqual({
      ok: false,
      errors: { id: 'Task not found.' },
    });
    expect(taskState.deleteTask('missing')).toEqual({
      ok: false,
      errors: { id: 'Task not found.' },
    });
  });

  expect(taskState.tasks).toBe(tasks);
  expect(taskState.getTaskById(existing.id)).toBe(existing);
});

/** Run 84c8b74065784fc7ad0984714a359440, TASK-002, AC-003: checks batched target validation. */
test('validates mutations against earlier writes in the same batch', () => {
  act(() => {
    const { task } = taskState.createTask({ title: 'Draft' });
    const updated = taskState.updateTask(task.id, { title: 'Edited' });

    expect(updated).toMatchObject({ ok: true, task: { title: 'Edited' } });
    expect(taskState.deleteTask(task.id)).toEqual(updated);
    expect(taskState.updateTask(task.id, { title: 'Restore' }).ok).toBe(false);
  });

  expect(taskState.tasks).toEqual([]);
});
