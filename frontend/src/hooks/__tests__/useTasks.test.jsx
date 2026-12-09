import { act, StrictMode, useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import useTasks from '../useTasks.js';

function TaskProbe({ onCommit }) {
  const state = useTasks();

  useLayoutEffect(() => {
    onCommit(state);
  }, [onCommit, state]);

  return null;
}

let root;
let taskState;

beforeEach(() => {
  root = createRoot(document.createElement('div'));
  jest.useFakeTimers({ now: new Date('2027-01-01T12:00:00Z') });
  act(() => {
    root.render(
      <StrictMode>
        <TaskProbe onCommit={(state) => { taskState = state; }} />
      </StrictMode>,
    );
  });
});

afterEach(() => {
  act(() => root.unmount());
  jest.useRealTimers();
});

/** FEAT-001, TASK-006, AC-008: preserves task identity across edit and deletes only the target. */
test('creates, reads, updates, and deletes tasks without changing a neighboring task', () => {
  act(() => {
    taskState.createTask({ title: 'Plan trip', dueDate: '2027-04-01', priority: 'High' });
    taskState.createTask({ title: 'Buy tickets' });
  });
  const [original, neighbor] = taskState.tasks;
  expect(taskState.getTaskById(original.id)).toBe(original);

  jest.setSystemTime(new Date('2027-01-01T12:01:00Z'));
  act(() => {
    expect(taskState.updateTask(original.id, { dueDate: '', priority: '', status: 'Completed' }))
      .toMatchObject({ ok: true });
  });

  const edited = taskState.getTaskById(original.id);
  expect(edited).toEqual({
    ...original,
    dueDate: null,
    priority: null,
    status: 'Completed',
    updatedAt: '2027-01-01T12:01:00.000Z',
  });
  expect(original).toMatchObject({ dueDate: '2027-04-01', priority: 'High', status: 'Pending' });
  expect(taskState.getTaskById(neighbor.id)).toBe(neighbor);

  act(() => {
    expect(taskState.deleteTask(edited.id)).toEqual({ ok: true, task: edited });
  });
  expect(taskState.getTaskById(edited.id)).toBeUndefined();
  expect(taskState.tasks).toEqual([neighbor]);
});
