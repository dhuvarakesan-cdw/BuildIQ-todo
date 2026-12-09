import { createTask, normalizeTaskInput, validateTaskInput } from './tasks.js';

/** Run 84c8b74065784fc7ad0984714a359440, TASK-001, AC-001: rejects blank titles after trimming. */
test.each(['', ' \t\n '])('returns a title error for %j', (title) => {
  expect(validateTaskInput({ title })).toEqual({ title: 'Title is required.' });
  expect(() => createTask({ title })).toThrow('Title is required.');
});

/** Run 84c8b74065784fc7ad0984714a359440, TASK-001, AC-002: verifies the Pending default. */
test('creates a Pending task with canonical fields and creation metadata', () => {
  const task = createTask({ title: '  Buy groceries  ' });

  expect(task).toMatchObject({
    title: 'Buy groceries',
    description: '',
    dueDate: null,
    priority: null,
    status: 'Pending',
  });
  expect(task.id).toMatch(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i);
  expect(new Date(task.createdAt).toISOString()).toBe(task.createdAt);
  expect(task.updatedAt).toBe(task.createdAt);
});

test('normalizes optional blanks without changing the input or losing a valid status', () => {
  const input = Object.freeze({
    title: ' Read ',
    description: '  ',
    dueDate: '',
    priority: '  ',
    status: 'In Progress',
  });

  expect(normalizeTaskInput(input)).toEqual({
    title: 'Read',
    description: '',
    dueDate: null,
    priority: null,
    status: 'In Progress',
  });
  expect(validateTaskInput(input)).toEqual({});
});

test('reports unsupported priority and status independently', () => {
  expect(validateTaskInput({ title: 'Read', priority: 'Urgent', status: 'Blocked' })).toEqual({
    priority: 'Select a valid priority.',
    status: 'Select a valid status.',
  });
});
