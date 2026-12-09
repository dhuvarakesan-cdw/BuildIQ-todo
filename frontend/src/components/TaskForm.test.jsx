import { act, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import useTasks from '../hooks/useTasks.js';
import TaskForm from './TaskForm.jsx';

let root;
let container;
let form;

function TaskFormProbe() {
  const { tasks, createTask } = useTasks();

  return (
    <>
      <TaskForm onSave={createTask} />
      <output>{JSON.stringify(tasks)}</output>
    </>
  );
}

function enterField(name, value) {
  const field = form.elements.namedItem(name);
  const { set } = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value');
  const eventType = field.tagName === 'SELECT' ? 'change' : 'input';

  act(() => {
    set.call(field, value);
    field.dispatchEvent(new Event(eventType, { bubbles: true }));
  });
}

function readFields() {
  return Object.fromEntries(new FormData(form));
}

function readTasks() {
  return JSON.parse(container.querySelector('output').textContent);
}

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  act(() => {
    root.render(
      <StrictMode>
        <TaskFormProbe />
      </StrictMode>,
    );
  });
  form = container.querySelector('form');
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

/** Run 84c8b74065784fc7ad0984714a359440, TASK-003, AC-004: save adds a task and clears fields. */
test('saves a valid task and resets the form', () => {
  enterField('title', '  Plan tomorrow  ');
  enterField('description', 'Review the calendar');
  enterField('dueDate', '2027-03-01');
  enterField('priority', 'High');

  act(() => form.querySelector('button[type="submit"]').click());

  expect(readTasks()).toEqual([expect.objectContaining({
    title: 'Plan tomorrow',
    description: 'Review the calendar',
    dueDate: '2027-03-01',
    priority: 'High',
    status: 'Pending',
  })]);
  expect(readFields()).toEqual({ title: '', description: '', dueDate: '', priority: '' });
});

/** Run 84c8b74065784fc7ad0984714a359440, TASK-003, AC-005: invalid save preserves the draft. */
test('keeps entered values and shows the linked title error without saving', () => {
  const draft = {
    title: '  ',
    description: 'Review the calendar',
    dueDate: '2027-03-01',
    priority: 'Low',
  };
  Object.entries(draft).forEach(([name, value]) => enterField(name, value));

  act(() => form.querySelector('button[type="submit"]').click());

  const title = form.elements.namedItem('title');
  const error = form.querySelector('[role="alert"]');
  expect(readTasks()).toEqual([]);
  expect(readFields()).toEqual(draft);
  expect(error.textContent).toBe('Title is required.');
  expect(title.getAttribute('aria-invalid')).toBe('true');
  expect(title.getAttribute('aria-describedby')).toBe(error.id);
  expect(document.activeElement).toBe(title);

  act(() => form.querySelector('button[type="button"]').click());

  expect(readFields()).toEqual({ title: '', description: '', dueDate: '', priority: '' });
  expect(form.querySelector('[role="alert"]')).toBeNull();
  expect(title.getAttribute('aria-invalid')).toBe('false');
});
